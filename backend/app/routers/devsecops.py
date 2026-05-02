from __future__ import annotations

from datetime import datetime
from pathlib import Path, PurePosixPath
from typing import Any
import json
import shutil
import tempfile
import uuid

from bson import ObjectId
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile, status
from fastapi.responses import JSONResponse, PlainTextResponse
from pydantic import BaseModel, Field

from app.credit_utils import apply_bucket_spend, apply_credit_delta, get_bucket_balance
from app.config import settings
from app.database import get_db
from app.engines.CodePulse.schemas import ScanRequest as CodePulseRequest
from app.engines.CodePulse.service import compute_health_breakdown, run_scan_async
from app.engines.SBOM.schemas import SBOMRequest as SupplyLensRequest
from app.engines.SBOM.service import dependency_stats, export_sbom_json, run_generation_async
from app.ingestion.zip_handler import extract_zip
from app.plan_access import build_team_credit_error, require_tool_access
from app.security import get_current_user
from app.services.notifications import create_notification
from app.team_utils import compute_member_usage, get_active_plan_snapshot, get_team_for_user, get_user_teams, normalize_member_allocation
from app.utils.github_clone import cleanup_repo, clone_github_repo

router = APIRouter()

CODEPULSE_BUCKET = "codepulse"
SUPPLYLENS_BUCKET = "supplylens"


class CodePulseRunBody(BaseModel):
    project_path: str | None = None
    source_type: str = "path"
    repo_url: str | None = None
    source_label: str | None = None
    max_file_size_mb: float = 10.0
    include_extensions: list[str] | None = None
    exclude_dirs: list[str] | None = None
    top_risky_limit: int = 10
    use_cache: bool = True
    credit_source: str = "personal"
    team_id: str | None = None


class SupplyLensRunBody(BaseModel):
    project_path: str | None = None
    source_type: str = "path"
    repo_url: str | None = None
    source_label: str | None = None
    include_dev_dependencies: bool = False
    output_format: str = "json"
    detect_ecosystems: list[str] | None = None
    bom_version: int = 1
    include_license_info: bool = True
    use_cache: bool = True
    credit_source: str = "personal"
    team_id: str | None = None


def _new_run_id(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:10].upper()}"


def _normalize_result_status(raw_status: str | None) -> str:
    normalized = str(raw_status or "").strip().lower()
    if normalized == "success":
        return "completed"
    if normalized == "partial":
        return "partial"
    if normalized == "failed":
        return "failed"
    return normalized or "completed"


def _tool_display_name(project_path: str) -> str:
    value = str(project_path or "").strip()
    if not value:
        return "Project"
    return Path(value).name or value


def _derive_repo_name(repo_url: str) -> str:
    cleaned = str(repo_url or "").rstrip("/").split("/")[-1]
    if cleaned.lower().endswith(".git"):
        cleaned = cleaned[:-4]
    return cleaned or "Repository"


def _normalize_source_type(raw_value: str | None) -> str:
    value = str(raw_value or "").strip().lower()
    if value in {"github", "repo", "repository", "git"}:
        return "github"
    if value in {"zip", "archive", "upload"}:
        return "zip"
    return "path"


def _resolve_display_name(
    project_path: str | None = None,
    *,
    repo_url: str | None = None,
    source_label: str | None = None,
) -> str:
    explicit_label = str(source_label or "").strip()
    if explicit_label:
        return Path(explicit_label).name or explicit_label

    repo = str(repo_url or "").strip()
    if repo:
        return _derive_repo_name(repo)

    return _tool_display_name(project_path or "")


def _resolve_source_metadata(
    source_type: str,
    *,
    project_path: str | None = None,
    repo_url: str | None = None,
    source_label: str | None = None,
    original_file_name: str | None = None,
) -> dict[str, Any]:
    normalized_type = _normalize_source_type(source_type)
    return {
        "source_type": normalized_type,
        "source_label": str(source_label or "").strip() or repo_url or project_path or original_file_name or "",
        "repo_url": str(repo_url or "").strip() or None,
        "project_path": str(project_path or "").strip() or None,
        "original_file_name": str(original_file_name or "").strip() or None,
    }


def _coerce_project_path(project_path: str | None) -> str:
    value = str(project_path or "").strip()
    if not value:
        raise HTTPException(400, "Project path is required")
    return value


def _safe_relative_upload_path(raw_path: str | None, fallback_name: str, index: int) -> Path:
    candidate = str(raw_path or "").replace("\\", "/").strip("/")
    fallback = Path(str(fallback_name or f"file-{index}")).name or f"file-{index}"
    pure = PurePosixPath(candidate or fallback)
    parts = [part for part in pure.parts if part not in {"", ".", ".."}]
    if not parts:
        parts = [fallback]
    return Path(*parts)


def _coerce_bool(value: Any, default: bool = False) -> bool:
    if isinstance(value, bool):
        return value
    normalized = str(value or "").strip().lower()
    if normalized in {"1", "true", "yes", "on"}:
        return True
    if normalized in {"0", "false", "no", "off"}:
        return False
    return default


def _csv_list(value: Any) -> list[str] | None:
    items = [item.strip() for item in str(value or "").split(",") if item.strip()]
    return items or None


def _enforce_upload_size(request: Request) -> None:
    content_length = int(request.headers.get("content-length") or 0)
    max_bytes = int(settings.DEVSECOPS_UPLOAD_MAX_BYTES or 0)
    if max_bytes > 0 and content_length > max_bytes:
        raise HTTPException(
            status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            f"Upload exceeds the configured limit of {max_bytes} bytes",
        )


async def _parse_upload_form(request: Request) -> Any:
    _enforce_upload_size(request)
    return await request.form(
        max_files=settings.DEVSECOPS_MULTIPART_MAX_FILES,
        max_fields=settings.DEVSECOPS_MULTIPART_MAX_FIELDS,
    )


def _extract_form_uploads(form: Any, field_name: str) -> list[UploadFile]:
    uploads: list[UploadFile] = []
    for item in form.getlist(field_name):
        if hasattr(item, "filename") and hasattr(item, "file"):
            uploads.append(item)
    return uploads


def _materialize_uploaded_folder(files: list[UploadFile], paths: list[str] | None = None) -> tuple[str, str]:
    if not files:
        raise HTTPException(400, "Choose a local folder before submitting")

    base_dir = Path(tempfile.mkdtemp(prefix="bugaudit-devsecops-", dir=settings.PROJECT_STORAGE))
    path_values = list(paths or [])
    folder_label = ""
    total_bytes = 0
    max_bytes = int(settings.DEVSECOPS_UPLOAD_MAX_BYTES or 0)

    try:
        for index, upload in enumerate(files):
            relative_path = _safe_relative_upload_path(
                path_values[index] if index < len(path_values) else None,
                upload.filename or f"file-{index}",
                index,
            )
            if not folder_label and len(relative_path.parts) > 1:
                folder_label = relative_path.parts[0]
            elif not folder_label:
                folder_label = relative_path.stem or relative_path.name or "Local Folder"

            destination = base_dir / relative_path
            destination.resolve().relative_to(base_dir.resolve())
            destination.parent.mkdir(parents=True, exist_ok=True)
            with destination.open("wb") as handle:
                while True:
                    chunk = upload.file.read(1024 * 1024)
                    if not chunk:
                        break
                    total_bytes += len(chunk)
                    if max_bytes > 0 and total_bytes > max_bytes:
                        raise HTTPException(
                            status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                            f"Upload exceeds the configured temp-storage limit of {max_bytes} bytes",
                        )
                    handle.write(chunk)
            upload.file.seek(0)
    except Exception:
        shutil.rmtree(base_dir, ignore_errors=True)
        raise

    return str(base_dir), folder_label or "Local Folder"


def _project_source_from_body(body: CodePulseRunBody | SupplyLensRunBody) -> tuple[str, dict[str, Any], bool]:
    source_type = _normalize_source_type(body.source_type or ("github" if body.repo_url else "path"))
    if source_type == "github":
        repo_url = str(body.repo_url or "").strip()
        if not repo_url:
            raise HTTPException(400, "GitHub repository URL is required")
        project_path = clone_github_repo(repo_url)
        return (
            project_path,
            _resolve_source_metadata(source_type, project_path=project_path, repo_url=repo_url, source_label=body.source_label),
            True,
        )

    project_path = _coerce_project_path(body.project_path)
    return (
        project_path,
        _resolve_source_metadata(source_type, project_path=project_path, source_label=body.source_label),
        False,
    )


def _estimate_codepulse_cost(body: CodePulseRunBody) -> int:
    extension_bonus = min(len(body.include_extensions or []), 4) * 2
    exclude_bonus = min(len(body.exclude_dirs or []), 3)
    risky_bonus = min(max(int(body.top_risky_limit or 0), 0), 20)
    size_bonus = max(int(float(body.max_file_size_mb or 0) // 10), 0)
    return max(18 + extension_bonus + exclude_bonus + risky_bonus + size_bonus, 18)


def _estimate_supplylens_cost(body: SupplyLensRunBody) -> int:
    dev_bonus = 8 if body.include_dev_dependencies else 0
    ecosystem_bonus = min(len(body.detect_ecosystems or []), 4) * 3
    license_bonus = 4 if body.include_license_info else 0
    return max(16 + dev_bonus + ecosystem_bonus + license_bonus, 16)


async def _resolve_bucket_billing(
    db,
    current_user: dict,
    bucket: str,
    cost: int,
    *,
    credit_source: str = "personal",
    team_id: str | None = None,
) -> dict[str, Any]:
    user_id = str(current_user["_id"])
    source = "team" if str(credit_source or "").lower() == "team" else "personal"

    if source == "team":
        team = await get_team_for_user(db, current_user, team_id)
        if not team:
            raise HTTPException(404, "Team not found")

        admin_user_id = str(team.get("admin_user_id") or "")
        if admin_user_id != user_id:
            allocation = normalize_member_allocation((team.get("member_allocations") or {}).get(user_id))
            usage = await compute_member_usage(db, str(team["_id"]), user_id)
            remaining = max(allocation.get(bucket, 0) - usage.get(bucket, 0), 0)
            if remaining < cost:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        bucket,
                        team_id=str(team["_id"]),
                        team_name=team.get("name"),
                        team_role="member",
                        remaining=remaining,
                        required=cost,
                    ),
                )

            admin_user = await db.users.find_one({"_id": ObjectId(admin_user_id)})
            if not admin_user:
                raise HTTPException(404, "Team admin not found")
            if get_bucket_balance(admin_user, bucket) < cost:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        bucket,
                        team_id=str(team["_id"]),
                        team_name=team.get("name"),
                        team_role="member",
                        remaining=remaining,
                        required=cost,
                        reason="team_budget_required",
                    ),
                )
            return {"team": team, "charged_user": admin_user, "credit_source": "team"}

        if get_bucket_balance(current_user, bucket) < cost:
            raise HTTPException(
                403,
                build_team_credit_error(
                    bucket,
                    team_id=str(team["_id"]),
                    team_name=team.get("name"),
                    team_role="admin",
                    required=cost,
                    reason="team_budget_required",
                ),
            )
        return {"team": team, "charged_user": current_user, "credit_source": "team"}

    if get_bucket_balance(current_user, bucket) < cost:
        raise HTTPException(403, f"Not enough {bucket} credits (Required: {cost})")
    return {"team": None, "charged_user": current_user, "credit_source": "personal"}


async def _load_accessible_run(db, collection_name: str, run_id: str, current_user: dict) -> dict | None:
    user_id = str(current_user["_id"])
    collection = db[collection_name]
    run = await collection.find_one({"run_id": run_id, "user_id": user_id})
    if run:
        return run

    user_teams = await get_user_teams(db, current_user)
    team_ids = [str(team["_id"]) for team in user_teams]
    if team_ids:
        return await collection.find_one({"run_id": run_id, "team_id": {"$in": team_ids}})
    return None


async def _execute_codepulse_run(
    body: CodePulseRunBody,
    current_user,
    *,
    project_path: str | None = None,
    source_metadata: dict[str, Any] | None = None,
    cleanup_project: bool = False,
) -> dict[str, Any]:
    db = get_db()
    user = await db.users.find_one({"_id": current_user["_id"]})
    if not user:
        raise HTTPException(404, "User not found")

    plan_snapshot = await get_active_plan_snapshot(db, str(user["_id"]))
    if str(body.credit_source or "").lower() != "team":
        require_tool_access(plan_snapshot.get("active_plan"), CODEPULSE_BUCKET)

    cost = _estimate_codepulse_cost(body)
    billing = await _resolve_bucket_billing(
        db,
        user,
        CODEPULSE_BUCKET,
        cost,
        credit_source=body.credit_source,
        team_id=body.team_id,
    )
    charged_user = billing["charged_user"]
    team = billing["team"]
    credit_source = billing["credit_source"]
    await db.users.update_one({"_id": charged_user["_id"]}, apply_bucket_spend(charged_user, cost, CODEPULSE_BUCKET))
    charged_user = await db.users.find_one({"_id": charged_user["_id"]}) or charged_user

    resolved_project_path = project_path
    owned_project_path = cleanup_project
    resolved_source_metadata = source_metadata
    if not resolved_project_path:
        resolved_project_path, resolved_source_metadata, owned_project_path = _project_source_from_body(body)
    resolved_source_metadata = resolved_source_metadata or _resolve_source_metadata(
        body.source_type,
        project_path=resolved_project_path,
        repo_url=body.repo_url,
        source_label=body.source_label,
    )

    run_id = _new_run_id("CPULSE")
    display_name = _resolve_display_name(
        resolved_project_path,
        repo_url=resolved_source_metadata.get("repo_url"),
        source_label=resolved_source_metadata.get("source_label"),
    )
    request = CodePulseRequest(
        project_path=resolved_project_path,
        max_file_size_mb=body.max_file_size_mb,
        include_extensions=body.include_extensions,
        exclude_dirs=body.exclude_dirs,
        top_risky_limit=body.top_risky_limit,
    )

    stored_doc = {
        "run_id": run_id,
        "user_id": str(current_user["_id"]),
        "charged_user_id": str(charged_user["_id"]),
        "tool": "codepulse",
        "display_name": display_name,
        "project_path": resolved_project_path,
        "credit_bucket": CODEPULSE_BUCKET,
        "credit_source": credit_source,
        "credits_used": cost,
        "team_id": str(team["_id"]) if team else None,
        "status": "running",
        "created_at": datetime.utcnow().isoformat(),
        **resolved_source_metadata,
    }
    await db.codepulse_runs.insert_one(stored_doc)

    try:
        result = await run_scan_async(request, use_cache=body.use_cache, base_dir=None)
        normalized_status = _normalize_result_status(getattr(result, "status", None))
        health_breakdown = compute_health_breakdown(result)
        payload = result.model_dump() if hasattr(result, "model_dump") else result.dict()
        response = {
            "run_id": run_id,
            "tool": "codepulse",
            "display_name": display_name,
            "status": normalized_status,
            "engine_status": payload.get("status"),
            "credits_used": cost,
            "credit_bucket": CODEPULSE_BUCKET,
            "credit_source": credit_source,
            "project_path": resolved_project_path,
            "summary": payload.get("summary"),
            "health_breakdown": health_breakdown.model_dump() if hasattr(health_breakdown, "model_dump") else health_breakdown.dict(),
            "result": payload,
            "updated_at": datetime.utcnow().isoformat(),
            **resolved_source_metadata,
        }
        await db.codepulse_runs.update_one({"run_id": run_id}, {"$set": response})
        await create_notification(
            db,
            [
                str(current_user["_id"]),
                str(team.get("admin_user_id") or "") if team else "",
            ],
            "codepulse_completed",
            "CodePulse analysis ready",
            f"{display_name} finished using {cost} CodePulse credits from the {credit_source} wallet.",
            level="success" if normalized_status == "completed" else "warning",
            action={"type": "open_codepulse", "run_id": run_id},
            meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
        )
        return response
    except Exception as exc:
        await db.users.update_one({"_id": charged_user["_id"]}, apply_credit_delta(charged_user, cost, bucket=CODEPULSE_BUCKET))
        await db.codepulse_runs.update_one(
            {"run_id": run_id},
            {"$set": {"status": "failed", "error": str(exc), "updated_at": datetime.utcnow().isoformat()}},
        )
        raise HTTPException(500, f"CodePulse run failed: {exc}")
    finally:
        if owned_project_path and resolved_project_path:
            cleanup_repo(resolved_project_path)


async def _execute_supplylens_run(
    body: SupplyLensRunBody,
    current_user,
    *,
    project_path: str | None = None,
    source_metadata: dict[str, Any] | None = None,
    cleanup_project: bool = False,
) -> dict[str, Any]:
    db = get_db()
    user = await db.users.find_one({"_id": current_user["_id"]})
    if not user:
        raise HTTPException(404, "User not found")

    plan_snapshot = await get_active_plan_snapshot(db, str(user["_id"]))
    if str(body.credit_source or "").lower() != "team":
        require_tool_access(plan_snapshot.get("active_plan"), SUPPLYLENS_BUCKET)

    cost = _estimate_supplylens_cost(body)
    billing = await _resolve_bucket_billing(
        db,
        user,
        SUPPLYLENS_BUCKET,
        cost,
        credit_source=body.credit_source,
        team_id=body.team_id,
    )
    charged_user = billing["charged_user"]
    team = billing["team"]
    credit_source = billing["credit_source"]
    await db.users.update_one({"_id": charged_user["_id"]}, apply_bucket_spend(charged_user, cost, SUPPLYLENS_BUCKET))
    charged_user = await db.users.find_one({"_id": charged_user["_id"]}) or charged_user

    resolved_project_path = project_path
    owned_project_path = cleanup_project
    resolved_source_metadata = source_metadata
    if not resolved_project_path:
        resolved_project_path, resolved_source_metadata, owned_project_path = _project_source_from_body(body)
    resolved_source_metadata = resolved_source_metadata or _resolve_source_metadata(
        body.source_type,
        project_path=resolved_project_path,
        repo_url=body.repo_url,
        source_label=body.source_label,
    )

    run_id = _new_run_id("SBOM")
    display_name = _resolve_display_name(
        resolved_project_path,
        repo_url=resolved_source_metadata.get("repo_url"),
        source_label=resolved_source_metadata.get("source_label"),
    )
    request = SupplyLensRequest(
        project_path=resolved_project_path,
        include_dev_dependencies=body.include_dev_dependencies,
        output_format=body.output_format,
        detect_ecosystems=body.detect_ecosystems,
        bom_version=body.bom_version,
        include_license_info=body.include_license_info,
    )

    stored_doc = {
        "run_id": run_id,
        "user_id": str(current_user["_id"]),
        "charged_user_id": str(charged_user["_id"]),
        "tool": "supplylens",
        "display_name": display_name,
        "project_path": resolved_project_path,
        "credit_bucket": SUPPLYLENS_BUCKET,
        "credit_source": credit_source,
        "credits_used": cost,
        "team_id": str(team["_id"]) if team else None,
        "status": "running",
        "created_at": datetime.utcnow().isoformat(),
        **resolved_source_metadata,
    }
    await db.supplylens_runs.insert_one(stored_doc)

    try:
        result = await run_generation_async(request, use_cache=body.use_cache, base_dir=None)
        normalized_status = _normalize_result_status(getattr(result, "status", None))
        payload = result.model_dump() if hasattr(result, "model_dump") else result.dict()
        response = {
            "run_id": run_id,
            "tool": "supplylens",
            "display_name": display_name,
            "status": normalized_status,
            "engine_status": payload.get("status"),
            "credits_used": cost,
            "credit_bucket": SUPPLYLENS_BUCKET,
            "credit_source": credit_source,
            "project_path": resolved_project_path,
            "stats": dependency_stats(result),
            "result": payload,
            "updated_at": datetime.utcnow().isoformat(),
            **resolved_source_metadata,
        }
        await db.supplylens_runs.update_one({"run_id": run_id}, {"$set": response})
        await create_notification(
            db,
            [
                str(current_user["_id"]),
                str(team.get("admin_user_id") or "") if team else "",
            ],
            "supplylens_completed",
            "SupplyLens SBOM ready",
            f"{display_name} finished using {cost} SupplyLens credits from the {credit_source} wallet.",
            level="success" if normalized_status == "completed" else "warning",
            action={"type": "open_supplylens", "run_id": run_id},
            meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
        )
        return response
    except Exception as exc:
        await db.users.update_one({"_id": charged_user["_id"]}, apply_credit_delta(charged_user, cost, bucket=SUPPLYLENS_BUCKET))
        await db.supplylens_runs.update_one(
            {"run_id": run_id},
            {"$set": {"status": "failed", "error": str(exc), "updated_at": datetime.utcnow().isoformat()}},
        )
        raise HTTPException(500, f"SupplyLens run failed: {exc}")
    finally:
        if owned_project_path and resolved_project_path:
            cleanup_repo(resolved_project_path)


@router.post("/codepulse/run", status_code=status.HTTP_200_OK)
async def run_codepulse(body: CodePulseRunBody, current_user=Depends(get_current_user)) -> dict[str, Any]:
    return await _execute_codepulse_run(body, current_user)


@router.post("/codepulse/upload", status_code=status.HTTP_200_OK)
async def upload_codepulse(
    request: Request,
    file: UploadFile = File(...),
    source_label: str | None = Form(None),
    max_file_size_mb: float = Form(10.0),
    top_risky_limit: int = Form(10),
    include_extensions: str | None = Form(None),
    exclude_dirs: str | None = Form(None),
    use_cache: bool = Form(True),
    credit_source: str = Form("personal"),
    team_id: str | None = Form(None),
    current_user=Depends(get_current_user),
) -> dict[str, Any]:
    _enforce_upload_size(request)
    try:
        project_path = extract_zip(file, max_bytes=settings.DEVSECOPS_UPLOAD_MAX_BYTES)
    except ValueError as exc:
        detail = str(exc)
        status_code = status.HTTP_413_REQUEST_ENTITY_TOO_LARGE if "limit" in detail.lower() else status.HTTP_400_BAD_REQUEST
        raise HTTPException(status_code, detail) from exc
    body = CodePulseRunBody(
        project_path=project_path,
        source_type="zip",
        source_label=source_label or file.filename,
        max_file_size_mb=max_file_size_mb,
        top_risky_limit=top_risky_limit,
        include_extensions=[item.strip() for item in (include_extensions or "").split(",") if item.strip()] or None,
        exclude_dirs=[item.strip() for item in (exclude_dirs or "").split(",") if item.strip()] or None,
        use_cache=use_cache,
        credit_source=credit_source,
        team_id=team_id,
    )
    source_metadata = _resolve_source_metadata(
        "zip",
        project_path=project_path,
        source_label=source_label or file.filename,
        original_file_name=file.filename,
    )
    return await _execute_codepulse_run(
        body,
        current_user,
        project_path=project_path,
        source_metadata=source_metadata,
        cleanup_project=True,
    )


@router.post("/codepulse/folder", status_code=status.HTTP_200_OK)
async def upload_codepulse_folder(request: Request, current_user=Depends(get_current_user)) -> dict[str, Any]:
    form = await _parse_upload_form(request)
    files = _extract_form_uploads(form, "files")
    paths = [str(item) for item in form.getlist("paths") if str(item).strip()] or None
    source_label = str(form.get("source_label") or "").strip() or None
    max_file_size_mb = float(form.get("max_file_size_mb") or 10.0)
    top_risky_limit = int(form.get("top_risky_limit") or 10)
    include_extensions = _csv_list(form.get("include_extensions"))
    exclude_dirs = _csv_list(form.get("exclude_dirs"))
    use_cache = _coerce_bool(form.get("use_cache"), True)
    credit_source = str(form.get("credit_source") or "personal")
    team_id = str(form.get("team_id") or "").strip() or None
    project_path, inferred_label = _materialize_uploaded_folder(files, paths)
    body = CodePulseRunBody(
        project_path=project_path,
        source_type="path",
        source_label=source_label or inferred_label,
        max_file_size_mb=max_file_size_mb,
        top_risky_limit=top_risky_limit,
        include_extensions=include_extensions,
        exclude_dirs=exclude_dirs,
        use_cache=use_cache,
        credit_source=credit_source,
        team_id=team_id,
    )
    source_metadata = _resolve_source_metadata(
        "path",
        project_path=project_path,
        source_label=source_label or inferred_label,
        original_file_name=inferred_label,
    )
    return await _execute_codepulse_run(
        body,
        current_user,
        project_path=project_path,
        source_metadata=source_metadata,
        cleanup_project=True,
    )


@router.post("/supplylens/run", status_code=status.HTTP_200_OK)
async def run_supplylens(body: SupplyLensRunBody, current_user=Depends(get_current_user)) -> dict[str, Any]:
    return await _execute_supplylens_run(body, current_user)


@router.post("/supplylens/upload", status_code=status.HTTP_200_OK)
async def upload_supplylens(
    request: Request,
    file: UploadFile = File(...),
    source_label: str | None = Form(None),
    detect_ecosystems: str | None = Form(None),
    include_dev_dependencies: bool = Form(False),
    output_format: str = Form("json"),
    bom_version: int = Form(1),
    include_license_info: bool = Form(True),
    use_cache: bool = Form(True),
    credit_source: str = Form("personal"),
    team_id: str | None = Form(None),
    current_user=Depends(get_current_user),
) -> dict[str, Any]:
    _enforce_upload_size(request)
    try:
        project_path = extract_zip(file, max_bytes=settings.DEVSECOPS_UPLOAD_MAX_BYTES)
    except ValueError as exc:
        detail = str(exc)
        status_code = status.HTTP_413_REQUEST_ENTITY_TOO_LARGE if "limit" in detail.lower() else status.HTTP_400_BAD_REQUEST
        raise HTTPException(status_code, detail) from exc
    body = SupplyLensRunBody(
        project_path=project_path,
        source_type="zip",
        source_label=source_label or file.filename,
        detect_ecosystems=[item.strip() for item in (detect_ecosystems or "").split(",") if item.strip()] or None,
        include_dev_dependencies=include_dev_dependencies,
        output_format=output_format,
        bom_version=bom_version,
        include_license_info=include_license_info,
        use_cache=use_cache,
        credit_source=credit_source,
        team_id=team_id,
    )
    source_metadata = _resolve_source_metadata(
        "zip",
        project_path=project_path,
        source_label=source_label or file.filename,
        original_file_name=file.filename,
    )
    return await _execute_supplylens_run(
        body,
        current_user,
        project_path=project_path,
        source_metadata=source_metadata,
        cleanup_project=True,
    )


@router.post("/supplylens/folder", status_code=status.HTTP_200_OK)
async def upload_supplylens_folder(request: Request, current_user=Depends(get_current_user)) -> dict[str, Any]:
    form = await _parse_upload_form(request)
    files = _extract_form_uploads(form, "files")
    paths = [str(item) for item in form.getlist("paths") if str(item).strip()] or None
    source_label = str(form.get("source_label") or "").strip() or None
    detect_ecosystems = _csv_list(form.get("detect_ecosystems"))
    include_dev_dependencies = _coerce_bool(form.get("include_dev_dependencies"), False)
    output_format = str(form.get("output_format") or "json")
    bom_version = int(form.get("bom_version") or 1)
    include_license_info = _coerce_bool(form.get("include_license_info"), True)
    use_cache = _coerce_bool(form.get("use_cache"), True)
    credit_source = str(form.get("credit_source") or "personal")
    team_id = str(form.get("team_id") or "").strip() or None
    project_path, inferred_label = _materialize_uploaded_folder(files, paths)
    body = SupplyLensRunBody(
        project_path=project_path,
        source_type="path",
        source_label=source_label or inferred_label,
        detect_ecosystems=detect_ecosystems,
        include_dev_dependencies=include_dev_dependencies,
        output_format=output_format,
        bom_version=bom_version,
        include_license_info=include_license_info,
        use_cache=use_cache,
        credit_source=credit_source,
        team_id=team_id,
    )
    source_metadata = _resolve_source_metadata(
        "path",
        project_path=project_path,
        source_label=source_label or inferred_label,
        original_file_name=inferred_label,
    )
    return await _execute_supplylens_run(
        body,
        current_user,
        project_path=project_path,
        source_metadata=source_metadata,
        cleanup_project=True,
    )


@router.get("/codepulse/history")
async def codepulse_history(limit: int = Query(default=30, ge=1, le=100), current_user=Depends(get_current_user)) -> dict[str, Any]:
    db = get_db()
    user_id = str(current_user["_id"])
    user_teams = await get_user_teams(db, current_user)
    team_ids = [str(team["_id"]) for team in user_teams]
    query: dict[str, Any] = {"user_id": user_id}
    if team_ids:
        query = {"$or": [query, {"team_id": {"$in": team_ids}}]}

    cursor = db.codepulse_runs.find(query).sort("updated_at", -1).limit(limit)
    items = []
    async for item in cursor:
        item["_id"] = str(item["_id"])
        items.append(item)
    return {"runs": items}


@router.get("/supplylens/history")
async def supplylens_history(limit: int = Query(default=30, ge=1, le=100), current_user=Depends(get_current_user)) -> dict[str, Any]:
    db = get_db()
    user_id = str(current_user["_id"])
    user_teams = await get_user_teams(db, current_user)
    team_ids = [str(team["_id"]) for team in user_teams]
    query: dict[str, Any] = {"user_id": user_id}
    if team_ids:
        query = {"$or": [query, {"team_id": {"$in": team_ids}}]}

    cursor = db.supplylens_runs.find(query).sort("updated_at", -1).limit(limit)
    items = []
    async for item in cursor:
        item["_id"] = str(item["_id"])
        items.append(item)
    return {"runs": items}


@router.get("/codepulse/{run_id}")
async def codepulse_detail(run_id: str, current_user=Depends(get_current_user)) -> dict[str, Any]:
    db = get_db()
    run = await _load_accessible_run(db, "codepulse_runs", run_id, current_user)
    if not run:
        raise HTTPException(404, "CodePulse run not found")
    run["_id"] = str(run["_id"])
    return run


@router.get("/supplylens/{run_id}")
async def supplylens_detail(run_id: str, current_user=Depends(get_current_user)) -> dict[str, Any]:
    db = get_db()
    run = await _load_accessible_run(db, "supplylens_runs", run_id, current_user)
    if not run:
        raise HTTPException(404, "SupplyLens run not found")
    run["_id"] = str(run["_id"])
    return run


@router.get("/codepulse/export/{run_id}", response_class=PlainTextResponse)
async def export_codepulse(run_id: str, current_user=Depends(get_current_user)) -> PlainTextResponse:
    db = get_db()
    run = await _load_accessible_run(db, "codepulse_runs", run_id, current_user)
    if not run:
        raise HTTPException(404, "CodePulse run not found")
    payload = run.get("result") or run
    return PlainTextResponse(
        content=json.dumps(payload, default=str, indent=2),
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="{run_id}-codepulse.json"'},
    )


@router.get("/supplylens/export/{run_id}", response_class=PlainTextResponse)
async def export_supplylens(run_id: str, current_user=Depends(get_current_user)) -> PlainTextResponse:
    db = get_db()
    run = await _load_accessible_run(db, "supplylens_runs", run_id, current_user)
    if not run:
        raise HTTPException(404, "SupplyLens run not found")
    result = run.get("result") or {}
    sbom = result.get("sbom") or result
    return PlainTextResponse(
        content=json.dumps(sbom, default=str, indent=2),
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="{run_id}-sbom.json"'},
    )
