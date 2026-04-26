from pathlib import Path
from datetime import datetime

from app.config import settings

from .workspace import WorkspaceManager
from .builder import TestPlanBuilder
from .runner import JMeterRunner
from .parser import JMeterResultParser
from .report_generator import generate_pdf_report


class JMeterEngine:
    """
    High level orchestrator for the JMeter performance testing engine.

    Responsibilities:
        - create workspace
        - apply test profile presets
        - generate test plan
        - run JMeter CLI
        - parse results
        - generate PDF report
        - return metrics
    """

    def __init__(self):
        self.workspace_manager = WorkspaceManager()
        self.builder = TestPlanBuilder()
        self.jmeter_runner = JMeterRunner(jmeter_path=settings.JMETER_PATH)
        self.parser = JMeterResultParser()

    @property
    def jmeter_path(self) -> str:
        return str(self.jmeter_runner.jmeter_path)

    def is_available(self) -> bool:
        return Path(self.jmeter_path).exists()

    def run_performance_test(self, config, run_id: str | None = None):
        """
        Executes a full performance test lifecycle.
        """

        workspace = self.workspace_manager.create_workspace(run_id=run_id)
        run_id = workspace["run_id"]
        start_time = datetime.utcnow().isoformat()

        try:

            # convert all workspace paths to strings to avoid Windows Path issues
            workspace_str = {
                "run_id": workspace["run_id"],
                "root": str(workspace["root"]),
                "test_plan": str(workspace["test_plan"]),
                "results": str(workspace["results"]),
                "report_dir": str(workspace["report_dir"]),
                "log_file": str(workspace["log_file"])
            }

            # build test plan
            self.builder.build_test_plan(
                config=config,
                output_file=workspace_str["test_plan"]
            )

            # execute JMeter
            run_result = self.jmeter_runner.run_test(workspace_str)

            if run_result["status"] != "success":
                return {
                    "run_id": run_id,
                    "status": "failed",
                    "error": run_result
                }

            # parse metrics
            metrics = self.parser.parse(workspace_str["results"])

            # generate PDF report
            html_report_path = None
            try:
                config_dict = config.model_dump() if hasattr(config, "model_dump") else (config.dict() if hasattr(config, "dict") else dict(config))
                html_report_path = generate_pdf_report(
                    run_id=run_id,
                    config=config_dict,
                    metrics=metrics,
                    workspace=workspace_str
                )
                print(f"[INFO] HTML report generated: {html_report_path}")
            except Exception as report_error:
                print(f"[WARN] Performance report generation failed: {report_error}")

            end_time = datetime.utcnow().isoformat()

            return {
                "run_id": run_id,
                "status": "completed",
                "test_profile": config.test_profile or "custom",
                "started_at": start_time,
                "finished_at": end_time,
                "metrics": metrics,
                "report_path": workspace_str["report_dir"],
                "html_report": html_report_path,
                "jmeter_index": str(Path(workspace_str["report_dir"]) / "index.html"),
                "log_file": workspace_str["log_file"]
            }

        except Exception as e:

            import traceback
            print(f"[ERROR] Exception in run_performance_test:\n{traceback.format_exc()}")

            return {
                "run_id": run_id,
                "status": "error",
                "message": str(e)
            }

    def get_run_history(self):
        return self.workspace_manager.list_runs()

    def get_run_details(self, run_id):

        run = self.workspace_manager.get_run(run_id)

        if not run:
            return None

        results_file = str(run["results"])

        if not Path(results_file).exists():
            return {
                "run_id": run_id,
                "status": "running"
            }

        metrics = self.parser.parse(results_file)

        html_report_path = str(Path(run["report_dir"]) / "performance_report.html")
        jmeter_index = str(Path(run["report_dir"]) / "index.html")

        return {
            "run_id": run_id,
            "metrics": metrics,
            "report_dir": str(run["report_dir"]),
            "html_report": html_report_path if Path(html_report_path).exists() else None,
            "jmeter_index": jmeter_index if Path(jmeter_index).exists() else None,
            "log_file": str(run["log_file"])
        }
