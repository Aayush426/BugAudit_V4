import subprocess
import uuid
import shutil
from pathlib import Path

from app.config import settings  # ✅ FIXED


def clone_github_repo(repo_url: str) -> str:
    """
    Clone GitHub repo into storage/projects/github/
    """

    repo_id = f"repo_{uuid.uuid4().hex}"

    clone_root = Path(settings.PROJECT_STORAGE) / "github"
    clone_root.mkdir(parents=True, exist_ok=True)

    project_path = clone_root / repo_id

    try:
        subprocess.run(
            ["git", "clone", repo_url, str(project_path)],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
    except subprocess.CalledProcessError as e:
        raise Exception(f"Git clone failed: {e.stderr.decode()}")

    return str(project_path)


def cleanup_repo(project_path: str):
    """
    Delete cloned repo safely
    """
    shutil.rmtree(project_path, ignore_errors=True)