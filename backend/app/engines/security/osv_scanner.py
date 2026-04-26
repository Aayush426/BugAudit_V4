"""
app/engines/security/osv_scanner.py
=====================================
Production-grade OSV.dev API-based dependency vulnerability scanner.

Queries https://api.osv.dev/v1/query for each dependency extracted from
requirements.txt and package.json, then returns a normalised issue schema
compatible with the BugAudit pipeline.

No authentication required. Uses the requests library.

Usage
-----
from app.engines.security.osv_scanner import OSVScanner

scanner = OSVScanner()
result  = scanner.scan_project("/path/to/project")
"""

from __future__ import annotations

import json
import logging
import os
import re
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

import requests

logger = logging.getLogger(__name__)

# ── Constants ──────────────────────────────────────────────────────────────────
OSV_QUERY_URL    = "https://api.osv.dev/v1/query"
OSV_VULN_URL     = "https://api.osv.dev/v1/vulns/{}"   # for full details lookup
REQUEST_TIMEOUT  = 15        # seconds per individual API call
MAX_CONCURRENCY  = 10        # parallel OSV requests
MAX_DEPENDENCIES = 200       # hard cap to avoid abuse / very slow scans

# OSV ecosystem identifiers
_ECOSYSTEM_PYPI = "PyPI"
_ECOSYSTEM_NPM  = "npm"

# Severity mapping from CVSS / OSV severity strings
_SEV_MAP = {
    "CRITICAL": "CRITICAL",
    "HIGH":     "HIGH",
    "MODERATE": "MEDIUM",
    "MEDIUM":   "MEDIUM",
    "LOW":      "LOW",
    "NONE":     "LOW",
}


# ── Dependency file helpers ────────────────────────────────────────────────────

def _parse_requirements_txt(path: str) -> list[tuple[str, str]]:
    """
    Parse a requirements.txt file and return [(package_name, version), ...].
    Handles:
      - django==4.2
      - requests>=2.0,<3.0  (uses first version component)
      - flask[async]~=2.3
      - # comments and blank lines
      - -r other_file.txt  (ignored)
      - git+https://...    (ignored)
    """
    deps: list[tuple[str, str]] = []

    try:
        with open(path, encoding="utf-8", errors="replace") as fh:
            for raw_line in fh:
                line = raw_line.strip()
                if not line or line.startswith("#") or line.startswith("-") or "://" in line:
                    continue
                # Strip inline comment
                line = line.split("#")[0].strip()
                # Match: name[extras]  op  version
                m = re.match(
                    r"^([A-Za-z0-9_\-\.]+)(?:\[.*?\])?[><=!~^]{0,3}([0-9][^\s,;]*)?",
                    line,
                )
                if m:
                    name    = m.group(1).strip()
                    version = (m.group(2) or "").strip()
                    if name:
                        deps.append((name, version))
    except OSError as exc:
        logger.warning("OSVScanner: could not read requirements.txt: %s", exc)

    return deps


def _parse_package_json(path: str) -> list[tuple[str, str]]:
    """
    Parse package.json and return [(package_name, version), ...] for
    dependencies + devDependencies.
    """
    deps: list[tuple[str, str]] = []

    try:
        with open(path, encoding="utf-8", errors="replace") as fh:
            data = json.load(fh)
    except (OSError, json.JSONDecodeError) as exc:
        logger.warning("OSVScanner: could not parse package.json: %s", exc)
        return deps

    for section in ("dependencies", "devDependencies", "peerDependencies"):
        for pkg, ver_spec in (data.get(section) or {}).items():
            # Strip semver range operators: ^1.2.3 → 1.2.3
            version = re.sub(r"^[\^~>=<v\s*]+", "", str(ver_spec)).split(" ")[0].strip()
            if pkg:
                deps.append((pkg, version))

    return deps


def detect_dependency_files(project_path: str) -> dict[str, bool]:
    """
    Detect which dependency manifest files are present in *project_path*.

    Returns
    -------
    {
        "requirements.txt": bool,
        "package.json":     bool,
        "Pipfile":          bool,
        "pyproject.toml":   bool,
    }
    """
    manifests = ["requirements.txt", "package.json", "Pipfile", "pyproject.toml"]
    return {
        name: os.path.isfile(os.path.join(project_path, name))
        for name in manifests
    }


# ── OSV API helpers ────────────────────────────────────────────────────────────

def _query_osv(package: str, version: str, ecosystem: str) -> list[dict[str, Any]]:
    """
    POST a single package query to the OSV API.

    Returns the raw list of vulnerability objects, or [] on any failure.
    """
    payload: dict[str, Any] = {"package": {"name": package, "ecosystem": ecosystem}}
    if version:
        payload["version"] = version

    try:
        resp = requests.post(OSV_QUERY_URL, json=payload, timeout=REQUEST_TIMEOUT)
        resp.raise_for_status()
        return resp.json().get("vulns") or []
    except requests.exceptions.Timeout:
        logger.warning("OSVScanner: timeout querying %s/%s", ecosystem, package)
    except requests.exceptions.HTTPError as exc:
        logger.warning("OSVScanner: HTTP %s for %s/%s", exc.response.status_code, ecosystem, package)
    except requests.exceptions.RequestException as exc:
        logger.warning("OSVScanner: request error for %s/%s: %s", ecosystem, package, exc)
    except (ValueError, KeyError) as exc:
        logger.warning("OSVScanner: unexpected response for %s/%s: %s", ecosystem, package, exc)

    return []


def _extract_severity(vuln: dict[str, Any]) -> str:
    """
    Extract the highest severity level from an OSV vulnerability object.

    OSV encodes severity in `severity` (CVSS), `database_specific.severity`,
    and inside individual `affected[].ecosystem_specific`.
    """
    # 1. Top-level `severity` array (CVSS v3)
    for sev_entry in vuln.get("severity") or []:
        score_type  = (sev_entry.get("type") or "").upper()
        score_value = sev_entry.get("score") or ""
        if "CVSS" in score_type and score_value:
            # CVSS v3 base score → categorical mapping
            try:
                numeric = float(re.search(r"(\d+\.\d+)", score_value).group(1))  # type: ignore[union-attr]
                if numeric >= 9.0:
                    return "CRITICAL"
                if numeric >= 7.0:
                    return "HIGH"
                if numeric >= 4.0:
                    return "MEDIUM"
                return "LOW"
            except (AttributeError, ValueError):
                pass

    # 2. database_specific.severity (GitHub / PyPI advisories)
    db_sev = (
        (vuln.get("database_specific") or {}).get("severity") or ""
    ).upper()
    if db_sev in _SEV_MAP:
        return _SEV_MAP[db_sev]

    # 3. ecosystem_specific inside affected[]
    for affected in vuln.get("affected") or []:
        eco_sev = (
            (affected.get("ecosystem_specific") or {}).get("severity") or ""
        ).upper()
        if eco_sev in _SEV_MAP:
            return _SEV_MAP[eco_sev]

    return "UNKNOWN"


def _extract_cve(vuln: dict[str, Any]) -> str | None:
    """Return the first CVE alias from an OSV vuln, if present."""
    for alias in vuln.get("aliases") or []:
        if alias.upper().startswith("CVE-"):
            return alias.upper()
    return None


def _extract_fixed_versions(vuln: dict[str, Any], package: str, ecosystem: str) -> list[str]:
    """Extract fixed version strings from an OSV vuln object."""
    fixed: list[str] = []
    for affected in vuln.get("affected") or []:
        pkg_name = (affected.get("package") or {}).get("name", "")
        if pkg_name.lower() != package.lower():
            continue
        for rng in affected.get("ranges") or []:
            for event in rng.get("events") or []:
                if "fixed" in event:
                    fixed.append(event["fixed"])
    return fixed


def _normalize_osv_issue(
    vuln: dict[str, Any],
    package: str,
    version: str,
    ecosystem: str,
) -> dict[str, Any]:
    """Convert a raw OSV vulnerability dict into the BugAudit normalised schema."""
    osv_id     = vuln.get("id", "")
    severity   = _extract_severity(vuln)
    cve        = _extract_cve(vuln)
    fixed_vers = _extract_fixed_versions(vuln, package, ecosystem)
    references = [r.get("url", "") for r in (vuln.get("references") or []) if r.get("url")]
    reference  = f"https://osv.dev/vulnerability/{osv_id}" if osv_id else (references[0] if references else "")

    title   = vuln.get("summary") or vuln.get("details") or "Known vulnerability"
    message = vuln.get("details") or title

    return {
        "type":              "dependency",
        "tool":              "osv",
        "severity":          severity,
        "title":             title[:200],
        "message":           message[:500],
        "package":           package,
        "installed_version": version,
        "fixed_versions":    fixed_vers,
        "file":              "requirements.txt" if ecosystem == _ECOSYSTEM_PYPI else "package.json",
        "cve":               cve,
        "cwe":               [],
        "cvss_score":        None,
        "exploit_maturity":  None,
        "is_upgradeable":    bool(fixed_vers),
        "is_patchable":      False,
        "references":        references,
        "osv_id":            osv_id,
        "ecosystem":         ecosystem,
        "published":         vuln.get("published"),
        "modified":          vuln.get("modified"),
        "line":              None,
        "extra": {
            "package":           package,
            "installed_version": version,
            "fixed_versions":    fixed_vers,
            "cve_id":            cve,
            "references":        references,
            "osv_id":            osv_id,
        },
    }


# ── Main scanner class ─────────────────────────────────────────────────────────

class OSVScanner:
    """
    API-based OSV.dev dependency vulnerability scanner.

    Public API
    ----------
    result = OSVScanner().scan_project("/path/to/project")
    """

    def __init__(
        self,
        max_concurrency: int = MAX_CONCURRENCY,
        max_dependencies: int = MAX_DEPENDENCIES,
        timeout: int = REQUEST_TIMEOUT,
    ) -> None:
        self.max_concurrency  = max_concurrency
        self.max_dependencies = max_dependencies
        self.timeout          = timeout

    # ── Public ────────────────────────────────────────────────────────────────

    def scan_project(self, project_path: str) -> dict[str, Any]:
        """
        Scan *project_path* for dependency vulnerabilities using OSV.dev.

        Reads requirements.txt and/or package.json, queries the OSV API for
        each dependency, and returns normalised results.

        Returns
        -------
        {
            "status":  "completed" | "failed" | "skipped",
            "tool":    "osv",
            "issues":  [...],
            "summary": {...},
            "error":   null | "<message>",
        }
        """
        logger.info("OSVScanner: starting scan of %s", project_path)

        if not os.path.isdir(project_path):
            return self._error(f"Project path does not exist: {project_path}")

        dep_files = detect_dependency_files(project_path)

        # Collect all dependencies with their ecosystem
        all_deps: list[tuple[str, str, str]] = []  # (package, version, ecosystem)

        req_path = os.path.join(project_path, "requirements.txt")
        if dep_files.get("requirements.txt"):
            py_deps = _parse_requirements_txt(req_path)
            all_deps.extend((pkg, ver, _ECOSYSTEM_PYPI) for pkg, ver in py_deps)
            logger.info("OSVScanner: found %d Python deps in requirements.txt", len(py_deps))

        pkg_path = os.path.join(project_path, "package.json")
        if dep_files.get("package.json"):
            js_deps = _parse_package_json(pkg_path)
            all_deps.extend((pkg, ver, _ECOSYSTEM_NPM) for pkg, ver in js_deps)
            logger.info("OSVScanner: found %d Node deps in package.json", len(js_deps))

        if not all_deps:
            logger.info("OSVScanner: no dependencies found — skipping")
            return self._skipped("No supported dependency files found (requirements.txt / package.json).")

        # Hard cap
        if len(all_deps) > self.max_dependencies:
            logger.warning(
                "OSVScanner: capping %d deps to %d", len(all_deps), self.max_dependencies
            )
            all_deps = all_deps[: self.max_dependencies]

        issues = self._query_all(all_deps)

        logger.info("OSVScanner: found %d vulnerabilities across %d deps", len(issues), len(all_deps))
        return self._completed(issues, dep_files, len(all_deps))

    # ── Internal ──────────────────────────────────────────────────────────────

    def _query_all(
        self, deps: list[tuple[str, str, str]]
    ) -> list[dict[str, Any]]:
        """
        Query OSV for every (package, version, ecosystem) tuple in *deps*
        using a thread pool for concurrency.
        """
        issues: list[dict[str, Any]] = []
        seen_vuln_ids: set[str] = set()

        def _worker(pkg: str, ver: str, eco: str) -> list[dict[str, Any]]:
            raw_vulns = _query_osv(pkg, ver, eco)
            results: list[dict[str, Any]] = []
            for vuln in raw_vulns:
                vuln_id = vuln.get("id", "")
                # De-duplicate per package (same CVE can appear for multiple semver ranges)
                dedup_key = f"{eco}:{pkg}:{vuln_id}"
                if dedup_key in seen_vuln_ids:
                    continue
                seen_vuln_ids.add(dedup_key)
                try:
                    results.append(_normalize_osv_issue(vuln, pkg, ver, eco))
                except Exception as exc:  # noqa: BLE001
                    logger.warning("OSVScanner: normalisation error for %s/%s: %s", eco, pkg, exc)
            return results

        with ThreadPoolExecutor(max_workers=self.max_concurrency) as pool:
            futures = {
                pool.submit(_worker, pkg, ver, eco): (pkg, ver, eco)
                for pkg, ver, eco in deps
            }
            for future in as_completed(futures):
                pkg, ver, eco = futures[future]
                try:
                    issues.extend(future.result())
                except Exception as exc:  # noqa: BLE001
                    logger.warning("OSVScanner: worker error for %s/%s/%s: %s", eco, pkg, ver, exc)

        # Sort by severity
        _order = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "UNKNOWN": 4}
        issues.sort(key=lambda x: _order.get(x.get("severity", "UNKNOWN"), 4))
        return issues

    # ── Response builders ─────────────────────────────────────────────────────

    @staticmethod
    def _completed(
        issues: list[dict[str, Any]],
        dep_files: dict[str, bool],
        total_scanned: int,
    ) -> dict[str, Any]:
        sev_counts = Counter(i.get("severity", "UNKNOWN") for i in issues)
        return {
            "status": "completed",
            "tool":   "osv",
            "issues": issues,
            "summary": {
                "total":           len(issues),
                "critical":        sev_counts.get("CRITICAL", 0),
                "high":            sev_counts.get("HIGH", 0),
                "medium":          sev_counts.get("MEDIUM", 0),
                "low":             sev_counts.get("LOW", 0),
                "unknown":         sev_counts.get("UNKNOWN", 0),
                "deps_scanned":    total_scanned,
                "manifests_found": [k for k, v in dep_files.items() if v],
            },
            "error": None,
        }

    @staticmethod
    def _skipped(reason: str) -> dict[str, Any]:
        return {
            "status": "skipped",
            "tool":   "osv",
            "issues": [],
            "summary": {},
            "error":  reason,
        }

    @staticmethod
    def _error(message: str) -> dict[str, Any]:
        return {
            "status": "failed",
            "tool":   "osv",
            "issues": [],
            "summary": {},
            "error":  message,
        }