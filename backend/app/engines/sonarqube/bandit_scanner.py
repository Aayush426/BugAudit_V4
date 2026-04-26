import subprocess
import json
import logging
import time
from pathlib import Path
from typing import Dict, Any, List

logger = logging.getLogger("bugaudit.bandit.scanner")
logger.setLevel(logging.INFO)


class BanditScannerError(Exception):
    """Raised when Bandit execution fails"""
    pass


class BanditScanner:
    """
    Wraps the Bandit CLI tool for Python security analysis.
    Bandit finds common security issues in Python code.
    """

    def __init__(self, timeout: int = 300):
        self.timeout = timeout

    # ---------------------------------------------------------
    # Public scan method
    # ---------------------------------------------------------

    def scan_project(self, project_path: str) -> Dict[str, Any]:

        project_dir = Path(project_path)

        if not project_dir.exists():
            raise FileNotFoundError(f"Project path does not exist: {project_path}")

        logger.info("Starting Bandit security scan")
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

        logger.info("Bandit scan finished in %s seconds", duration)

        # Bandit exits with code 1 when issues are found — that's normal
        if process.returncode not in (0, 1):
            logger.error("Bandit failed with exit code %s", process.returncode)
            raise BanditScannerError(
                f"Bandit execution failed (exit code {process.returncode}): {process.stderr}"
            )

        raw_output = self._parse_output(process.stdout)

        return {
            "tool": "bandit",
            "duration": duration,
            "status": "success",
            "raw": raw_output
        }

    # ---------------------------------------------------------
    # Build CLI command
    # ---------------------------------------------------------

    def _build_command(self, project_path: str) -> str:
        return (
            f'bandit -r "{project_path}" '
            f'--format json '
            f'--exclude {project_path}/venv,{project_path}/.git '
            f'-ll'  # only medium and high severity
        )

    # ---------------------------------------------------------
    # Parse JSON output
    # ---------------------------------------------------------

    def _parse_output(self, stdout: str) -> Dict[str, Any]:

        if not stdout.strip():
            return {"results": [], "metrics": {}}

        try:
            return json.loads(stdout)
        except json.JSONDecodeError:
            logger.warning("Could not parse Bandit JSON output")
            return {"results": [], "metrics": {}}