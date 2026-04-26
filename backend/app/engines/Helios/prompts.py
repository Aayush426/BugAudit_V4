"""
Helios Prompt Templates
=======================
All prompt templates used by the Helios AI intelligence module.
Prompts are designed to produce strict JSON output from codellama:13b.
"""

from typing import Any


# ---------------------------------------------------------------------------
# System prompt — enforces JSON-only output from the model
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """You are Helios, an elite DevSecOps AI security analyst embedded in BugAudit.

STRICT RULES:
- Output ONLY valid JSON. No markdown. No prose. No code fences.
- Never add explanatory text before or after the JSON object.
- All string values must be properly escaped.
- Follow the exact output schema provided in each prompt.
- Be concise but technically precise. Target audience: senior developers.
"""


# ---------------------------------------------------------------------------
# Main analysis prompt
# ---------------------------------------------------------------------------

FULL_ANALYSIS_PROMPT_TEMPLATE = """\
Analyze the following DevSecOps scan results and produce a unified intelligence report.

=== INPUT DATA ===

VULNERABILITIES:
{vulnerabilities_json}

COVERAGE REPORT:
{coverage_json}

CODESCENE HOTSPOTS:
{hotspots_json}

=== CROSS-ANALYSIS INSTRUCTIONS ===

1. For each vulnerability:
   - Write a developer-friendly explanation (no jargon overload).
   - Assign severity: critical | high | medium | low | info
   - Generate test_cases: include attack payloads, edge cases, and negative cases.
   - Suggest fixes: exact package upgrades AND minimal code snippets where applicable.
   - Compute confidence (0.0–1.0) based on how complete the input data is.
   - Add risk_context: if the vulnerable file also appears in uncovered_files OR hotspots,
     escalate priority and mention it explicitly.

2. Coverage intelligence:
   - Flag any file in uncovered_files that is ALSO in vulnerabilities or hotspots.
   - Summarise total coverage gaps relevant to security posture.

3. CodeScene intelligence:
   - Flag any hotspot (complexity=high) that is ALSO vulnerable or uncovered.
   - Explain WHY high complexity + low coverage + vulnerability = critical risk.

4. Cross-analysis examples (use this logic):
   - File appears in vulnerabilities + uncovered_files + hotspots → CRITICAL priority.
   - File appears in vulnerabilities + hotspots (but covered) → HIGH priority.
   - File appears in vulnerabilities only → normal severity.

5. Compute a single risk_score (0–10):
   - 9-10: multiple critical cross-correlated files
   - 7-8:  high severity issues with coverage or hotspot overlap
   - 5-6:  moderate issues, some overlap
   - 3-4:  low severity, minimal overlap
   - 0-2:  informational only

6. Write a summary (2-4 sentences) describing the overall security posture,
   highlighting the most dangerous cross-correlated file(s) first.

7. List priority_actions as an ordered array of strings (most urgent first).

=== REQUIRED OUTPUT SCHEMA (return ONLY this JSON, nothing else) ===

{{
  "summary": "<string>",
  "risk_score": <integer 0-10>,
  "priority_actions": ["<string>", ...],
  "issues": [
    {{
      "issue": "<short title>",
      "severity": "<critical|high|medium|low|info>",
      "explanation": "<developer-friendly explanation>",
      "test_cases": [
        {{
          "type": "<attack|edge_case|negative>",
          "description": "<what to test>",
          "payload": "<concrete payload or input>"
        }}
      ],
      "fixes": [
        {{
          "type": "<upgrade|code_change|config>",
          "description": "<what to do>",
          "snippet": "<code or command if applicable, else null>"
        }}
      ],
      "risk_context": "<cross-analysis context: coverage + hotspot correlation>",
      "confidence": <float 0.0-1.0>
    }}
  ]
}}
"""


# ---------------------------------------------------------------------------
# Fallback prompt — used when main analysis fails to parse
# ---------------------------------------------------------------------------

FALLBACK_PROMPT_TEMPLATE = """\
Produce a minimal security analysis JSON for the following vulnerability list.

VULNERABILITIES:
{vulnerabilities_json}

Return ONLY this JSON structure, nothing else:

{{
  "summary": "<2 sentence summary>",
  "risk_score": <integer 0-10>,
  "priority_actions": ["<action>"],
  "issues": [
    {{
      "issue": "<title>",
      "severity": "<critical|high|medium|low|info>",
      "explanation": "<explanation>",
      "test_cases": [],
      "fixes": [],
      "risk_context": "Partial analysis — coverage and hotspot data unavailable.",
      "confidence": 0.4
    }}
  ]
}}
"""


# ---------------------------------------------------------------------------
# Builder helpers
# ---------------------------------------------------------------------------

def build_analysis_prompt(
    vulnerabilities_json: str,
    coverage_json: str,
    hotspots_json: str,
) -> str:
    """Render the full analysis prompt with serialised input data."""
    return FULL_ANALYSIS_PROMPT_TEMPLATE.format(
        vulnerabilities_json=vulnerabilities_json,
        coverage_json=coverage_json,
        hotspots_json=hotspots_json,
    )


def build_fallback_prompt(vulnerabilities_json: str) -> str:
    """Render the minimal fallback prompt."""
    return FALLBACK_PROMPT_TEMPLATE.format(
        vulnerabilities_json=vulnerabilities_json,
    )