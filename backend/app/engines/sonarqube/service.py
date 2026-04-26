import uuid
import time
import logging
from typing import Dict, Any

from .sonar_api import SonarAPIClient
from .scanner import SonarScanner
from .bandit_scanner import BanditScanner
from .semgrep_scanner import SemgrepScanner
from .pylint_scanner import PylintScanner

from .parser import (
    parse_metrics,
    parse_issues,
    parse_hotspots
)
from .parser_extensions import (
    merge_all_issues,
    calculate_extended_statistics,
)


logger = logging.getLogger("bugaudit.sonar.service")
logger.setLevel(logging.INFO)


class SonarAnalysisError(Exception):
    """
    Raised when a SonarQube analysis fails or data cannot be retrieved.
    """
    pass


class SonarAnalysisService:
    """
    Main orchestration layer for multi-tool code analysis.

    Tools integrated:
    - SonarQube  — bugs, vulnerabilities, code smells, coverage, metrics
    - Bandit     — Python-specific security vulnerabilities
    - Semgrep    — fast multi-ruleset static analysis (OWASP, secrets, etc.)
    - Pylint     — Python code quality, errors, warnings, conventions

    All results are normalised into a unified issue format and merged.
    """

    def __init__(self):

        self.scan_timeout = 60
        self.scan_poll_interval = 3

        self.api = SonarAPIClient()

    # ---------------------------------------------------------
    # Public entry point
    # ---------------------------------------------------------

    def analyze_project(self, project_path: str) -> Dict[str, Any]:

        scan_id = self._generate_scan_id()
        project_key = self._generate_project_key()

        logger.info("Starting multi-tool analysis")
        logger.info("Scan ID:      %s", scan_id)
        logger.info("Project key:  %s", project_key)
        logger.info("Project path: %s", project_path)

        start_time = time.time()

        # ── 1. SonarQube ──────────────────────────────────────
        self._run_scanner(project_path, project_key)
        self._wait_for_sonar_processing(project_key)

        metrics_raw   = self._fetch_metrics(project_key)
        issues_raw    = self._fetch_issues(project_key)
        hotspots_raw  = self._fetch_hotspots(project_key)
        gate_raw      = self._fetch_quality_gate(project_key)
        project_raw   = self._fetch_project_info(project_key)

        metrics  = parse_metrics(metrics_raw)
        sonar_issues = parse_issues(issues_raw)
        hotspots = parse_hotspots(hotspots_raw)

        # ── 2. Bandit ─────────────────────────────────────────
        bandit_raw = self._run_bandit(project_path)

        # ── 3. Semgrep ────────────────────────────────────────
        semgrep_raw = self._run_semgrep(project_path)

        # ── 4. Pylint ─────────────────────────────────────────
        pylint_raw = self._run_pylint(project_path)

        # ── Merge all issues ──────────────────────────────────
        all_issues = merge_all_issues(
            sonar_issues=sonar_issues,
            bandit_raw=bandit_raw,
            semgrep_raw=semgrep_raw,
            pylint_raw=pylint_raw,
        )

        extended_stats = calculate_extended_statistics(all_issues)

        duration = round(time.time() - start_time, 2)

        logger.info("Multi-tool analysis finished in %s seconds", duration)

        return {
            "scan_id":          scan_id,
            "project_key":      project_key,
            "duration":         duration,
            "metrics":          metrics,
            "issues":           all_issues,
            "hotspots":         hotspots,
            "quality_gate":     gate_raw.get("projectStatus", {}).get("status"),
            "project":          project_raw.get("component", {}),
            "summary":          self._build_summary(metrics, all_issues),
            "extended_stats":   extended_stats,
            "tool_results": {
                "sonarqube": {"issues": len(sonar_issues)},
                "bandit":    {"issues": len(bandit_raw.get("results", [])) if bandit_raw else 0},
                "semgrep":   {"issues": len(semgrep_raw.get("results", [])) if semgrep_raw else 0},
                "pylint":    {"issues": len(pylint_raw.get("messages", [])) if pylint_raw else 0},
            }
        }

    # ---------------------------------------------------------
    # SonarQube scanner
    # ---------------------------------------------------------

    def _run_scanner(self, project_path: str, project_key: str) -> None:

        logger.info("Running SonarScanner")

        try:
            scanner = SonarScanner()
            scanner.scan_project(project_path, project_key)

        except Exception as e:
            logger.error("SonarScanner failed: %s", str(e))
            raise SonarAnalysisError(str(e))

    # ---------------------------------------------------------
    # Bandit
    # ---------------------------------------------------------

    def _run_bandit(self, project_path: str) -> Dict[str, Any]:

        logger.info("Running Bandit security scan")

        try:
            result = BanditScanner().scan_project(project_path)
            return result["raw"]

        except Exception as e:
            logger.warning("Bandit scan failed (non-fatal): %s", str(e))
            return {"results": [], "metrics": {}}

    # ---------------------------------------------------------
    # Semgrep
    # ---------------------------------------------------------

    def _run_semgrep(self, project_path: str) -> Dict[str, Any]:

        logger.info("Running Semgrep scan")

        try:
            result = SemgrepScanner().scan_project(project_path)
            return result["raw"]

        except Exception as e:
            logger.warning("Semgrep scan failed (non-fatal): %s", str(e))
            return {"results": [], "errors": []}

    # ---------------------------------------------------------
    # Pylint
    # ---------------------------------------------------------

    def _run_pylint(self, project_path: str) -> Dict[str, Any]:

        logger.info("Running Pylint scan")

        try:
            result = PylintScanner().scan_project(project_path)
            return result["raw"]

        except Exception as e:
            logger.warning("Pylint scan failed (non-fatal): %s", str(e))
            return {"messages": [], "statistics": {}}

    # ---------------------------------------------------------
    # Wait for Sonar processing
    # ---------------------------------------------------------

    def _wait_for_sonar_processing(self, project_key: str):

        logger.info("Waiting for SonarQube processing")

        waited = 0

        while waited < self.scan_timeout:

            try:
                metrics = self.api.get_metrics(project_key)
                if metrics:
                    logger.info("Sonar processing complete")
                    return

            except Exception:
                pass

            time.sleep(self.scan_poll_interval)
            waited += self.scan_poll_interval

        raise SonarAnalysisError("Timed out waiting for Sonar processing")

    # ---------------------------------------------------------
    # Data fetching
    # ---------------------------------------------------------

    def _fetch_metrics(self, project_key):
        logger.info("Fetching Sonar metrics")
        try:
            return self.api.get_metrics(project_key)
        except Exception as e:
            raise SonarAnalysisError(f"Failed to fetch metrics: {str(e)}")

    def _fetch_issues(self, project_key):
        logger.info("Fetching Sonar issues")
        try:
            return self.api.get_issues(project_key)
        except Exception as e:
            raise SonarAnalysisError(f"Failed to fetch issues: {str(e)}")

    def _fetch_hotspots(self, project_key):
        logger.info("Fetching security hotspots")
        try:
            return self.api.get_hotspots(project_key)
        except Exception:
            return {"hotspots": []}

    def _fetch_quality_gate(self, project_key):
        logger.info("Fetching quality gate")
        try:
            return self.api.get_quality_gate(project_key)
        except Exception:
            return {}

    def _fetch_project_info(self, project_key):
        logger.info("Fetching project info")
        try:
            return self.api.get_project_info(project_key)
        except Exception:
            return {}

    # ---------------------------------------------------------
    # Helpers
    # ---------------------------------------------------------

    def _generate_project_key(self):
        return f"bugaudit_{uuid.uuid4().hex}"

    def _generate_scan_id(self):
        return f"scan_{uuid.uuid4().hex}"

    # ---------------------------------------------------------
    # Summary — now covers all tools
    # ---------------------------------------------------------

    def _build_summary(self, metrics, all_issues):

        bugs            = int(metrics.get("bugs", 0))
        vulnerabilities = int(metrics.get("vulnerabilities", 0))
        code_smells     = int(metrics.get("code_smells", 0))

        severity_counts = {"CRITICAL": 0, "MAJOR": 0, "MINOR": 0}

        for issue in all_issues:
            severity = issue.get("severity")
            if severity in severity_counts:
                severity_counts[severity] += 1

        extra_vulns = sum(
            1 for i in all_issues
            if i.get("type") == "VULNERABILITY"
            and i.get("source_tool") in ("bandit", "semgrep")
        )

        risk_level = "LOW"

        if (
            vulnerabilities > 0
            or extra_vulns > 0
            or severity_counts["CRITICAL"] > 0
        ):
            risk_level = "HIGH"

        elif bugs > 5 or severity_counts["MAJOR"] > 5:
            risk_level = "MEDIUM"

        return {
            "bugs":             bugs,
            "vulnerabilities":  vulnerabilities + extra_vulns,
            "code_smells":      code_smells,
            "issues_total":     len(all_issues),
            "critical_issues":  severity_counts["CRITICAL"],
            "major_issues":     severity_counts["MAJOR"],
            "minor_issues":     severity_counts["MINOR"],
            "risk_level":       risk_level,
        }


# ---------------------------------------------------------
# Convenience function for pipeline usage
# ---------------------------------------------------------

def analyze_project(project_path: str):
    service = SonarAnalysisService()
    return service.analyze_project(project_path)