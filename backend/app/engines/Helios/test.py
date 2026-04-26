"""
Helios Test Suite
=================
Unit and integration tests for parser.py, prompts.py, and service.py.
Run with: pytest tests/test_helios.py -v
"""

from __future__ import annotations

import json
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.engines.helios.parser import (
    HeliosReport,
    HeliosIssue,
    TestCase,
    Fix,
    build_error_report,
    parse_llm_response,
)
from app.engines.helios.prompts import (
    build_analysis_prompt,
    build_fallback_prompt,
    SYSTEM_PROMPT,
)
from app.engines.helios.service import (
    HeliosConfig,
    HeliosInput,
    HeliosService,
    _safe_json,
)


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

VALID_REPORT_JSON = {
    "summary": "auth.py has critical cross-correlated issues.",
    "risk_score": 9,
    "priority_actions": ["Patch sqlalchemy to 2.0.0", "Add tests for auth.py"],
    "issues": [
        {
            "issue": "SQL Injection in auth.py",
            "severity": "critical",
            "explanation": "Unsanitised input passed directly to SQL query.",
            "test_cases": [
                {
                    "type": "attack",
                    "description": "Classic SQL injection",
                    "payload": "' OR 1=1 --",
                }
            ],
            "fixes": [
                {
                    "type": "upgrade",
                    "description": "Upgrade sqlalchemy",
                    "snippet": "pip install sqlalchemy>=2.0.0",
                }
            ],
            "risk_context": "auth.py: uncovered + high complexity + vulnerable = critical",
            "confidence": 0.95,
        }
    ],
}

SAMPLE_VULNERABILITIES = [
    {
        "id": "CVE-2023-44270",
        "file": "auth.py",
        "severity": "high",
        "description": "SQL injection",
    }
]

SAMPLE_COVERAGE = {"percentage": 62, "uncovered_files": ["auth.py"]}

SAMPLE_HOTSPOTS = [{"file": "auth.py", "complexity": "high"}]


# ---------------------------------------------------------------------------
# Parser tests
# ---------------------------------------------------------------------------

class TestParseDirectJSON:
    def test_valid_direct_json(self):
        raw = json.dumps(VALID_REPORT_JSON)
        report = parse_llm_response(raw)
        assert report is not None
        assert report.risk_score == 9
        assert len(report.issues) == 1

    def test_json_with_leading_prose(self):
        raw = "Sure! Here is the analysis:\n\n" + json.dumps(VALID_REPORT_JSON)
        report = parse_llm_response(raw)
        assert report is not None
        assert report.summary == "auth.py has critical cross-correlated issues."

    def test_json_in_markdown_fence(self):
        raw = "```json\n" + json.dumps(VALID_REPORT_JSON) + "\n```"
        report = parse_llm_response(raw)
        assert report is not None
        assert report.risk_score == 9

    def test_empty_input_returns_none(self):
        assert parse_llm_response("") is None
        assert parse_llm_response("   ") is None

    def test_garbage_input_returns_none(self):
        assert parse_llm_response("this is not json at all") is None

    def test_risk_score_clamped(self):
        data = {**VALID_REPORT_JSON, "risk_score": 999}
        report = parse_llm_response(json.dumps(data))
        assert report is not None
        assert report.risk_score == 10

    def test_confidence_clamped(self):
        data = json.loads(json.dumps(VALID_REPORT_JSON))
        data["issues"][0]["confidence"] = 99.9
        report = parse_llm_response(json.dumps(data))
        assert report is not None
        assert report.issues[0].confidence == 1.0

    def test_invalid_severity_normalised(self):
        data = json.loads(json.dumps(VALID_REPORT_JSON))
        data["issues"][0]["severity"] = "SUPER_CRITICAL"
        report = parse_llm_response(json.dumps(data))
        assert report is not None
        assert report.issues[0].severity == "medium"  # default

    def test_partial_rescue_on_missing_fields(self):
        # Missing required fields — should rescue with defaults
        partial = {"summary": "partial", "risk_score": 3}
        report = parse_llm_response(json.dumps(partial))
        assert report is not None
        assert report.issues == []

    def test_trailing_comma_cleaned(self):
        raw = '{"summary": "test", "risk_score": 5, "priority_actions": [], "issues": [],}'
        report = parse_llm_response(raw)
        assert report is not None


class TestBuildErrorReport:
    def test_always_returns_report(self):
        report = build_error_report("Test failure reason")
        assert isinstance(report, HeliosReport)
        assert "Test failure reason" in report.summary
        assert report.risk_score == 5
        assert len(report.priority_actions) > 0


# ---------------------------------------------------------------------------
# Prompt tests
# ---------------------------------------------------------------------------

class TestPrompts:
    def test_system_prompt_non_empty(self):
        assert len(SYSTEM_PROMPT) > 50

    def test_analysis_prompt_contains_all_placeholders_filled(self):
        prompt = build_analysis_prompt(
            vulnerabilities_json='[{"id": "CVE-001"}]',
            coverage_json='{"percentage": 70}',
            hotspots_json='[{"file": "auth.py"}]',
        )
        assert "CVE-001" in prompt
        assert "70" in prompt
        assert "auth.py" in prompt
        assert "OUTPUT SCHEMA" in prompt

    def test_fallback_prompt_contains_vulns(self):
        prompt = build_fallback_prompt('[{"id": "CVE-002"}]')
        assert "CVE-002" in prompt

    def test_analysis_prompt_requests_json_only(self):
        prompt = build_analysis_prompt("{}", "{}", "{}")
        assert "JSON" in prompt


# ---------------------------------------------------------------------------
# Service tests
# ---------------------------------------------------------------------------

class TestHeliosInput:
    def test_empty_detection(self):
        empty = HeliosInput()
        assert empty.is_empty() is True

    def test_non_empty_with_vulns(self):
        inp = HeliosInput(vulnerabilities=[{"id": "CVE-001"}])
        assert inp.is_empty() is False

    def test_non_empty_with_hotspots(self):
        inp = HeliosInput(hotspots=[{"file": "auth.py"}])
        assert inp.is_empty() is False


class TestHeliosConfig:
    def test_default_model(self):
        cfg = HeliosConfig()
        assert cfg.model == "codellama:13b"

    def test_chat_endpoint(self):
        cfg = HeliosConfig(ollama_base_url="http://localhost:11434")
        assert cfg.chat_endpoint == "http://localhost:11434/api/chat"

    def test_generate_endpoint(self):
        cfg = HeliosConfig(ollama_base_url="http://localhost:11434")
        assert cfg.generate_endpoint == "http://localhost:11434/api/generate"


class TestSafeJson:
    def test_serialises_list(self):
        result = _safe_json([1, 2, 3])
        assert json.loads(result) == [1, 2, 3]

    def test_handles_unserializable(self):
        # datetime objects should be stringified via default=str
        from datetime import datetime
        result = _safe_json({"ts": datetime(2024, 1, 1)})
        assert "2024" in result

    def test_fallback_on_circular(self):
        d: dict = {}
        d["self"] = d  # circular reference
        result = _safe_json(d)
        assert result == "{}"


class TestHeliosServiceEmptyInput:
    @pytest.mark.asyncio
    async def test_empty_input_returns_zero_risk(self):
        svc = HeliosService()
        report = await svc.analyze(HeliosInput())
        assert report.risk_score == 0
        assert "No scan data" in report.summary


class TestHeliosServiceWithMockedOllama:
    @pytest.mark.asyncio
    async def test_successful_analysis(self):
        svc = HeliosService()

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "message": {"content": json.dumps(VALID_REPORT_JSON)}
        }
        mock_response.raise_for_status = MagicMock()

        with patch.object(svc, "_get_client") as mock_get_client:
            mock_client = AsyncMock()
            mock_client.post = AsyncMock(return_value=mock_response)
            mock_get_client.return_value = mock_client

            inp = HeliosInput(
                vulnerabilities=SAMPLE_VULNERABILITIES,
                coverage=SAMPLE_COVERAGE,
                hotspots=SAMPLE_HOTSPOTS,
            )
            report = await svc.analyze(inp)

        assert report.risk_score == 9
        assert len(report.issues) == 1
        assert report.issues[0].severity == "critical"

    @pytest.mark.asyncio
    async def test_ollama_timeout_returns_error_report(self):
        import httpx

        svc = HeliosService(HeliosConfig(max_retries=1, retry_delay=0))

        with patch.object(svc, "_get_client") as mock_get_client:
            mock_client = AsyncMock()
            mock_client.post = AsyncMock(side_effect=httpx.TimeoutException("timeout"))
            mock_get_client.return_value = mock_client

            inp = HeliosInput(vulnerabilities=SAMPLE_VULNERABILITIES)
            report = await svc.analyze(inp)

        # Must not crash — returns error report
        assert isinstance(report, HeliosReport)
        assert report.risk_score == 5

    @pytest.mark.asyncio
    async def test_invalid_llm_json_triggers_fallback(self):
        svc = HeliosService(HeliosConfig(max_retries=1, retry_delay=0))
        call_count = 0

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.raise_for_status = MagicMock()

        async def side_effect(*args, **kwargs):
            nonlocal call_count
            call_count += 1
            mock_response.json.return_value = {
                "message": {"content": "this is not json"}
            }
            return mock_response

        with patch.object(svc, "_get_client") as mock_get_client:
            mock_client = AsyncMock()
            mock_client.post = AsyncMock(side_effect=side_effect)
            mock_get_client.return_value = mock_client

            inp = HeliosInput(vulnerabilities=SAMPLE_VULNERABILITIES)
            report = await svc.analyze(inp)

        # Both full + fallback attempts fail → error report
        assert isinstance(report, HeliosReport)

    @pytest.mark.asyncio
    async def test_health_check_reachable(self):
        svc = HeliosService()

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "models": [{"name": "codellama:13b"}]
        }
        mock_response.raise_for_status = MagicMock()

        with patch.object(svc, "_get_client") as mock_get_client:
            mock_client = AsyncMock()
            mock_client.get = AsyncMock(return_value=mock_response)
            mock_get_client.return_value = mock_client

            status = await svc.health_check()

        assert status["status"] == "ok"
        assert status["model_available"] is True

    @pytest.mark.asyncio
    async def test_health_check_unreachable(self):
        import httpx

        svc = HeliosService()

        with patch.object(svc, "_get_client") as mock_get_client:
            mock_client = AsyncMock()
            mock_client.get = AsyncMock(side_effect=httpx.ConnectError("refused"))
            mock_get_client.return_value = mock_client

            status = await svc.health_check()

        assert status["status"] == "error"
        assert status["ollama_reachable"] is False