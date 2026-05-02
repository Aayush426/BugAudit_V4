from __future__ import annotations

import shutil
import uuid
import zipfile
from pathlib import Path, PurePosixPath

from fastapi import UploadFile

from app.config import settings

CHUNK_SIZE = 1024 * 1024


def _create_project_dir(prefix: str = "project") -> Path:
    root = Path(settings.PROJECT_STORAGE)
    root.mkdir(parents=True, exist_ok=True)
    project_path = root / f"{prefix}-{uuid.uuid4().hex}"
    project_path.mkdir(parents=True, exist_ok=True)
    return project_path


def _safe_zip_member_path(member_name: str) -> Path:
    candidate = str(member_name or "").replace("\\", "/").strip("/")
    pure = PurePosixPath(candidate)
    parts = [part for part in pure.parts if part not in {"", ".", ".."}]
    if not parts:
        raise ValueError("ZIP contains an invalid path entry")
    return Path(*parts)


def _stream_upload_to_path(upload_file: UploadFile, destination: Path) -> int:
    written = 0
    upload_file.file.seek(0)
    with destination.open("wb") as handle:
        while True:
            chunk = upload_file.file.read(CHUNK_SIZE)
            if not chunk:
                break
            written += len(chunk)
            handle.write(chunk)
    upload_file.file.seek(0)
    return written


def stage_uploaded_zip(upload_file: UploadFile) -> dict:
    project_path = _create_project_dir("zip")
    zip_path = project_path / "source.zip"
    uploaded_bytes = _stream_upload_to_path(upload_file, zip_path)
    return {
        "project_path": str(project_path),
        "archive_path": str(zip_path),
        "uploaded_bytes": uploaded_bytes,
    }


def extract_staged_zip(project_path: str | Path, archive_path: str | Path) -> dict:
    project_root = Path(project_path)
    zip_path = Path(archive_path)
    total_uncompressed = 0
    extracted_members = 0
    try:
        with zipfile.ZipFile(zip_path, "r") as zip_ref:
            for member in zip_ref.infolist():
                if member.is_dir():
                    continue

                safe_relative_path = _safe_zip_member_path(member.filename)
                if safe_relative_path.parts[0] == "__MACOSX" or safe_relative_path.name == ".DS_Store":
                    continue

                total_uncompressed += int(member.file_size or 0)
                destination = (project_root / safe_relative_path).resolve()
                destination.relative_to(project_root.resolve())
                destination.parent.mkdir(parents=True, exist_ok=True)

                with zip_ref.open(member, "r") as source, destination.open("wb") as target:
                    shutil.copyfileobj(source, target, CHUNK_SIZE)
                extracted_members += 1

            if extracted_members == 0:
                raise ValueError("ZIP file is empty")

        extracted_items = [
            item for item in project_root.iterdir()
            if item.name not in {"source.zip", ".DS_Store", "__MACOSX"}
        ]
        extracted_root = str(project_root)
        if len(extracted_items) == 1 and extracted_items[0].is_dir():
            extracted_root = str(extracted_items[0])
        return {
            "project_path": extracted_root,
            "staging_path": str(project_root),
            "archive_path": str(zip_path),
            "extracted_bytes": total_uncompressed,
            "extracted_files": extracted_members,
        }
    except zipfile.BadZipFile as exc:
        shutil.rmtree(project_root, ignore_errors=True)
        raise ValueError("Invalid ZIP file") from exc
    except Exception:
        shutil.rmtree(project_root, ignore_errors=True)
        raise
    finally:
        zip_path.unlink(missing_ok=True)


def extract_zip(upload_file: UploadFile, max_bytes: int | None = None) -> str:
    staged = stage_uploaded_zip(upload_file)
    extracted = extract_staged_zip(staged["project_path"], staged["archive_path"])
    return extracted["project_path"]
