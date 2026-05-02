"""
Helios Service
==============
Core AI intelligence orchestrator for BugAudit.

Helios ONLY processes structured scan outputs and never runs tools itself.
It calls a local Ollama instance and returns validated Helios reports together
with execution metadata so the router can persist degraded fallback runs.
"""

from __future__ import annotations

import asyncio
import json
import logging
import time
from dataclasses import dataclass, field
from typing import Any

import httpx

from app.config import settings

from .parser import HeliosReport, build_error_report, parse_llm_response
from .prompts import SYSTEM_PROMPT, build_analysis_prompt, build_fallback_prompt

logger = logging.getLogger(__name__)


@dataclass
class HeliosConfig:
    """All tuneable parameters for the Helios service."""

    ollama_base_url: str = settings.OLLAMA_BASE_URL
    model: str = settings.OLLAMA_MODEL
    temperature: float = 0.1
    max_tokens: int = 4096
    request_timeout: float = settings.OLLAMA_REQUEST_TIMEOUT_SECONDS
    max_retries: int = settings.OLLAMA_MAX_RETRIES
    retry_delay: float = settings.OLLAMA_RETRY_DELAY_SECONDS

    @property
    def chat_endpoint(self) -> str:
        return f"{self.ollama_base_url}/api/chat"

    @property
    def generate_endpoint(self) -> str:
        return f"{self.ollama_base_url}/api/generate"


@dataclass
class HeliosInput:
    vulnerabilities: list[dict[str, Any]] = field(default_factory=list)
    coverage: dict[str, Any] = field(default_factory=dict)
    hotspots: list[dict[str, Any]] = field(default_factory=list)
    audit_id: str | None = None
    project_name: str | None = None

    def is_empty(self) -> bool:
        return not self.vulnerabilities and not self.coverage and not self.hotspots


@dataclass
class HeliosAttemptResult:
    report: HeliosReport | None = None
    cause: str | None = None
    cause_code: str | None = None
    attempts_used: int = 0


@dataclass
class HeliosAnalysisResult:
    report: HeliosReport
    status: str
    mode: str
    cause: str | None = None
    cause_code: str | None = None
    attempts_used: int = 0


class HeliosService:
    def __init__(self, config: HeliosConfig | None = None) -> None:
        self.config = config or HeliosConfig()
        self._client: httpx.AsyncClient | None = None

    async def _get_client(self) -> httpx.AsyncClient:
        if self._client is None or self._client.is_closed:
            self._client = httpx.AsyncClient(
                timeout=httpx.Timeout(self.config.request_timeout),
                headers={"Content-Type": "application/json"},
            )
        return self._client

    async def close(self) -> None:
        if self._client and not self._client.is_closed:
            await self._client.aclose()

    async def __aenter__(self) -> "HeliosService":
        return self

    async def __aexit__(self, *_: Any) -> None:
        await self.close()

    async def analyze(self, data: HeliosInput) -> HeliosReport:
        return (await self.analyze_with_metadata(data)).report

    async def analyze_with_metadata(self, data: HeliosInput) -> HeliosAnalysisResult:
        start_time = time.monotonic()

        logger.info(
            "Helios analysis started | audit_id=%s project=%s vulns=%d hotspots=%d",
            data.audit_id,
            data.project_name,
            len(data.vulnerabilities),
            len(data.hotspots),
        )

        if data.is_empty():
            return HeliosAnalysisResult(
                report=HeliosReport(
                    summary="No scan data provided. Nothing to analyse.",
                    risk_score=0,
                    priority_actions=["Ensure scan tools have completed before triggering Helios."],
                    issues=[],
                ),
                status="completed",
                mode="empty",
            )

        vulnerabilities_json = _safe_json(data.vulnerabilities)
        coverage_json = _safe_json(data.coverage)
        hotspots_json = _safe_json(data.hotspots)

        full_result = await self._run_with_retry(
            prompt=build_analysis_prompt(
                vulnerabilities_json=vulnerabilities_json,
                coverage_json=coverage_json,
                hotspots_json=hotspots_json,
            ),
            label="full_analysis",
        )

        if full_result.report is not None:
            result = HeliosAnalysisResult(
                report=full_result.report,
                status="completed",
                mode="full_analysis",
                attempts_used=full_result.attempts_used,
            )
        else:
            logger.warning("Helios: full analysis failed - attempting fallback prompt.")
            fallback_result = await self._run_with_retry(
                prompt=build_fallback_prompt(vulnerabilities_json),
                label="fallback",
            )
            if fallback_result.report is not None:
                result = HeliosAnalysisResult(
                    report=fallback_result.report,
                    status="degraded",
                    mode="llm_fallback",
                    cause=full_result.cause or fallback_result.cause,
                    cause_code=full_result.cause_code or fallback_result.cause_code,
                    attempts_used=full_result.attempts_used + fallback_result.attempts_used,
                )
            else:
                cause = fallback_result.cause or full_result.cause or "LLM returned unparseable output after retries"
                result = HeliosAnalysisResult(
                    report=build_error_report(cause),
                    status="failed",
                    mode="error_report",
                    cause=cause,
                    cause_code=fallback_result.cause_code or full_result.cause_code,
                    attempts_used=full_result.attempts_used + fallback_result.attempts_used,
                )

        elapsed = time.monotonic() - start_time
        logger.info(
            "Helios analysis complete | audit_id=%s status=%s mode=%s risk_score=%d issues=%d elapsed=%.2fs",
            data.audit_id,
            result.status,
            result.mode,
            result.report.risk_score,
            len(result.report.issues),
            elapsed,
        )
        return result

    async def _run_with_retry(self, prompt: str, label: str) -> HeliosAttemptResult:
        last_cause: str | None = None
        last_cause_code: str | None = None

        for attempt in range(1, self.config.max_retries + 1):
            try:
                raw_text = await self._call_ollama(prompt)
                report = parse_llm_response(raw_text)

                if report is not None:
                    return HeliosAttemptResult(report=report, attempts_used=attempt)

                logger.warning(
                    "Helios [%s] attempt %d/%d: parse failed.",
                    label,
                    attempt,
                    self.config.max_retries,
                )
                last_cause = "LLM returned unparseable output."
                last_cause_code = "unparseable_output"
            except httpx.TimeoutException:
                logger.error(
                    "Helios [%s] attempt %d/%d: Ollama request timed out.",
                    label,
                    attempt,
                    self.config.max_retries,
                )
                last_cause = (
                    f"Ollama request timed out after {self.config.request_timeout:.0f} seconds "
                    f"while running {label}."
                )
                last_cause_code = "timeout"
            except httpx.ConnectError:
                logger.error(
                    "Helios [%s] attempt %d/%d: Cannot connect to Ollama at %s.",
                    label,
                    attempt,
                    self.config.max_retries,
                    self.config.ollama_base_url,
                )
                last_cause = f"Ollama is unreachable at {self.config.ollama_base_url}."
                last_cause_code = "connection_error"
            except Exception as exc:
                logger.exception(
                    "Helios [%s] attempt %d/%d: Unexpected error: %s",
                    label,
                    attempt,
                    self.config.max_retries,
                    exc,
                )
                last_cause = f"Unexpected Helios analysis error during {label}: {exc}"
                last_cause_code = "unexpected_error"

            if attempt < self.config.max_retries:
                await asyncio.sleep(self.config.retry_delay)

        return HeliosAttemptResult(
            report=None,
            cause=last_cause,
            cause_code=last_cause_code,
            attempts_used=self.config.max_retries,
        )

    async def _call_ollama(self, prompt: str) -> str:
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
                {"role": "user", "content": prompt},
            ],
        }

        response = await client.post(self.config.chat_endpoint, json=payload)
        if response.status_code == 404:
            logger.debug("Helios: /api/chat returned 404, falling back to /api/generate")
            return await self._call_ollama_generate(prompt, client)

        response.raise_for_status()
        data = response.json()
        return data.get("message", {}).get("content", "") or data.get("response", "")

    async def _call_ollama_generate(self, prompt: str, client: httpx.AsyncClient) -> str:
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

    async def health_check(self) -> dict[str, Any]:
        client = await self._get_client()
        try:
            response = await client.get(f"{self.config.ollama_base_url}/api/tags", timeout=10.0)
            response.raise_for_status()
            models = [m["name"] for m in response.json().get("models", [])]
            model_available = any(self.config.model in m for m in models)
            return {
                "status": "ok" if model_available else "degraded",
                "ollama_reachable": True,
                "model": self.config.model,
                "model_available": model_available,
                "available_models": models,
                "request_timeout_seconds": self.config.request_timeout,
                "max_retries": self.config.max_retries,
                "retry_delay_seconds": self.config.retry_delay,
            }
        except Exception as exc:
            return {
                "status": "error",
                "ollama_reachable": False,
                "model": self.config.model,
                "model_available": False,
                "request_timeout_seconds": self.config.request_timeout,
                "max_retries": self.config.max_retries,
                "retry_delay_seconds": self.config.retry_delay,
                "error": str(exc),
            }


_default_service: HeliosService | None = None


def get_helios_service(config: HeliosConfig | None = None) -> HeliosService:
    global _default_service
    if _default_service is None:
        _default_service = HeliosService(config or HeliosConfig())
    return _default_service


def _safe_json(obj: Any, indent: int = 2) -> str:
    try:
        return json.dumps(obj, indent=indent, default=str)
    except Exception:
        return "{}"
