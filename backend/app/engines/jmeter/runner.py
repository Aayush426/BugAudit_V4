import subprocess
import shutil
from pathlib import Path
from datetime import datetime


class JMeterRunner:
    """
    Responsible for executing JMeter tests in non-GUI mode.
    Handles local execution and distributed execution.
    """

    def __init__(self, jmeter_path: str):

        self.jmeter_path = Path(jmeter_path)

    def run_test(self, workspace: dict, timeout: int = 3600):
        """
        Runs a standard JMeter test.
        """

        test_plan = Path(workspace["test_plan"])
        results_file = Path(workspace["results"])
        report_dir = Path(workspace["report_dir"])
        log_file = Path(workspace["log_file"])

        if not test_plan.exists():
            raise FileNotFoundError(f"Test plan not found: {test_plan}")
        if not self.jmeter_path.exists():
            raise FileNotFoundError(f"JMeter not found at: {self.jmeter_path}")

        if report_dir.exists():
            shutil.rmtree(report_dir)

        report_dir.mkdir(parents=True, exist_ok=True)

        command = [
            str(self.jmeter_path),
            "-n",
            "-t", str(test_plan),
            "-l", str(results_file),
            "-e",
            "-o", str(report_dir),
            "-j", str(log_file)
        ]

        start_time = datetime.utcnow()

        try:

            process = subprocess.run(
                command,
                capture_output=True,
                text=True,
                timeout=timeout
            )

            end_time = datetime.utcnow()

            return {
                "status": "success" if process.returncode == 0 else "failed",
                "return_code": process.returncode,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "stdout": process.stdout,
                "stderr": process.stderr
            }

        except subprocess.TimeoutExpired as e:

            return {
                "status": "timeout",
                "error": str(e)
            }

        except Exception as e:

            return {
                "status": "error",
                "error": str(e)
            }

    def run_distributed(self, workspace: dict, workers: list, timeout: int = 3600):
        """
        Runs a distributed JMeter test using remote workers.
        """

        test_plan = Path(workspace["test_plan"])
        results_file = Path(workspace["results"])
        report_dir = Path(workspace["report_dir"])

        if not test_plan.exists():
            raise FileNotFoundError("Test plan not found")
        if not self.jmeter_path.exists():
            raise FileNotFoundError(f"JMeter not found at: {self.jmeter_path}")

        if report_dir.exists():
            shutil.rmtree(report_dir)

        report_dir.mkdir(parents=True, exist_ok=True)

        worker_string = ",".join(workers)

        command = [
            str(self.jmeter_path),
            "-n",
            "-t", str(test_plan),
            "-R", worker_string,
            "-l", str(results_file),
            "-e",
            "-o", str(report_dir)
        ]

        start_time = datetime.utcnow()

        try:

            process = subprocess.run(
                command,
                capture_output=True,
                text=True,
                timeout=timeout
            )

            end_time = datetime.utcnow()

            return {
                "status": "success" if process.returncode == 0 else "failed",
                "return_code": process.returncode,
                "workers": workers,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "stdout": process.stdout,
                "stderr": process.stderr
            }

        except subprocess.TimeoutExpired as e:

            return {
                "status": "timeout",
                "error": str(e)
            }

        except Exception as e:

            return {
                "status": "error",
                "error": str(e)
            }
