import subprocess
import json
import logging
import time
from pathlib import Path
from typing import Dict, Any, List

logger = logging.getLogger("bugaudit.pylint.scanner")
logger.setLevel(logging.INFO)


class PylintScannerError(Exception):
    """Raised when Pylint execution fails"""
    pass


class PylintScanner:
    """
    Wraps the Pylint CLI for Python code quality analysis.
    Checks style, errors, warnings, conventions, and refactoring hints.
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

        python_files = self._collect_python_files(project_dir)

        if not python_files:
            logger.warning("No Python files found in %s", project_path)
            return {
                "tool": "pylint",
                "duration": 0,
                "status": "success",
                "raw": {"messages": [], "statistics": {}}
            }

        logger.info("Starting Pylint scan on %s files", len(python_files))

        start_time = time.time()

        command = self._build_command(python_files, project_path)

        process = subprocess.run(
            command,
            capture_output=True,
            text=True,
            shell=True,
            timeout=self.timeout
        )

        duration = round(time.time() - start_time, 2)

        logger.info("Pylint scan finished in %s seconds", duration)

        # Pylint uses a bitmask exit code — 0 means no issues
        # 1=fatal, 2=error, 4=warning, 8=refactor, 16=convention, 32=usage error
        # We treat anything except 32 (usage error) as valid output
        if process.returncode == 32:
            raise PylintScannerError(
                f"Pylint usage error (exit code 32): {process.stderr}"
            )

        raw_output = self._parse_output(process.stdout)

        return {
            "tool": "pylint",
            "duration": duration,
            "status": "success",
            "raw": raw_output
        }

    # ---------------------------------------------------------
    # Collect Python files, excluding venv/.git
    # ---------------------------------------------------------

    def _collect_python_files(self, project_dir: Path) -> List[str]:

        excluded_dirs = {"venv", ".git", "__pycache__", ".tox", "node_modules", "dist", "build"}

        files = []

        for py_file in project_dir.rglob("*.py"):
            if not any(part in excluded_dirs for part in py_file.parts):
                files.append(str(py_file))

        return files

    # ---------------------------------------------------------
    # Build CLI command
    # ---------------------------------------------------------

    def _build_command(self, python_files: List[str], project_path: str) -> str:

        files_str = " ".join([f'"{f}"' for f in python_files])

        return (
            f'pylint {files_str} '
            f'--output-format=json '
            f'--disable=C0114,C0115,C0116 '  # skip missing docstring warnings
            f'--from-stdin=n '
            f'--score=no'
        )

    # ---------------------------------------------------------
    # Parse JSON output
    # ---------------------------------------------------------

    def _parse_output(self, stdout: str) -> Dict[str, Any]:

        if not stdout.strip():
            return {"messages": [], "statistics": {}}

        try:
            messages = json.loads(stdout)
            return {"messages": messages, "statistics": self._compute_statistics(messages)}
        except json.JSONDecodeError:
            logger.warning("Could not parse Pylint JSON output")
            return {"messages": [], "statistics": {}}

    # ---------------------------------------------------------
    # Compute message type breakdown
    # ---------------------------------------------------------

    def _compute_statistics(self, messages: list) -> Dict[str, int]:

        stats = {"error": 0, "warning": 0, "refactor": 0, "convention": 0, "fatal": 0}

        for msg in messages:
            msg_type = msg.get("type", "").lower()
            if msg_type in stats:
                stats[msg_type] += 1

        return stats