"""
app/engines/security/snyk_scanner.py
=====================================
Production-grade Snyk CLI-based dependency vulnerability scanner.

Runs `snyk test --json` in the given project directory, parses the output,
and returns a normalized issue schema compatible with the BugAudit pipeline.

Usage
-----
from app.engines.security.snyk_scanner import SnykScanner

scanner = SnykScanner()
result  = scanner.scan_project("/path/to/project")
"""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
from typing import Any

from app.config import settings

logger = logging.getLogger(__name__)

# ── Severity normalisation map ─────────────────────────────────────────────────
_SNYK_SEV_MAP: dict[str, str] = {
    "critical": "CRITICAL",
    "high":     "HIGH",
    "medium":   "MEDIUM",
    "low":      "LOW",
}

# Snyk exit codes that still carry parseable JSON output
_PARSEABLE_EXIT_CODES = {0, 1}  # 0 = no vulns, 1 = vulns found


def detect_dependency_files(project_path: str) -> dict[str, bool]:
    """
    Check which dependency manifest files exist inside *project_path*.

    Returns a dict like::

        {
            "requirements.txt": True,
            "package.json":     False,
            "Pipfile":          True,
            "pyproject.toml":   False,
            "yarn.lock":        False,
            "package-lock.json": True,
            "Gemfile":          False,
            "go.mod":           False,
        }
    """
    manifests = [
        "requirements.txt",
        "package.json",
        "Pipfile",
        "pyproject.toml",
        "yarn.lock",
        "package-lock.json",
        "Gemfile",
        "go.mod",
    ]
    return {
        name: os.path.isfile(os.path.join(project_path, name))
        for name in manifests
    }


def _snyk_candidates() -> list[str]:
    candidates: list[str] = []

    configured = str(getattr(settings, "SNYK_PATH", "") or "").strip()
    if configured:
        candidates.append(configured)

    for command in ("snyk", "snyk.cmd", "snyk.exe"):
        resolved = shutil.which(command)
        if resolved:
            candidates.append(resolved)

    appdata = os.environ.get("APPDATA", "")
    local_appdata = os.environ.get("LOCALAPPDATA", "")
    user_profile = os.environ.get("USERPROFILE", "")
    common_paths = [
        os.path.join(appdata, "npm", "snyk.cmd"),
        os.path.join(appdata, "npm", "snyk.exe"),
        os.path.join(local_appdata, "npm", "snyk.cmd"),
        os.path.join(local_appdata, "npm", "snyk.exe"),
        os.path.join(user_profile, "AppData", "Roaming", "npm", "snyk.cmd"),
        os.path.join(user_profile, "AppData", "Roaming", "npm", "snyk.exe"),
        os.path.join(user_profile, "scoop", "shims", "snyk.cmd"),
        os.path.join(user_profile, "scoop", "shims", "snyk.exe"),
    ]

    for candidate in common_paths:
        if candidate and os.path.exists(candidate):
            candidates.append(candidate)

    return list(dict.fromkeys(value for value in candidates if value))


def _resolve_snyk_binary() -> str | None:
    for candidate in _snyk_candidates():
        if os.path.isabs(candidate) and os.path.exists(candidate):
            return candidate
        resolved = shutil.which(candidate)
        if resolved:
            return resolved
    return None


def _is_unresolvable_manifest_error(message: str) -> bool:
    normalized = (message or "").lower()
    return any(
        indicator in normalized
        for indicator in (
            "failed to get dependencies",
            "missing required packages",
            "unable to resolve dependencies",
            "unsupported manifest",
            "manifest has issues",
            "could not detect supported target files",
        )
    )


def _normalize_issue(vuln: dict[str, Any], target_file: str) -> dict[str, Any]:
    """
    Convert a raw Snyk vulnerability dict into the BugAudit normalised schema.
    """
    severity_raw = (vuln.get("severity") or "unknown").lower()
    severity     = _SNYK_SEV_MAP.get(severity_raw, "UNKNOWN")

    identifiers = vuln.get("identifiers") or {}
    cve_list    = identifiers.get("CVE") or []
    cwe_list    = identifiers.get("CWE") or []
    cve         = cve_list[0] if cve_list else None

    from_chain     = vuln.get("from") or []
    package_name   = vuln.get("packageName") or (from_chain[1] if len(from_chain) > 1 else "unknown")
    installed_ver  = vuln.get("version") or "unknown"

    upgrade_paths  = vuln.get("upgradePath") or []
    # upgradePath is [false, "pkg@x.y.z", ...]
    fixed_versions: list[str] = []
    for step in upgrade_paths:
        if isinstance(step, str) and "@" in step:
            fixed_versions.append(step.split("@", 1)[1])

    if not fixed_versions:
        patches      = vuln.get("patches") or []
        fixed_versions = [p.get("version", "") for p in patches if p.get("version")]

    references = [l.get("url", "") for l in (vuln.get("references") or []) if l.get("url")]

    return {
        "type":              "dependency",
        "tool":              "snyk",
        "severity":          severity,
        "title":             vuln.get("title") or vuln.get("name") or "Unknown vulnerability",
        "message":           vuln.get("description") or vuln.get("title") or "",
        "package":           package_name,
        "installed_version": installed_ver,
        "fixed_versions":    fixed_versions,
        "file":              vuln.get("from", [target_file])[0] if not target_file else target_file,
        "cve":               cve,
        "cwe":               cwe_list,
        "cvss_score":        vuln.get("cvssScore"),
        "exploit_maturity":  vuln.get("exploit") or vuln.get("exploitMaturity"),
        "is_upgradeable":    vuln.get("isUpgradable", False),
        "is_patchable":      vuln.get("isPatchable", False),
        "references":        references,
        "snyk_id":           vuln.get("id"),
        "disclosure_time":   vuln.get("disclosureTime"),
        "publication_time":  vuln.get("publicationTime"),
        "line":              None,
        "extra": {
            "package":           package_name,
            "installed_version": installed_ver,
            "fixed_versions":    fixed_versions,
            "cve_id":            cve,
            "references":        references,
        },
    }


def _parse_snyk_json(raw: dict[str, Any]) -> list[dict[str, Any]]:
    """
    Parse the top-level Snyk JSON output (single project or multi-project).
    Snyk may return either a single result object or a list of result objects
    when scanning workspaces.
    """
    issues: list[dict[str, Any]] = []

    # Multi-project output (snyk test --all-projects)
    if isinstance(raw, list):
        for project_result in raw:
            issues.extend(_parse_snyk_json(project_result))
        return issues

    target_file = raw.get("displayTargetFile") or raw.get("targetFile") or ""

    for vuln in raw.get("vulnerabilities") or []:
        try:
            issues.append(_normalize_issue(vuln, target_file))
        except Exception as exc:  # noqa: BLE001
            logger.warning("Failed to normalise Snyk issue: %s — %s", vuln.get("id"), exc)

    return issues


class SnykScanner:
    """
    CLI-based Snyk dependency vulnerability scanner.

    Public API
    ----------
    result = SnykScanner().scan_project("/path/to/project")
    """

    TIMEOUT: int = 180  # seconds — Snyk can be slow on large dependency graphs

    # ── Public ────────────────────────────────────────────────────────────────

    def scan_project(self, project_path: str) -> dict[str, Any]:
        """
        Run `snyk test --json` inside *project_path* and return normalised results.

        Returns
        -------
        {
            "status":  "completed" | "failed" | "skipped",
            "tool":    "snyk",
            "issues":  [...],
            "summary": {...},
            "error":   null | "<message>",
        }
        """
        logger.info("SnykScanner: starting scan of %s", project_path)

        if not os.path.isdir(project_path):
            return self._error(f"Project path does not exist: {project_path}")

        dep_files = detect_dependency_files(project_path)
        has_manifests = any(dep_files.values())

        if not has_manifests:
            logger.info("SnykScanner: no manifest files found — skipping")
            return self._skipped("No supported dependency manifest files found in project.")

        snyk_binary = _resolve_snyk_binary()
        if not snyk_binary:
            return self._error(
                "snyk binary not found. Set SNYK_PATH or install it into a location the backend can access."
            )

        return self._run_snyk(project_path, dep_files, snyk_binary)

    # ── Internal ──────────────────────────────────────────────────────────────

    def _run_snyk(
        self,
        project_path: str,
        dep_files: dict[str, bool],
        snyk_binary: str,
    ) -> dict[str, Any]:
        cmd = [snyk_binary, "test", "--json", "--all-projects"]

        try:
            proc = subprocess.run(
                cmd,
                cwd=project_path,
                capture_output=True,
                text=True,
                timeout=self.TIMEOUT,
                shell=False,
            )
        except FileNotFoundError:
            return self._error("snyk binary not found. Set SNYK_PATH to the installed CLI location.")
        except subprocess.TimeoutExpired:
            return self._error(f"snyk scan timed out after {self.TIMEOUT}s")
        except Exception as exc:  # noqa: BLE001
            return self._error(f"Unexpected subprocess error: {exc}")

        stdout = (proc.stdout or "").strip()
        stderr = (proc.stderr or "").strip()

        # Exit code 2 = auth error, 3 = no supported manifests after all, etc.
        if proc.returncode not in _PARSEABLE_EXIT_CODES:
            # Try to extract a meaningful error from JSON or stderr
            err_msg = self._extract_error_message(stdout, stderr, proc.returncode)
            logger.warning("SnykScanner: non-zero exit %d — %s", proc.returncode, err_msg)
            if _is_unresolvable_manifest_error(err_msg):
                return self._skipped(
                    "Snyk could not fully resolve this uploaded manifest, so Snyk findings were skipped for this archive."
                )
            return self._error(err_msg)

        if not stdout:
            if proc.returncode == 0:
                return self._completed([], dep_files, note="Snyk returned no output but exit 0 — assuming clean.")
            if _is_unresolvable_manifest_error(stderr):
                return self._skipped(
                    "Snyk could not fully resolve this uploaded manifest, so Snyk findings were skipped for this archive."
                )
            return self._error(f"Snyk produced no output. stderr: {stderr[:400]}")

        try:
            raw = json.loads(stdout)
        except json.JSONDecodeError as exc:
            return self._error(f"Failed to parse Snyk JSON output: {exc}. stdout[:200]: {stdout[:200]}")

        try:
            issues = _parse_snyk_json(raw)
        except Exception as exc:  # noqa: BLE001
            return self._error(f"Failed to normalise Snyk output: {exc}")

        logger.info("SnykScanner: found %d issue(s) in %s", len(issues), project_path)
        return self._completed(issues, dep_files)

    # ── Response builders ─────────────────────────────────────────────────────

    @staticmethod
    def _completed(
        issues: list[dict[str, Any]],
        dep_files: dict[str, bool],
        note: str | None = None,
    ) -> dict[str, Any]:
        from collections import Counter
        sev_counts = Counter(i.get("severity", "UNKNOWN") for i in issues)
        return {
            "status": "completed",
            "tool":   "snyk",
            "issues": issues,
            "summary": {
                "total":    len(issues),
                "critical": sev_counts.get("CRITICAL", 0),
                "high":     sev_counts.get("HIGH", 0),
                "medium":   sev_counts.get("MEDIUM", 0),
                "low":      sev_counts.get("LOW", 0),
                "unknown":  sev_counts.get("UNKNOWN", 0),
                "manifests_found": [k for k, v in dep_files.items() if v],
            },
            "error": note,
        }

    @staticmethod
    def _skipped(reason: str) -> dict[str, Any]:
        return {
            "status": "skipped",
            "tool":   "snyk",
            "issues": [],
            "summary": {},
            "error":  reason,
        }

    @staticmethod
    def _error(message: str) -> dict[str, Any]:
        return {
            "status": "failed",
            "tool":   "snyk",
            "issues": [],
            "summary": {},
            "error":  message,
        }

    @staticmethod
    def _extract_error_message(stdout: str, stderr: str, exit_code: int) -> str:
        """Try to extract a human-readable error from Snyk output."""
        for text in (stdout, stderr):
            try:
                obj = json.loads(text)
                if isinstance(obj, dict):
                    for key in ("error", "message", "msg"):
                        if obj.get(key):
                            return str(obj[key])
            except (json.JSONDecodeError, Exception):
                pass
        if "MissingApiTokenError" in (stdout + stderr) or "Not authenticated" in (stdout + stderr):
            return "Snyk authentication missing. Run `snyk auth` for the same account used by the backend."
        if "Could not detect supported target files" in (stdout + stderr):
            return "Snyk could not detect supported project files in the given directory."
        if stderr:
            return stderr[:500]
        return f"Snyk exited with code {exit_code} and no parseable output."
