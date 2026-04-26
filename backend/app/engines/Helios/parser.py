"""
Helios Output Parser
====================
Extracts, validates, and normalises JSON from raw LLM responses.
Never raises — always returns a safe HeliosReport or a structured fallback.
"""

from __future__ import annotations

import json
import logging
import re
from typing import Any

from pydantic import BaseModel, Field, field_validator, model_validator

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Pydantic output models (strict schema enforcement)
# ---------------------------------------------------------------------------

class TestCase(BaseModel):
    type: str = Field(..., description="attack | edge_case | negative")
    description: str
    payload: str | None = None

    @field_validator("type")
    @classmethod
    def validate_type(cls, v: str) -> str:
        allowed = {"attack", "edge_case", "negative"}
        return v if v in allowed else "edge_case"


class Fix(BaseModel):
    type: str = Field(..., description="upgrade | code_change | config")
    description: str
    snippet: str | None = None

    @field_validator("type")
    @classmethod
    def validate_type(cls, v: str) -> str:
        allowed = {"upgrade", "code_change", "config"}
        return v if v in allowed else "code_change"


class HeliosIssue(BaseModel):
    issue: str
    severity: str = "medium"
    explanation: str
    test_cases: list[TestCase] = Field(default_factory=list)
    fixes: list[Fix] = Field(default_factory=list)
    risk_context: str = ""
    confidence: float = Field(default=0.5, ge=0.0, le=1.0)

    @field_validator("severity")
    @classmethod
    def validate_severity(cls, v: str) -> str:
        allowed = {"critical", "high", "medium", "low", "info"}
        return v.lower() if v.lower() in allowed else "medium"

    @field_validator("confidence")
    @classmethod
    def clamp_confidence(cls, v: float) -> float:
        return max(0.0, min(1.0, v))


class HeliosReport(BaseModel):
    summary: str
    risk_score: int = Field(default=5, ge=0, le=10)
    priority_actions: list[str] = Field(default_factory=list)
    issues: list[HeliosIssue] = Field(default_factory=list)

    @field_validator("risk_score")
    @classmethod
    def clamp_risk_score(cls, v: int) -> int:
        return max(0, min(10, int(v)))


# ---------------------------------------------------------------------------
# Extraction strategies
# ---------------------------------------------------------------------------

def _extract_json_direct(text: str) -> dict[str, Any] | None:
    """Attempt direct JSON parse of the entire response."""
    try:
        return json.loads(text.strip())
    except json.JSONDecodeError:
        return None


def _extract_json_fence(text: str) -> dict[str, Any] | None:
    """Extract JSON from markdown code fences (```json ... ```)."""
    pattern = r"```(?:json)?\s*(\{.*?\})\s*```"
    match = re.search(pattern, text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except json.JSONDecodeError:
            pass
    return None


def _extract_json_brace(text: str) -> dict[str, Any] | None:
    """
    Find the outermost {...} block in the response via bracket counting.
    Handles cases where the model prepends prose before the JSON.
    """
    start = text.find("{")
    if start == -1:
        return None

    depth = 0
    in_string = False
    escape_next = False

    for i, ch in enumerate(text[start:], start=start):
        if escape_next:
            escape_next = False
            continue
        if ch == "\\" and in_string:
            escape_next = True
            continue
        if ch == '"':
            in_string = not in_string
            continue
        if in_string:
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                candidate = text[start : i + 1]
                try:
                    return json.loads(candidate)
                except json.JSONDecodeError:
                    # Try to salvage with minor cleanup
                    cleaned = _clean_json_string(candidate)
                    try:
                        return json.loads(cleaned)
                    except json.JSONDecodeError:
                        return None
    return None


def _clean_json_string(text: str) -> str:
    """
    Lightweight JSON sanitiser:
    - Remove trailing commas before ] or }
    - Replace Python None/True/False with JSON equivalents
    """
    text = re.sub(r",\s*([}\]])", r"\1", text)          # trailing commas
    text = re.sub(r"\bNone\b", "null", text)
    text = re.sub(r"\bTrue\b", "true", text)
    text = re.sub(r"\bFalse\b", "false", text)
    return text


# ---------------------------------------------------------------------------
# Public parser API
# ---------------------------------------------------------------------------

def parse_llm_response(raw_text: str) -> HeliosReport | None:
    """
    Attempt to extract a valid HeliosReport from raw LLM output.

    Tries three strategies in order:
      1. Direct JSON parse
      2. Markdown fence extraction
      3. Brace-balanced extraction

    Returns None if all strategies fail — caller decides on fallback.
    """
    if not raw_text or not raw_text.strip():
        logger.warning("Helios parser received empty LLM response.")
        return None

    strategies = [
        ("direct", _extract_json_direct),
        ("fence",  _extract_json_fence),
        ("brace",  _extract_json_brace),
    ]

    raw_dict: dict[str, Any] | None = None
    for name, fn in strategies:
        raw_dict = fn(raw_text)
        if raw_dict is not None:
            logger.debug("Helios parser succeeded with strategy: %s", name)
            break

    if raw_dict is None:
        logger.error(
            "Helios parser: all extraction strategies failed. "
            "Raw response (first 500 chars): %s",
            raw_text[:500],
        )
        return None

    try:
        return HeliosReport.model_validate(raw_dict)
    except Exception as exc:
        logger.error("Helios parser: Pydantic validation failed: %s", exc)
        # Attempt partial rescue — build a minimal valid report
        return _partial_rescue(raw_dict)


def _partial_rescue(raw: dict[str, Any]) -> HeliosReport | None:
    """
    Last-resort partial reconstruction of a HeliosReport from a malformed dict.
    Picks whatever fields are present and fills the rest with safe defaults.
    """
    try:
        issues: list[HeliosIssue] = []
        for item in raw.get("issues", []):
            if not isinstance(item, dict):
                continue
            try:
                issues.append(HeliosIssue.model_validate(item))
            except Exception:
                # Skip unparseable issues rather than crashing
                continue

        return HeliosReport(
            summary=str(raw.get("summary", "Partial analysis — some data could not be parsed.")),
            risk_score=int(raw.get("risk_score", 5)),
            priority_actions=[str(a) for a in raw.get("priority_actions", []) if isinstance(a, str)],
            issues=issues,
        )
    except Exception as exc:
        logger.error("Helios parser: partial rescue also failed: %s", exc)
        return None


def build_error_report(reason: str) -> HeliosReport:
    """
    Construct a safe placeholder report when the LLM call itself fails
    (network error, timeout, model unavailable, etc.).
    """
    return HeliosReport(
        summary=(
            f"Helios analysis could not complete: {reason}. "
            "Raw scan data is still available in the audit log."
        ),
        risk_score=5,
        priority_actions=[
            "Review raw scan outputs manually.",
            "Check Ollama service availability.",
            "Re-trigger Helios analysis once the service recovers.",
        ],
        issues=[],
    )