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
from app.services.notifications import create_notification
from app.team_utils import compute_member_usage, get_team_for_user, get_user_teams, normalize_member_allocation

# ✅ Pipeline (CORE ENGINE)
from app.pipeline.scan_pipeline import run_pipeline_scan

# ✅ Utils
from app.utils.github_clone import clone_github_repo, cleanup_repo
from app.ingestion.zip_handler import extract_zip

router = APIRouter()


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
                raise HTTPException(403, f"Not enough team {credit_bucket} credits allocated (Remaining: {remaining}, Required: {cost})")

            admin_user = await db.users.find_one({"_id": ObjectId(admin_user_id)})
            if not admin_user:
                raise HTTPException(404, "Team admin not found")
            if get_bucket_balance(admin_user, credit_bucket) < cost:
                raise HTTPException(403, f"Not enough team {credit_bucket} credits in the admin wallet")

            return {
                "team": team,
                "credit_bucket": credit_bucket,
                "charged_user": admin_user,
                "credit_source": "team",
            }

        available_admin_credits = get_bucket_balance(current_user, credit_bucket)
        if available_admin_credits < cost:
            raise HTTPException(403, f"Not enough team {credit_bucket} credits in the admin wallet")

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

    await db.scans.insert_one({
        "run_id": run_id,
        "user_id": str(current_user["_id"]),
        "charged_user_id": str(charged_user["_id"]),
        "engine": engine,
        "type": "github",
        "repo_url": body.repo_url,
        "display_name": display_name,
        "source_label": body.repo_url,
        "status": "running",
        "credits_used": cost,
        "credit_bucket": credit_bucket,
        "credit_source": credit_source,
        "started_at": datetime.utcnow().isoformat(),
        "team_id": str(team["_id"]) if team else None,
        "team_admin_user_id": str(team.get("admin_user_id")) if team else None,
        "shared_with_admin": bool(team and str(team.get("admin_user_id")) == str(current_user["_id"])),
        "approval_status": "approved" if team and str(team.get("admin_user_id")) == str(current_user["_id"]) else "not_requested",
    })

    project_path = clone_github_repo(body.repo_url)

    try:
        result = run_pipeline_scan(
            project_path,
            user_id=str(current_user["_id"]),
            run_id=run_id,
            engine=engine,
        )
        result_status = (result.get("status") or "completed").lower()
        update_fields = {
            "status": result_status,
            "result": result,
            "finished_at": datetime.utcnow().isoformat()
        }
        if result.get("error"):
            update_fields["error"] = result.get("error")

        await db.scans.update_one(
            {"run_id": run_id},
            {"$set": update_fields}
        )

        if result_status in {"failed", "error"}:
            await db.users.update_one(
                {"_id": charged_user["_id"]},
                apply_credit_delta(charged_user, cost, bucket=credit_bucket)
            )
            recipients = [str(current_user["_id"])]
            if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
                recipients.append(str(team.get("admin_user_id") or ""))
            await create_notification(
                db,
                recipients,
                "scan_failed",
                "Scan failed",
                f"{display_name} could not be processed. Refunded {cost} {credit_bucket} credits.",
                level="warning",
                action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
                meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
            )
            return {
                "run_id": run_id,
                "engine": engine,
                "display_name": display_name,
                "status": result_status,
                "credits_used": cost,
                "error": result.get("error") or "Scan failed",
            }

        recipients = [str(current_user["_id"])]
        if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
            recipients.append(str(team.get("admin_user_id") or ""))
        await create_notification(
            db,
            recipients,
            "scan_completed",
            "Scan completed",
            f"{display_name} finished successfully using {cost} {credit_bucket} credits from the {credit_source} wallet.",
            level="success",
            action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
            meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
        )
        return {
            "run_id": run_id,
            "engine": engine,
            "display_name": display_name,
            "status": result_status,
            "credits_used": cost
        }

    except Exception as e:
        # Refund
        await db.users.update_one(
            {"_id": charged_user["_id"]},
            apply_credit_delta(charged_user, cost, bucket=credit_bucket)
        )

        await db.scans.update_one(
            {"run_id": run_id},
            {"$set": {
                "status": "failed",
                "error": str(e),
                "finished_at": datetime.utcnow().isoformat()
            }}
        )

        await create_notification(
            db,
            [str(current_user["_id"])],
            "scan_failed",
            "Scan failed",
            f"{display_name} could not be completed. Refunded {cost} {credit_bucket} credits.",
            level="warning",
            action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
            meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
        )

        raise HTTPException(500, "Scan failed")

    finally:
        cleanup_repo(project_path)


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

    project_path = extract_zip(file)

    # Calculate size
    total_size = 0
    for root, _, files in os.walk(project_path):
        for f in files:
            total_size += os.path.getsize(os.path.join(root, f))

    size_mb = total_size / (1024 * 1024)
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
        shutil.rmtree(project_path)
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

    await db.scans.insert_one({
        "run_id": run_id,
        "user_id": str(current_user["_id"]),
        "charged_user_id": str(charged_user["_id"]),
        "engine": normalized_engine,
        "type": "zip",
        "file_name": file.filename,
        "display_name": file.filename,
        "status": "running",
        "credits_used": cost,
        "credit_bucket": credit_bucket,
        "credit_source": credit_source,
        "file_size_mb": round(size_mb, 2),
        "started_at": datetime.utcnow().isoformat(),
        "team_id": str(team["_id"]) if team else None,
        "team_admin_user_id": str(team.get("admin_user_id")) if team else None,
        "shared_with_admin": bool(team and str(team.get("admin_user_id")) == str(current_user["_id"])),
        "approval_status": "approved" if team and str(team.get("admin_user_id")) == str(current_user["_id"]) else "not_requested",
    })

    try:
        result = run_pipeline_scan(
            project_path,
            user_id=str(current_user["_id"]),
            run_id=run_id,
            engine=normalized_engine,
        )
        result_status = (result.get("status") or "completed").lower()
        update_fields = {
            "status": result_status,
            "result": result,
            "finished_at": datetime.utcnow().isoformat()
        }
        if result.get("error"):
            update_fields["error"] = result.get("error")

        await db.scans.update_one(
            {"run_id": run_id},
            {"$set": update_fields}
        )

        if result_status in {"failed", "error"}:
            await db.users.update_one(
                {"_id": charged_user["_id"]},
                apply_credit_delta(charged_user, cost, bucket=credit_bucket)
            )
            recipients = [str(current_user["_id"])]
            if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
                recipients.append(str(team.get("admin_user_id") or ""))
            await create_notification(
                db,
                recipients,
                "scan_failed",
                "Scan failed",
                f"{file.filename} could not be processed. Refunded {cost} {credit_bucket} credits.",
                level="warning",
                action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
                meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
            )
            return {
                "run_id": run_id,
                "engine": normalized_engine,
                "display_name": file.filename,
                "status": result_status,
                "credits_used": cost,
                "error": result.get("error") or "Scan failed",
            }

        recipients = [str(current_user["_id"])]
        if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
            recipients.append(str(team.get("admin_user_id") or ""))
        await create_notification(
            db,
            recipients,
            "scan_completed",
            "Scan completed",
            f"{file.filename} finished successfully using {cost} {credit_bucket} credits from the {credit_source} wallet.",
            level="success",
            action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
            meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
        )
        return {
            "run_id": run_id,
            "engine": normalized_engine,
            "display_name": file.filename,
            "status": result_status,
            "credits_used": cost
        }

    except Exception as e:
        await db.users.update_one(
            {"_id": charged_user["_id"]},
            apply_credit_delta(charged_user, cost, bucket=credit_bucket)
        )

        await db.scans.update_one(
            {"run_id": run_id},
            {"$set": {
                "status": "failed",
                "error": str(e),
                "finished_at": datetime.utcnow().isoformat()
            }}
        )

        await create_notification(
            db,
            [str(current_user["_id"])],
            "scan_failed",
            "Scan failed",
            f"{file.filename} could not be completed. Refunded {cost} {credit_bucket} credits.",
            level="warning",
            action={"type": "open_scan", "run_id": run_id, "team_id": str(team['_id']) if team else None},
            meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
        )

        raise HTTPException(500, "Scan failed")

    finally:
        shutil.rmtree(project_path)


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
        query = {"$or": [{"user_id": user_id}, {"team_id": {"$in": team_ids}}]}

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
