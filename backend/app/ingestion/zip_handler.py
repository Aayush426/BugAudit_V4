import zipfile
import uuid
import os
from pathlib import Path
from fastapi import UploadFile

from app.config import settings  # ✅ FIXED IMPORT


def extract_zip(upload_file: UploadFile) -> str:
    """
    Extract uploaded ZIP file into a unique project directory
    """

    project_id = str(uuid.uuid4())

    project_path = Path(settings.PROJECT_STORAGE) / project_id
    project_path.mkdir(parents=True, exist_ok=True)

    zip_path = project_path / "source.zip"

    # Save file
    with open(zip_path, "wb") as f:
        f.write(upload_file.file.read())

    # Extract
    try:
        with zipfile.ZipFile(zip_path, "r") as zip_ref:
            zip_ref.extractall(project_path)
    except zipfile.BadZipFile:
        raise Exception("Invalid ZIP file")
    finally:
        if zip_path.exists():
            zip_path.unlink(missing_ok=True)

    extracted_items = [
        item for item in project_path.iterdir()
        if item.name not in {".DS_Store", "__MACOSX"}
    ]

    if not extracted_items:
        raise Exception("ZIP file is empty")

    # Many uploaded archives wrap the actual project in one top-level folder.
    if len(extracted_items) == 1 and extracted_items[0].is_dir():
        return str(extracted_items[0])

    return str(project_path)
