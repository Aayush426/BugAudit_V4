import subprocess
import logging
import time
import requests
import shlex
from pathlib import Path
from typing import Dict, Any

from app.config import settings  # ✅ central config

logger = logging.getLogger("bugaudit.sonar.scanner")
logger.setLevel(logging.INFO)


class SonarScannerError(Exception):
    pass


class SonarScanner:

    def __init__(self, timeout: int = 600):
        # ✅ Pull everything from settings
        self.sonar_url = settings.SONAR_URL
        self.sonar_token = settings.SONAR_TOKEN
        self.scanner_cmd = settings.SONAR_SCANNER_CMD
        self.timeout = timeout

    # ─────────────────────────────────────────────
    # MAIN SCAN FUNCTION
    # ─────────────────────────────────────────────
    def scan_project(self, project_path: str, project_key: str) -> Dict[str, Any]:

        project_dir = Path(project_path)

        if not project_dir.exists():
            raise FileNotFoundError(f"Project path does not exist: {project_path}")

        logger.info("Starting SonarQube scan")
        logger.info(f"Project path: {project_path}")
        logger.info(f"Project key: {project_key}")

        command = self._build_command(project_key, project_dir)

        start_time = time.time()

        process = subprocess.run(
            command,
            cwd=project_dir,
            capture_output=True,
            text=True,
            shell=False,
            timeout=self.timeout
        )

        duration = round(time.time() - start_time, 2)

        if process.returncode != 0:
            logger.error("SonarScanner failed")
            logger.error("SonarScanner stdout:\n%s", process.stdout[-4000:])
            logger.error("SonarScanner stderr:\n%s", process.stderr[-4000:])

            raise SonarScannerError(
                f"SonarScanner failed (exit code {process.returncode})"
            )

        logger.info(f"Scan completed in {duration}s")

        # Wait for SonarQube backend processing
        task_id = self._get_task_id(project_dir)
        self._wait_for_analysis(task_id)

        return {
            "project_key": project_key,
            "duration": duration,
            "status": "success",
            "stdout": process.stdout
        }

    # ─────────────────────────────────────────────
    # GET TASK ID FROM REPORT
    # ─────────────────────────────────────────────
    def _get_task_id(self, project_dir: Path) -> str:

        report_file = project_dir / ".scannerwork" / "report-task.txt"

        if not report_file.exists():
            raise SonarScannerError("report-task.txt not found")

        with open(report_file) as f:
            for line in f:
                if line.startswith("ceTaskId"):
                    return line.split("=")[1].strip()

        raise SonarScannerError("ceTaskId not found")

    # ─────────────────────────────────────────────
    # WAIT FOR SONAR COMPLETION
    # ─────────────────────────────────────────────
    def _wait_for_analysis(self, task_id: str):

        logger.info("Waiting for SonarQube analysis...")

        while True:
            try:
                response = requests.get(
                    f"{self.sonar_url}/api/ce/task",
                    params={"id": task_id},
                    auth=(self.sonar_token, "")
                )

                data = response.json()
                status = data["task"]["status"]

                if status == "SUCCESS":
                    logger.info("Sonar analysis completed")
                    return

                if status == "FAILED":
                    raise SonarScannerError("Sonar analysis failed")

                time.sleep(2)

            except Exception as e:
                raise SonarScannerError(f"Error checking Sonar status: {str(e)}")

    # ─────────────────────────────────────────────
    # BUILD COMMAND
    # ─────────────────────────────────────────────
    def _build_command(self, project_key: str, project_dir: Path) -> list[str]:

        scanner_parts = shlex.split(self.scanner_cmd, posix=False)
        exclusions = ",".join([
            "**/venv/**",
            "**/.git/**",
            "**/node_modules/**",
            "**/__pycache__/**",
            "**/.next/**",
            "**/dist/**",
            "**/build/**",
            "**/coverage/**",
            "**/.scannerwork/**",
            "**/*.zip",
            "**/__MACOSX/**",
        ])

        return [
            *scanner_parts,
            f"-Dsonar.projectKey={project_key}",
            "-Dsonar.sources=.",
            f"-Dsonar.projectBaseDir={project_dir}",
            f"-Dsonar.working.directory={project_dir / '.scannerwork'}",
            f"-Dsonar.exclusions={exclusions}",
            "-Dsonar.python.version=3.11",
            f"-Dsonar.host.url={self.sonar_url}",
            f"-Dsonar.token={self.sonar_token}",
            "-Dsonar.sourceEncoding=UTF-8",
        ]


# ─────────────────────────────────────────────
# HELPER FUNCTION (USED IN ROUTES)
# ─────────────────────────────────────────────
async def run_scan(project_path: str = None, repo_url: str = None):

    scanner = SonarScanner()

    project_key = f"bugaudit_{int(time.time())}"

    # ⚠️ You can expand this later for GitHub cloning
    if project_path:
        return scanner.scan_project(project_path, project_key)

    if repo_url:
        raise Exception("GitHub scan not implemented yet")

    raise Exception("No input provided")
