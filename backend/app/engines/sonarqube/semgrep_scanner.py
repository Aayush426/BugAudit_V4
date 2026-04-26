import subprocess
import json
import logging
import time
from pathlib import Path
from typing import Dict, Any

logger = logging.getLogger("bugaudit.semgrep.scanner")
logger.setLevel(logging.INFO)


class SemgrepScannerError(Exception):
    """Raised when Semgrep execution fails"""
    pass


class SemgrepScanner:
    """
    Wraps the Semgrep CLI for static analysis.
    Runs Python-specific security and quality rulesets.
    """

    # Semgrep registy rulesets to run for Python projects
    RULESETS = [
        "p/python",
        "p/security-audit",
        "p/owasp-top-ten",
        "p/secrets",
    ]

    def __init__(self, timeout: int = 300):
        self.timeout = timeout

    # ---------------------------------------------------------
    # Public scan method
    # ---------------------------------------------------------

    def scan_project(self, project_path: str) -> Dict[str, Any]:

        project_dir = Path(project_path)

        if not project_dir.exists():
            raise FileNotFoundError(f"Project path does not exist: {project_path}")

        logger.info("Starting Semgrep scan")
        logger.info("Project path: %s", project_path)

        start_time = time.time()

        command = self._build_command(project_path)

        process = subprocess.run(
            command,
            capture_output=True,
            text=True,
            shell=True,
            timeout=self.timeout
        )

        duration = round(time.time() - start_time, 2)

        logger.info("Semgrep scan finished in %s seconds", duration)

        # Semgrep exits 1 when findings exist — not an error
        if process.returncode not in (0, 1):
            logger.error("Semgrep failed: %s", process.stderr)
            raise SemgrepScannerError(
                f"Semgrep execution failed (exit code {process.returncode}): {process.stderr}"
            )

        raw_output = self._parse_output(process.stdout)

        return {
            "tool": "semgrep",
            "duration": duration,
            "status": "success",
            "raw": raw_output
        }

    # ---------------------------------------------------------
    # Build CLI command
    # ---------------------------------------------------------

    def _build_command(self, project_path: str) -> str:

        rulesets = " ".join([f"--config {r}" for r in self.RULESETS])

        return (
            f'semgrep {rulesets} '
            f'--json '
            f'--quiet '
            f'--exclude="venv" '
            f'--exclude=".git" '
            f'"{project_path}"'
        )

    # ---------------------------------------------------------
    # Parse JSON output
    # ---------------------------------------------------------

    def _parse_output(self, stdout: str) -> Dict[str, Any]:

        if not stdout.strip():
            return {"results": [], "errors": []}

        try:
            return json.loads(stdout)
        except json.JSONDecodeError:
            logger.warning("Could not parse Semgrep JSON output")
            return {"results": [], "errors": []}