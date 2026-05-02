import asyncio
import uuid
import os
import shutil
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from fastapi.responses import FileResponse
from pydantic import BaseModel
from bson import ObjectId

from app.credit_utils import (
    apply_credit_delta,
    apply_bucket_spend,
    get_bucket_balance,
    get_total_scan_credits,
    normalize_credit_allocations,
)
from app.database import get_db
from app.security import get_current_user
from app.engines.sonarqube.report_builder import _report_path
from app.engines.security.service import _report_path as _security_report_path
from app.plan_access import build_team_credit_error, require_tool_access
from app.services.notifications import create_notification
from app.team_utils import (
    compute_member_usage,
    compute_team_usage_map,
    get_active_plan_snapshot,
    get_team_credit_pool,
    get_team_for_user,
    get_user_teams,
    normalize_member_allocation,
)

# ✅ Pipeline (CORE ENGINE)
from app.pipeline.scan_pipeline import run_pipeline_scan

# ✅ Utils
from app.utils.github_clone import clone_github_repo, cleanup_repo
from app.ingestion.zip_handler import extract_staged_zip, stage_uploaded_zip

router = APIRouter()

ACTIVE_SCAN_STATES = {
    "queued",
    "initializing",
    "cloning",
    "ingesting",
    "scanning",
    "analyzing",
    "generating_results",
    "running",
}

SCAN_PROGRESS = {
    "queued": 6,
    "initializing": 14,
    "cloning": 22,
    "ingesting": 30,
    "scanning": 58,
    "analyzing": 78,
    "generating_results": 92,
    "completed": 100,
}

SCAN_STAGE_LABELS = {
    "queued": "Queued for processing",
    "initializing": "Preparing scan workspace",
    "cloning": "Cloning repository contents",
    "ingesting": "Extracting uploaded archive",
    "scanning": "Running the core scan pipeline",
    "analyzing": "Normalizing findings and summaries",
    "generating_results": "Generating the final report",
    "completed": "Scan completed",
    "failed": "Scan needs attention",
}


# ─────────────────────────────────────────────
# Models
# ─────────────────────────────────────────────
class GithubScanRequest(BaseModel):
    repo_url: str
    engine: str = "codescan"
    credit_source: str = "personal"
    team_id: str | None = None


def new_run_id():
    return f"SCAN-{uuid.uuid4().hex[:10].upper()}"


def derive_repo_name(repo_url: str) -> str:
    cleaned = (repo_url or "").rstrip("/").split("/")[-1]
    if cleaned.lower().endswith(".git"):
        cleaned = cleaned[:-4]
    return cleaned or "Repository"


def get_codescan_credit_balance(user: dict) -> int:
    allocations = normalize_credit_allocations(user.get("credit_allocations"), get_total_scan_credits(user))
    return allocations.get("codescan", 0)


def normalize_scan_engine(engine: str | None) -> str:
    return "security" if str(engine or "").lower() == "security" else "codescan"


def get_scan_bucket(engine: str) -> str:
    return "security" if normalize_scan_engine(engine) == "security" else "codescan"


def get_scan_credit_balance(user: dict, engine: str) -> int:
    allocations = normalize_credit_allocations(user.get("credit_allocations"), get_total_scan_credits(user))
    return allocations.get(get_scan_bucket(engine), 0)


async def set_scan_state(
    db,
    run_id: str,
    status: str,
    *,
    detail: str | None = None,
    progress: int | None = None,
    extra: dict | None = None,
):
    normalized_status = str(status or "running").lower()
    update_fields = {
        "status": normalized_status,
        "progress_stage": normalized_status,
        "progress_label": SCAN_STAGE_LABELS.get(normalized_status, normalized_status.replace("_", " ").title()),
        "progress_percent": progress if progress is not None else SCAN_PROGRESS.get(normalized_status, 0),
        "updated_at": datetime.utcnow().isoformat(),
    }
    if detail is not None:
        update_fields["progress_detail"] = detail
    if extra:
        update_fields.update(extra)
    await db.scans.update_one({"run_id": run_id}, {"$set": update_fields})


def sanitize_scan_error(error: Exception) -> str:
    message = str(error or "").strip()
    lowered = message.lower()
    if "invalid zip" in lowered:
        return "We could not read that archive. Re-export it as a ZIP and try again."
    if "zip file is empty" in lowered:
        return "The uploaded archive did not contain project files. Try a ZIP that includes the repository contents."
    if "not enough" in lowered and "credits" in lowered:
        return message
    if "scan failed" in lowered:
        return "The scan could not be completed. The credits for this run were returned automatically."
    return message or "The scan could not be completed. The credits for this run were returned automatically."


def build_scan_document(
    *,
    run_id: str,
    current_user,
    charged_user,
    engine: str,
    scan_type: str,
    display_name: str,
    credit_bucket: str,
    credit_source: str,
    cost: int,
    team,
    source_fields: dict | None = None,
):
    now = datetime.utcnow().isoformat()
    document = {
        "run_id": run_id,
        "user_id": str(current_user["_id"]),
        "charged_user_id": str(charged_user["_id"]),
        "engine": engine,
        "type": scan_type,
        "display_name": display_name,
        "status": "queued",
        "credits_used": cost,
        "credit_bucket": credit_bucket,
        "credit_source": credit_source,
        "started_at": now,
        "updated_at": now,
        "progress_stage": "queued",
        "progress_label": SCAN_STAGE_LABELS["queued"],
        "progress_percent": SCAN_PROGRESS["queued"],
        "progress_detail": "Your scan is in line and will start automatically.",
        "team_id": str(team["_id"]) if team else None,
        "team_admin_user_id": str(team.get("admin_user_id")) if team else None,
        "shared_with_admin": bool(team and str(team.get("admin_user_id")) == str(current_user["_id"])),
        "approval_status": "approved" if team and str(team.get("admin_user_id")) == str(current_user["_id"]) else "not_requested",
    }
    if source_fields:
        document.update(source_fields)
    return document


async def resolve_scan_billing(
    db,
    current_user: dict,
    engine: str,
    cost: int,
    *,
    credit_source: str = "personal",
    team_id: str | None = None,
) -> dict:
    user_id = str(current_user["_id"])
    credit_bucket = get_scan_bucket(engine)
    normalized_source = "team" if str(credit_source or "").lower() == "team" else "personal"

    if normalized_source == "team":
        team = await get_team_for_user(db, current_user, team_id)
        if not team:
            raise HTTPException(404, "Team not found")

        team_id = str(team["_id"])
        admin_user_id = str(team.get("admin_user_id") or "")
        if admin_user_id != user_id:
            allocation = normalize_member_allocation((team.get("member_allocations") or {}).get(user_id))
            usage = await compute_member_usage(db, team_id, user_id)
            remaining = max(allocation.get(credit_bucket, 0) - usage.get(credit_bucket, 0), 0)
            if remaining < cost:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        engine,
                        team_id=team_id,
                        team_name=team.get("name"),
                        team_role="member",
                        remaining=remaining,
                        required=cost,
                    ),
                )

            admin_user = await db.users.find_one({"_id": ObjectId(admin_user_id)})
            if not admin_user:
                raise HTTPException(404, "Team admin not found")
            if get_bucket_balance(admin_user, credit_bucket) < cost:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        engine,
                        team_id=team_id,
                        team_name=team.get("name"),
                        team_role="member",
                        remaining=remaining,
                        required=cost,
                        reason="team_budget_required",
                    ),
                )

            admin_teams = await db.teams.find({"admin_user_id": admin_user_id}).to_list(length=200)
            team_pool = get_team_credit_pool(team, admin_user, admin_teams)
            if team_pool.get(credit_bucket, 0) < cost:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        engine,
                        team_id=team_id,
                        team_name=team.get("name"),
                        team_role="member",
                        remaining=remaining,
                        required=cost,
                    ),
                )

            return {
                "team": team,
                "credit_bucket": credit_bucket,
                "charged_user": admin_user,
                "credit_source": "team",
            }

        available_admin_credits = get_bucket_balance(current_user, credit_bucket)
        admin_teams = await db.teams.find({"admin_user_id": user_id}).to_list(length=200)
        team_pool = get_team_credit_pool(team, current_user, admin_teams)
        usage_map = await compute_team_usage_map(db, team_id, [user_id])
        admin_usage = usage_map.get(user_id, {})
        allocated_totals = 0
        for member_id, member_allocation in (team.get("member_allocations") or {}).items():
            if str(member_id) == user_id:
                continue
            allocated_totals += normalize_member_allocation(member_allocation).get(credit_bucket, 0)

        available_team_credits = max(team_pool.get(credit_bucket, 0) - allocated_totals - max(int(admin_usage.get(credit_bucket) or 0), 0), 0)
        if available_admin_credits < cost or available_team_credits < cost:
            raise HTTPException(
                403,
                build_team_credit_error(
                    engine,
                    team_id=team_id,
                    team_name=team.get("name"),
                    team_role="admin",
                    remaining=min(available_admin_credits, available_team_credits),
                    required=cost,
                    reason="team_budget_required",
                ),
            )

        return {
            "team": team,
            "credit_bucket": credit_bucket,
            "charged_user": current_user,
            "credit_source": "team",
        }

    available_scan_credits = get_scan_credit_balance(current_user, engine)
    if available_scan_credits < cost:
        raise HTTPException(403, f"Not enough {credit_bucket} credits (Required: {cost})")

    return {
        "team": None,
        "credit_bucket": credit_bucket,
        "charged_user": current_user,
        "credit_source": "personal",
    }


async def get_accessible_scan(db, run_id: str, current_user: dict):
    user_id = str(current_user["_id"])
    scan = await db.scans.find_one({"run_id": run_id, "user_id": user_id})
    if scan:
        return scan

    scan = await db.scans.find_one({"run_id": run_id, "issue_assignments": {"$elemMatch": {"developer_id": user_id}}})
    if scan:
        return scan

    user_teams = await get_user_teams(db, current_user)
    team_ids = [str(team["_id"]) for team in user_teams]
    if team_ids:
        scan = await db.scans.find_one({"run_id": run_id, "team_id": {"$in": team_ids}})
        if scan:
            return scan

    return None


# ─────────────────────────────────────────────
# CREDIT LOGIC
# ─────────────────────────────────────────────
def calculate_credits(scan_type: str, size_mb: float = 0, engine: str = "codescan"):
    normalized_engine = normalize_scan_engine(engine)
    base = 70 if normalized_engine == "security" else 50

    if scan_type == "github":
        return base + (180 if normalized_engine == "security" else 150)

    elif scan_type == "zip":
        per_mb = 24 if normalized_engine == "security" else 20
        return base + int(size_mb * per_mb)

    return base


# ─────────────────────────────────────────────
# GITHUB SCAN
# ─────────────────────────────────────────────
@router.post("/github")
async def scan_github(body: GithubScanRequest, current_user=Depends(get_current_user)):
    db = get_db()
    user = await db.users.find_one({"_id": current_user["_id"]})
    engine = normalize_scan_engine(body.engine)
    display_name = derive_repo_name(body.repo_url)

    if not user:
        raise HTTPException(404, "User not found")

    plan_snapshot = await get_active_plan_snapshot(db, str(user["_id"]))
    if str(body.credit_source or "").lower() != "team":
        require_tool_access(plan_snapshot.get("active_plan"), engine)

    cost = calculate_credits("github", engine=engine)
    billing = await resolve_scan_billing(
        db,
        user,
        engine,
        cost,
        credit_source=body.credit_source,
        team_id=body.team_id,
    )
    credit_bucket = billing["credit_bucket"]
    charged_user = billing["charged_user"]
    team = billing["team"]
    credit_source = billing["credit_source"]

    if str(charged_user["_id"]) == str(user["_id"]):
        await db.users.update_one(
            {"_id": current_user["_id"]},
            apply_credit_delta(user, -cost, bucket=credit_bucket)
        )
    else:
        await db.users.update_one(
            {"_id": charged_user["_id"]},
            apply_bucket_spend(charged_user, cost, credit_bucket)
        )
        charged_user = await db.users.find_one({"_id": charged_user["_id"]}) or charged_user

    run_id = new_run_id()

    await db.scans.insert_one(build_scan_document(
        run_id=run_id,
        current_user=current_user,
        charged_user=charged_user,
        engine=engine,
        scan_type="github",
        display_name=display_name,
        credit_bucket=credit_bucket,
        credit_source=credit_source,
        cost=cost,
        team=team,
        source_fields={
            "repo_url": body.repo_url,
            "source_label": body.repo_url,
        },
    ))

    async def process_github_scan():
        background_db = get_db()
        project_path = None
        try:
            await set_scan_state(background_db, run_id, "initializing", detail="Validating the repository source and reserving workspace.")
            project_path = await asyncio.to_thread(clone_github_repo, body.repo_url)
            await set_scan_state(background_db, run_id, "cloning", detail="Repository cloned. Preparing the full audit pipeline.")
            await set_scan_state(background_db, run_id, "scanning", detail="Running scanner passes across the repository.")
            result = await asyncio.to_thread(
                run_pipeline_scan,
                project_path,
                str(current_user["_id"]),
                run_id,
                engine,
            )
            await set_scan_state(background_db, run_id, "analyzing", detail="Normalizing findings and building the report summary.")
            result_status = (result.get("status") or "completed").lower()
            update_fields = {
                "result": result,
                "finished_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat(),
            }
            if result.get("error"):
                update_fields["error"] = sanitize_scan_error(Exception(result.get("error")))

            if result_status in {"failed", "error"}:
                await background_db.users.update_one(
                    {"_id": charged_user["_id"]},
                    apply_credit_delta(charged_user, cost, bucket=credit_bucket)
                )
                await set_scan_state(
                    background_db,
                    run_id,
                    "failed",
                    detail=update_fields.get("error") or "The scan could not be completed. Your credits were returned automatically.",
                    progress=100,
                    extra=update_fields,
                )
                recipients = [str(current_user["_id"])]
                if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
                    recipients.append(str(team.get("admin_user_id") or ""))
                await create_notification(
                    background_db,
                    recipients,
                    "scan_failed",
                    "Scan failed",
                    f"{display_name} could not be processed. Refunded {cost} {credit_bucket} credits.",
                    level="warning",
                    action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
                    meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
                )
                return

            await set_scan_state(
                background_db,
                run_id,
                "generating_results",
                detail="Final report is being attached to the run.",
                extra=update_fields,
            )
            await set_scan_state(background_db, run_id, "completed", detail="Scan completed successfully.")
            recipients = [str(current_user["_id"])]
            if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
                recipients.append(str(team.get("admin_user_id") or ""))
            await create_notification(
                background_db,
                recipients,
                "scan_completed",
                "Scan completed",
                f"{display_name} finished successfully using {cost} {credit_bucket} credits from the {credit_source} wallet.",
                level="success",
                action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
                meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
            )
        except Exception as error:
            await background_db.users.update_one(
                {"_id": charged_user["_id"]},
                apply_credit_delta(charged_user, cost, bucket=credit_bucket)
            )
            await set_scan_state(
                background_db,
                run_id,
                "failed",
                detail=sanitize_scan_error(error),
                progress=100,
                extra={
                    "error": sanitize_scan_error(error),
                    "finished_at": datetime.utcnow().isoformat(),
                },
            )
            await create_notification(
                background_db,
                [str(current_user["_id"])],
                "scan_failed",
                "Scan failed",
                f"{display_name} could not be completed. Refunded {cost} {credit_bucket} credits.",
                level="warning",
                action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
                meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
            )
        finally:
            if project_path:
                cleanup_repo(project_path)

    asyncio.create_task(process_github_scan())

    return {
        "run_id": run_id,
        "engine": engine,
        "display_name": display_name,
        "status": "queued",
        "credits_used": cost,
    }


# ─────────────────────────────────────────────
# ZIP SCAN
# ─────────────────────────────────────────────
@router.post("/zip")
async def scan_zip(
    file: UploadFile = File(...),
    engine: str = Form("codescan"),
    credit_source: str = Form("personal"),
    team_id: str | None = Form(None),
    current_user=Depends(get_current_user),
):
    db = get_db()
    normalized_engine = normalize_scan_engine(engine)

    user = await db.users.find_one({"_id": current_user["_id"]})

    if not user:
        raise HTTPException(404, "User not found")

    plan_snapshot = await get_active_plan_snapshot(db, str(user["_id"]))
    if str(credit_source or "").lower() != "team":
        require_tool_access(plan_snapshot.get("active_plan"), normalized_engine)

    staged_upload = await asyncio.to_thread(stage_uploaded_zip, file)
    size_mb = round((staged_upload["uploaded_bytes"] or 0) / (1024 * 1024), 2)
    cost = calculate_credits("zip", size_mb, engine=normalized_engine)
    try:
        billing = await resolve_scan_billing(
            db,
            user,
            normalized_engine,
            cost,
            credit_source=credit_source,
            team_id=team_id,
        )
    except HTTPException:
        shutil.rmtree(staged_upload["project_path"], ignore_errors=True)
        raise

    credit_bucket = billing["credit_bucket"]
    charged_user = billing["charged_user"]
    team = billing["team"]
    credit_source = billing["credit_source"]

    if str(charged_user["_id"]) == str(user["_id"]):
        await db.users.update_one(
            {"_id": current_user["_id"]},
            apply_credit_delta(user, -cost, bucket=credit_bucket)
        )
    else:
        await db.users.update_one(
            {"_id": charged_user["_id"]},
            apply_bucket_spend(charged_user, cost, credit_bucket)
        )
        charged_user = await db.users.find_one({"_id": charged_user["_id"]}) or charged_user

    run_id = new_run_id()

    await db.scans.insert_one(build_scan_document(
        run_id=run_id,
        current_user=current_user,
        charged_user=charged_user,
        engine=normalized_engine,
        scan_type="zip",
        display_name=file.filename,
        credit_bucket=credit_bucket,
        credit_source=credit_source,
        cost=cost,
        team=team,
        source_fields={
            "file_name": file.filename,
            "file_size_mb": size_mb,
            "uploaded_size_mb": size_mb,
        },
    ))

    async def process_zip_scan():
        background_db = get_db()
        staging_path = staged_upload["project_path"]
        try:
            await set_scan_state(background_db, run_id, "initializing", detail="Upload received. Preparing the archive for extraction.")
            extraction = await asyncio.to_thread(
                extract_staged_zip,
                staged_upload["project_path"],
                staged_upload["archive_path"],
            )
            extracted_size_mb = round((extraction.get("extracted_bytes") or 0) / (1024 * 1024), 2)
            await set_scan_state(
                background_db,
                run_id,
                "ingesting",
                detail="Archive extracted successfully. Starting the audit pipeline.",
                extra={
                    "file_size_mb": extracted_size_mb or size_mb,
                    "uploaded_size_mb": size_mb,
                    "extracted_files": extraction.get("extracted_files"),
                    "extracted_size_mb": extracted_size_mb,
                },
            )
            result = await asyncio.to_thread(
                run_pipeline_scan,
                extraction["project_path"],
                str(current_user["_id"]),
                run_id,
                normalized_engine,
            )
            await set_scan_state(background_db, run_id, "analyzing", detail="Normalizing findings and building the report summary.")
            result_status = (result.get("status") or "completed").lower()
            update_fields = {
                "result": result,
                "finished_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat(),
            }
            if result.get("error"):
                update_fields["error"] = sanitize_scan_error(Exception(result.get("error")))

            if result_status in {"failed", "error"}:
                await background_db.users.update_one(
                    {"_id": charged_user["_id"]},
                    apply_credit_delta(charged_user, cost, bucket=credit_bucket)
                )
                await set_scan_state(
                    background_db,
                    run_id,
                    "failed",
                    detail=update_fields.get("error") or "The scan could not be completed. Your credits were returned automatically.",
                    progress=100,
                    extra=update_fields,
                )
                recipients = [str(current_user["_id"])]
                if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
                    recipients.append(str(team.get("admin_user_id") or ""))
                await create_notification(
                    background_db,
                    recipients,
                    "scan_failed",
                    "Scan failed",
                    f"{file.filename} could not be processed. Refunded {cost} {credit_bucket} credits.",
                    level="warning",
                    action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
                    meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
                )
                return

            await set_scan_state(
                background_db,
                run_id,
                "generating_results",
                detail="Final report is being attached to the run.",
                extra=update_fields,
            )
            await set_scan_state(background_db, run_id, "completed", detail="Scan completed successfully.")
            recipients = [str(current_user["_id"])]
            if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
                recipients.append(str(team.get("admin_user_id") or ""))
            await create_notification(
                background_db,
                recipients,
                "scan_completed",
                "Scan completed",
                f"{file.filename} finished successfully using {cost} {credit_bucket} credits from the {credit_source} wallet.",
                level="success",
                action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
                meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
            )
        except Exception as error:
            await background_db.users.update_one(
                {"_id": charged_user["_id"]},
                apply_credit_delta(charged_user, cost, bucket=credit_bucket)
            )
            await set_scan_state(
                background_db,
                run_id,
                "failed",
                detail=sanitize_scan_error(error),
                progress=100,
                extra={
                    "error": sanitize_scan_error(error),
                    "finished_at": datetime.utcnow().isoformat(),
                },
            )
            await create_notification(
                background_db,
                [str(current_user["_id"])],
                "scan_failed",
                "Scan failed",
                f"{file.filename} could not be completed. Refunded {cost} {credit_bucket} credits.",
                level="warning",
                action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
                meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
            )
        finally:
            shutil.rmtree(staging_path, ignore_errors=True)

    asyncio.create_task(process_zip_scan())

    return {
        "run_id": run_id,
        "engine": normalized_engine,
        "display_name": file.filename,
        "status": "queued",
        "credits_used": cost,
    }


# ─────────────────────────────────────────────
# HISTORY
# ─────────────────────────────────────────────
@router.get("/history")
async def history(current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    user_teams = await get_user_teams(db, current_user)
    team_ids = [str(team["_id"]) for team in user_teams]
    query = {"user_id": user_id}
    if team_ids:
        query = {
            "$or": [
                {"user_id": user_id},
                {"team_id": {"$in": team_ids}},
                {"issue_assignments": {"$elemMatch": {"developer_id": user_id}}},
            ]
        }

    cursor = db.scans.find(query).sort("started_at", -1)

    scans = []
    seen_run_ids = set()
    async for s in cursor:
        run_id = str(s.get("run_id") or "")
        if run_id in seen_run_ids:
            continue
        seen_run_ids.add(run_id)
        s["_id"] = str(s["_id"])
        scans.append(s)

    return scans


# ─────────────────────────────────────────────
# DETAIL
# ─────────────────────────────────────────────
@router.get("/{run_id}")
async def detail(run_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    scan = await get_accessible_scan(db, run_id, current_user)

    if not scan:
        raise HTTPException(404, "Scan not found")

    scan["_id"] = str(scan["_id"])
    return scan


@router.get("/{run_id}/report")
async def get_report(run_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    scan = await get_accessible_scan(db, run_id, current_user)

    if not scan:
        raise HTTPException(404, "Scan not found")

    result = scan.get("result") or {}
    report = result.get("report") or {}
    report_path = report.get("html_report_path") or result.get("html_report_path")

    if not report_path:
        engine = str(scan.get("engine") or result.get("engine") or "").lower()
        if engine == "security":
            report_path = _security_report_path(str(scan.get("user_id")), run_id)
        else:
            report_path = _report_path(str(scan.get("user_id")), run_id)

    if not os.path.exists(report_path):
        raise HTTPException(404, "Report not found")

    return FileResponse(
        path=report_path,
        media_type="text/html",
        filename=f"{run_id}.html",
    )
