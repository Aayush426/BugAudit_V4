"""
Helios Service
==============
Core AI intelligence orchestrator for BugAudit.

Helios ONLY processes structured scan outputs — it never runs tools.
It calls a local Ollama instance (codellama:13b) and returns a validated
HeliosReport with cross-correlated vulnerability, coverage, and hotspot data.
"""

from __future__ import annotations

import asyncio
import json
import logging
import time
from dataclasses import dataclass, field
from typing import Any

import httpx

from .parser import HeliosReport, build_error_report, parse_llm_response
from .prompts import build_analysis_prompt, build_fallback_prompt, SYSTEM_PROMPT

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

@dataclass
class HeliosConfig:
    """All tuneable parameters for the Helios service."""

    ollama_base_url: str = "http://localhost:11434"
    model: str = "codellama:7b"
    temperature: float = 0.1          # Low temp → deterministic JSON
    max_tokens: int = 4096
    request_timeout: float = 120.0    # seconds — LLM inference can be slow
    max_retries: int = 2
    retry_delay: float = 3.0          # seconds between retries

    @property
    def chat_endpoint(self) -> str:
        return f"{self.ollama_base_url}/api/chat"

    @property
    def generate_endpoint(self) -> str:
        return f"{self.ollama_base_url}/api/generate"


# ---------------------------------------------------------------------------
# Input schema (plain dataclass — no ORM dependency)
# ---------------------------------------------------------------------------

@dataclass
class HeliosInput:
    """
    Structured input consumed by Helios.
    All fields are plain Python objects deserialized from tool outputs.
    """
    vulnerabilities: list[dict[str, Any]] = field(default_factory=list)
    coverage: dict[str, Any] = field(default_factory=dict)
    hotspots: list[dict[str, Any]] = field(default_factory=list)

    # Optional metadata forwarded from the audit job
    audit_id: str | None = None
    project_name: str | None = None

    def is_empty(self) -> bool:
        return (
            not self.vulnerabilities
            and not self.coverage
            and not self.hotspots
        )


# ---------------------------------------------------------------------------
# Helios Service
# ---------------------------------------------------------------------------

class HeliosService:
    """
    AI intelligence layer for BugAudit.

    Usage:
        service = HeliosService()                         # default config
        service = HeliosService(HeliosConfig(model="codellama:7b"))

        result: HeliosReport = await service.analyze(helios_input)
    """

    def __init__(self, config: HeliosConfig | None = None) -> None:
        self.config = config or HeliosConfig()
        self._client: httpx.AsyncClient | None = None

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def _get_client(self) -> httpx.AsyncClient:
        """Return (or lazily create) a shared async HTTP client."""
        if self._client is None or self._client.is_closed:
            self._client = httpx.AsyncClient(
                timeout=httpx.Timeout(self.config.request_timeout),
                headers={"Content-Type": "application/json"},
            )
        return self._client

    async def close(self) -> None:
        """Gracefully close the underlying HTTP client."""
        if self._client and not self._client.is_closed:
            await self._client.aclose()

    async def __aenter__(self) -> "HeliosService":
        return self

    async def __aexit__(self, *_: Any) -> None:
        await self.close()

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def analyze(self, data: HeliosInput) -> HeliosReport:
        """
        Main entry point. Accepts a HeliosInput and returns a HeliosReport.

        Never raises — all exceptions are caught and surfaced as error reports.
        """
        start_time = time.monotonic()

        logger.info(
            "Helios analysis started | audit_id=%s project=%s vulns=%d hotspots=%d",
            data.audit_id,
            data.project_name,
            len(data.vulnerabilities),
            len(data.hotspots),
        )

        if data.is_empty():
            logger.warning("Helios received empty input — returning zero-risk report.")
            return HeliosReport(
                summary="No scan data provided. Nothing to analyse.",
                risk_score=0,
                priority_actions=["Ensure scan tools have completed before triggering Helios."],
                issues=[],
            )

        # --- Serialise input for prompt injection ---
        vulnerabilities_json = _safe_json(data.vulnerabilities)
        coverage_json        = _safe_json(data.coverage)
        hotspots_json        = _safe_json(data.hotspots)

        # --- Attempt full analysis ---
        report = await self._run_with_retry(
            prompt=build_analysis_prompt(
                vulnerabilities_json=vulnerabilities_json,
                coverage_json=coverage_json,
                hotspots_json=hotspots_json,
            ),
            label="full_analysis",
        )

        # --- Fallback: minimal analysis from vulnerabilities alone ---
        if report is None:
            logger.warning("Helios: full analysis failed — attempting fallback prompt.")
            report = await self._run_with_retry(
                prompt=build_fallback_prompt(vulnerabilities_json),
                label="fallback",
            )

        # --- If both fail, return a safe error report ---
        if report is None:
            logger.error("Helios: fallback also failed — returning error report.")
            report = build_error_report("LLM returned unparseable output after retries")

        elapsed = time.monotonic() - start_time
        logger.info(
            "Helios analysis complete | audit_id=%s risk_score=%d issues=%d elapsed=%.2fs",
            data.audit_id,
            report.risk_score,
            len(report.issues),
            elapsed,
        )

        return report

    # ------------------------------------------------------------------
    # LLM interaction
    # ------------------------------------------------------------------

    async def _run_with_retry(
        self,
        prompt: str,
        label: str,
    ) -> HeliosReport | None:
        """
        Call the LLM with automatic retry on transient failures.
        Returns a validated HeliosReport or None if all attempts exhaust.
        """
        for attempt in range(1, self.config.max_retries + 1):
            try:
                raw_text = await self._call_ollama(prompt)
                report   = parse_llm_response(raw_text)

                if report is not None:
                    return report

                logger.warning(
                    "Helios [%s] attempt %d/%d: parse failed.",
                    label, attempt, self.config.max_retries,
                )

            except httpx.TimeoutException:
                logger.error(
                    "Helios [%s] attempt %d/%d: Ollama request timed out.",
                    label, attempt, self.config.max_retries,
                )
            except httpx.ConnectError:
                logger.error(
                    "Helios [%s] attempt %d/%d: Cannot connect to Ollama at %s.",
                    label, attempt, self.config.max_retries,
                    self.config.ollama_base_url,
                )
            except Exception as exc:
                logger.exception(
                    "Helios [%s] attempt %d/%d: Unexpected error: %s",
                    label, attempt, self.config.max_retries, exc,
                )

            if attempt < self.config.max_retries:
                await asyncio.sleep(self.config.retry_delay)

        return None

    async def _call_ollama(self, prompt: str) -> str:
        """
        Send a chat completion request to Ollama.

        Uses the /api/chat endpoint (preferred — supports system messages).
        Falls back to /api/generate if the model doesn't support chat mode.
        """
        client = await self._get_client()
        payload = {
            "model": self.config.model,
            "stream": False,
            "options": {
                "temperature": self.config.temperature,
                "num_predict": self.config.max_tokens,
            },
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user",   "content": prompt},
            ],
        }

        response = await client.post(self.config.chat_endpoint, json=payload)

        if response.status_code == 404:
            # Model may not support chat — fall back to /api/generate
            logger.debug("Helios: /api/chat returned 404, falling back to /api/generate")
            return await self._call_ollama_generate(prompt, client)

        response.raise_for_status()
        data = response.json()

        # Extract content from Ollama chat response
        return (
            data.get("message", {}).get("content", "")
            or data.get("response", "")
        )

    async def _call_ollama_generate(
        self,
        prompt: str,
        client: httpx.AsyncClient,
    ) -> str:
        """Fallback to Ollama's /api/generate endpoint."""
        combined_prompt = f"{SYSTEM_PROMPT}\n\n{prompt}"
        payload = {
            "model": self.config.model,
            "prompt": combined_prompt,
            "stream": False,
            "options": {
                "temperature": self.config.temperature,
                "num_predict": self.config.max_tokens,
            },
        }
        response = await client.post(self.config.generate_endpoint, json=payload)
        response.raise_for_status()
        return response.json().get("response", "")

    # ------------------------------------------------------------------
    # Health check
    # ------------------------------------------------------------------

    async def health_check(self) -> dict[str, Any]:
        """
        Verify Ollama is reachable and the configured model is available.
        Returns a dict suitable for a /health endpoint.
        """
        client = await self._get_client()
        try:
            response = await client.get(
                f"{self.config.ollama_base_url}/api/tags",
                timeout=10.0,
            )
            response.raise_for_status()
            models = [m["name"] for m in response.json().get("models", [])]
            model_available = any(
                self.config.model in m for m in models
            )
            return {
                "status": "ok" if model_available else "degraded",
                "ollama_reachable": True,
                "model": self.config.model,
                "model_available": model_available,
                "available_models": models,
            }
        except Exception as exc:
            return {
                "status": "error",
                "ollama_reachable": False,
                "model": self.config.model,
                "model_available": False,
                "error": str(exc),
            }


# ---------------------------------------------------------------------------
# Module-level singleton factory
# ---------------------------------------------------------------------------

_default_service: HeliosService | None = None


def get_helios_service(config: HeliosConfig | None = None) -> HeliosService:
    """
    Return the module-level default HeliosService instance.
    Pass a custom config on first call to override defaults.
    """
    global _default_service
    if _default_service is None:
        _default_service = HeliosService(config)
    return _default_service


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _safe_json(obj: Any, indent: int = 2) -> str:
    """Serialise to JSON string, falling back to empty object on failure."""
    try:
        return json.dumps(obj, indent=indent, default=str)
    except Exception:
        return "{}"