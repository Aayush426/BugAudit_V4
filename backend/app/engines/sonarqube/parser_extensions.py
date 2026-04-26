"""
parser_extensions.py

Normalizes output from Bandit, Semgrep, and Pylint
into the same issue dict format used by parse_issues() in parser.py:

    {
        "type":          str,   # BUG | VULNERABILITY | CODE_SMELL
        "severity":      str,   # CRITICAL | MAJOR | MINOR | INFO
        "message":       str,
        "component":     str,   # file path
        "rule":          str,   # rule / check ID
        "line":          int,
        "status":        str,   # always "OPEN" for new findings
        "creation_date": None,  # not available from CLI tools
        "source_tool":   str,   # bandit | semgrep | pylint
    }
"""

import logging
from typing import Any, Dict, List

logger = logging.getLogger("bugaudit.parser_extensions")
logger.setLevel(logging.INFO)


# =============================================================
# Bandit
# =============================================================

# Bandit severity:   LOW / MEDIUM / HIGH
# Bandit confidence: LOW / MEDIUM / HIGH
# We map by severity; confidence can optionally escalate it.

_BANDIT_SEVERITY_MAP = {
    "HIGH":   "CRITICAL",
    "MEDIUM": "MAJOR",
    "LOW":    "MINOR",
}


def parse_bandit_results(raw: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Parse Bandit JSON output into normalised issue dicts.

    raw = the value of scan_result["raw"] from BanditScanner.scan_project()
    """

    issues = []

    for result in raw.get("results", []):

        severity = _BANDIT_SEVERITY_MAP.get(
            result.get("issue_severity", "").upper(), "INFO"
        )

        issues.append({
            "type":          "VULNERABILITY",
            "severity":      severity,
            "message":       result.get("issue_text", ""),
            "component":     result.get("filename", ""),
            "rule":          result.get("test_id", "") + " " + result.get("test_name", ""),
            "line":          result.get("line_number"),
            "status":        "OPEN",
            "creation_date": None,
            "source_tool":   "bandit",
        })

    return issues


# =============================================================
# Semgrep
# =============================================================

# Semgrep severity: ERROR / WARNING / INFO
_SEMGREP_SEVERITY_MAP = {
    "ERROR":   "CRITICAL",
    "WARNING": "MAJOR",
    "INFO":    "MINOR",
}


def parse_semgrep_results(raw: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Parse Semgrep JSON output into normalised issue dicts.

    raw = the value of scan_result["raw"] from SemgrepScanner.scan_project()
    """

    issues = []

    for result in raw.get("results", []):

        extra = result.get("extra", {})
        severity = _SEMGREP_SEVERITY_MAP.get(
            extra.get("severity", "").upper(), "INFO"
        )

        # Determine issue type from metadata if available
        metadata = extra.get("metadata", {})
        category = metadata.get("category", "security")
        issue_type = "VULNERABILITY" if category == "security" else "CODE_SMELL"

        issues.append({
            "type":          issue_type,
            "severity":      severity,
            "message":       extra.get("message", ""),
            "component":     result.get("path", ""),
            "rule":          result.get("check_id", ""),
            "line":          result.get("start", {}).get("line"),
            "status":        "OPEN",
            "creation_date": None,
            "source_tool":   "semgrep",
        })

    return issues


# =============================================================
# Pylint
# =============================================================

# Pylint message types: F(atal) E(rror) W(arning) R(efactor) C(onvention)
_PYLINT_TYPE_MAP = {
    "F": ("BUG",        "CRITICAL"),
    "E": ("BUG",        "MAJOR"),
    "W": ("CODE_SMELL", "MINOR"),
    "R": ("CODE_SMELL", "MINOR"),
    "C": ("CODE_SMELL", "INFO"),
}


def parse_pylint_results(raw: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Parse Pylint JSON output into normalised issue dicts.

    raw = the value of scan_result["raw"] from PylintScanner.scan_project()
    """

    issues = []

    for msg in raw.get("messages", []):

        msg_type = msg.get("type", "W").upper()[0]  # first char: F/E/W/R/C
        issue_type, severity = _PYLINT_TYPE_MAP.get(msg_type, ("CODE_SMELL", "INFO"))

        issues.append({
            "type":          issue_type,
            "severity":      severity,
            "message":       msg.get("message", ""),
            "component":     msg.get("path", ""),
            "rule":          msg.get("message-id", "") + " " + msg.get("symbol", ""),
            "line":          msg.get("line"),
            "status":        "OPEN",
            "creation_date": None,
            "source_tool":   "pylint",
        })

    return issues


# =============================================================
# Unified helper — merge all tool results into one list
# =============================================================

def merge_all_issues(
    sonar_issues:   List[Dict[str, Any]],
    bandit_raw:     Dict[str, Any] = None,
    semgrep_raw:    Dict[str, Any] = None,
    pylint_raw:     Dict[str, Any] = None,
) -> List[Dict[str, Any]]:
    """
    Merge issues from all tools into a single flat list.
    sonar_issues should already be the output of parse_issues().
    The other arguments are the .raw dicts from each scanner result.
    """

    all_issues = list(sonar_issues)

    if bandit_raw:
        all_issues.extend(parse_bandit_results(bandit_raw))

    if semgrep_raw:
        all_issues.extend(parse_semgrep_results(semgrep_raw))

    if pylint_raw:
        all_issues.extend(parse_pylint_results(pylint_raw))

    logger.info("Total merged issues: %s", len(all_issues))

    return all_issues


# =============================================================
# Extended statistics — works across all tools
# =============================================================

def calculate_extended_statistics(issues: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Compute a full breakdown of issues by severity, type, and source tool.
    Drop-in complement to calculate_issue_statistics() in parser.py.
    """

    by_severity = {"CRITICAL": 0, "MAJOR": 0, "MINOR": 0, "INFO": 0}
    by_type     = {"BUG": 0, "VULNERABILITY": 0, "CODE_SMELL": 0}
    by_tool     = {}

    for issue in issues:

        severity = issue.get("severity", "INFO")
        if severity in by_severity:
            by_severity[severity] += 1

        itype = issue.get("type", "CODE_SMELL")
        if itype in by_type:
            by_type[itype] += 1

        tool = issue.get("source_tool", "sonarqube")
        by_tool[tool] = by_tool.get(tool, 0) + 1

    return {
        "total":       len(issues),
        "by_severity": by_severity,
        "by_type":     by_type,
        "by_tool":     by_tool,
    }