import uuid
import shutil
from datetime import datetime, timedelta
from pathlib import Path

from app.config import settings


class WorkspaceManager:
    """
    Manages directories used for JMeter performance test runs.
    Each run gets its own workspace to avoid conflicts between users.
    """

    def __init__(self, base_dir: str | None = None):
        self.base_dir = Path(base_dir or settings.PERFORMANCE_STORAGE)

        self.base_dir.mkdir(parents=True, exist_ok=True)

    def create_workspace(self, run_id: str | None = None):
        """
        Creates a new workspace directory for a performance test run.
        """

        run_id = run_id or f"run_{uuid.uuid4().hex[:10]}"

        workspace_path = self.base_dir / run_id

        report_dir = workspace_path / "report"
        logs_dir = workspace_path / "logs"

        workspace_path.mkdir(parents=True, exist_ok=True)
        report_dir.mkdir(parents=True, exist_ok=True)
        logs_dir.mkdir(parents=True, exist_ok=True)

        workspace = {
            "run_id": run_id,
            "root": workspace_path,
            "test_plan": workspace_path / "test_plan.jmx",
            "results": workspace_path / "results.jtl",
            "report_dir": report_dir,
            "log_file": logs_dir / "jmeter.log"
        }

        return workspace

    def list_runs(self):
        """
        Returns all performance test runs stored on disk.
        """

        runs = []

        for folder in self.base_dir.iterdir():

            if folder.is_dir():

                runs.append({
                    "run_id": folder.name,
                    "path": str(folder),
                    "created_at": datetime.fromtimestamp(folder.stat().st_ctime)
                })

        return runs

    def get_run(self, run_id: str):
        """
        Returns workspace info for a specific run.
        """

        run_path = self.base_dir / run_id

        if not run_path.exists():
            return None

        return {
            "run_id": run_id,
            "root": run_path,
            "test_plan": run_path / "test_plan.jmx",
            "results": run_path / "results.jtl",
            "report_dir": run_path / "report",
            "log_file": run_path / "logs" / "jmeter.log"
        }

    def delete_run(self, run_id: str):
        """
        Deletes a performance test run.
        """

        run_path = self.base_dir / run_id

        if run_path.exists():
            shutil.rmtree(run_path)
            return True

        return False

    def cleanup_old_runs(self, days: int = 7):
        """
        Deletes runs older than the specified number of days.
        Useful for preventing disk overflow in SaaS deployments.
        """

        now = datetime.now()

        removed = []

        for folder in self.base_dir.iterdir():

            if not folder.is_dir():
                continue

            created = datetime.fromtimestamp(folder.stat().st_ctime)

            if now - created > timedelta(days=days):

                shutil.rmtree(folder)

                removed.append(folder.name)

        return removed
