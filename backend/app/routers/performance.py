import math
from datetime import datetime
from pathlib import Path

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse, HTMLResponse

from app.config import settings
from app.credit_utils import apply_bucket_spend, get_bucket_balance
from app.database import get_db
from app.engines.jmeter.engine import JMeterEngine
from app.engines.jmeter.models import PerformanceTestConfig
from app.plan_access import build_team_credit_error, require_tool_access
from app.security import get_current_user
from app.services.notifications import create_notification
from app.team_utils import compute_member_usage, get_active_plan_snapshot, get_team_for_user, get_user_teams, normalize_member_allocation

router = APIRouter()
engine = JMeterEngine()


PROFILE_BASE_COST = {
    "smoke": 6,
    "load": 18,
    "stress": 52,
    "soak": 68,
    "spike": 74,
}


def _html_response(content: str, request: Request, filename: str | None = None) -> HTMLResponse:
    origin = request.headers.get("origin")
    headers = {
        "Access-Control-Allow-Credentials": "true",
        "Vary": "Origin",
    }
    if origin in {"http://localhost:5173", "http://127.0.0.1:5173"}:
        headers["Access-Control-Allow-Origin"] = origin
    if filename:
        headers["Content-Disposition"] = f'inline; filename="{filename}"'
    return HTMLResponse(content=content, headers=headers)


def new_run_id():
    return f"PERF-{datetime.utcnow().strftime('%y%m%d%H%M%S%f')[-12:]}"


def estimate_performance_cost(body: PerformanceTestConfig) -> dict:
    threads = max(int(body.threads or 0), 1)
    duration = max(int(body.duration or 0), 1)
    endpoints = max(len(body.endpoints or []), 1)
    think_time_ms = max(int(body.think_time_ms or 0), 0)
    base = PROFILE_BASE_COST.get((body.test_profile or "custom").lower(), 12)
    load_units = math.ceil((threads * duration) / 900)
    endpoint_units = max(endpoints - 1, 0) * 4
    think_time_units = math.ceil(think_time_ms / 1000) if think_time_ms else 0
    auth_units = 4 if body.auth else 0
    assertion_units = 3 if body.assertions else 0
    payload_units = 2 if body.body else 0
    spike_units = 8 if body.test_profile == "spike" and body.spike_config else 0
    total = min(
        max(base + load_units + endpoint_units + think_time_units + auth_units + assertion_units + payload_units + spike_units, 5),
        320,
    )
    return {
        "credits_required": total,
        "base_profile_cost": base,
        "load_units": load_units,
        "endpoint_units": endpoint_units,
        "think_time_units": think_time_units,
        "auth_units": auth_units,
        "assertion_units": assertion_units,
        "payload_units": payload_units,
        "spike_units": spike_units,
    }


def serialize_run(doc: dict) -> dict:
    payload = dict(doc)
    if "_id" in payload:
        payload["_id"] = str(payload["_id"])
    run_id = payload.get("run_id")
    artifacts = payload.get("artifacts") or {}
    html_report = artifacts.get("html_report")
    raw_jmeter_index = artifacts.get("raw_jmeter_index")
    payload["report"] = {
        "available": bool(html_report),
        "html_report_url": f"/performance/report/html/{run_id}" if run_id and html_report else None,
        "download_url": f"/performance/report/html/{run_id}" if run_id and html_report else None,
        "raw_jmeter_url": f"/performance/report/raw/{run_id}" if run_id and raw_jmeter_index else None,
    }
    return payload


async def resolve_performance_billing(db, current_user: dict, credits_required: int, *, credit_source: str = "personal", team_id: str | None = None) -> dict:
    user_id = str(current_user["_id"])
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
            remaining = max(allocation.get("performance", 0) - usage.get("performance", 0), 0)
            if remaining < credits_required:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        "performance",
                        team_id=team_id,
                        team_name=team.get("name"),
                        team_role="member",
                        remaining=remaining,
                        required=credits_required,
                    ),
                )

            admin_user = await db.users.find_one({"_id": ObjectId(admin_user_id)})
            if not admin_user:
                raise HTTPException(404, "Team admin not found")
            available = get_bucket_balance(admin_user, "performance")
            if available < credits_required:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        "performance",
                        team_id=team_id,
                        team_name=team.get("name"),
                        team_role="member",
                        remaining=remaining,
                        required=credits_required,
                        reason="team_budget_required",
                    ),
                )

            return {"team": team, "charged_user": admin_user, "credit_source": "team"}

        return {"team": team, "charged_user": current_user, "credit_source": "team"}

    available = get_bucket_balance(current_user, "performance")
    if available < credits_required:
        raise HTTPException(
            403,
            f"Not enough performance credits (Required: {credits_required}, Available: {available})",
        )

    return {"team": None, "charged_user": current_user, "credit_source": "personal"}


@router.get("/meta")
async def performance_meta(current_user=Depends(get_current_user)):
    cost_previews = {}
    for profile in ("smoke", "load", "stress", "soak", "spike"):
        preview = PerformanceTestConfig(
            test_profile=profile,
            target_url="https://example.com",
        )
        cost_previews[profile] = estimate_performance_cost(preview)["credits_required"]

    return {
        "reachable": engine.is_available(),
        "jmeter_path": settings.JMETER_PATH,
        "performance_credits": get_bucket_balance(current_user, "performance"),
        "cost_previews": cost_previews,
        "report_features": [
            "health score",
            "latency percentiles",
            "throughput trend",
            "response code ledger",
            "top failure messages",
            "endpoint distribution",
        ],
    }


@router.post("/run")
async def run_performance(body: PerformanceTestConfig, current_user=Depends(get_current_user)):
    if not engine.is_available():
        raise HTTPException(503, f"JMeter not available at configured path: {settings.JMETER_PATH}")

    db = get_db()
    plan_snapshot = await get_active_plan_snapshot(db, str(current_user["_id"]))
    if str(body.credit_source or "").lower() != "team":
        require_tool_access(plan_snapshot.get("active_plan"), "performance")
    run_id = new_run_id()
    cost = estimate_performance_cost(body)
    billing = await resolve_performance_billing(
        db,
        current_user,
        cost["credits_required"],
        credit_source=body.credit_source,
        team_id=body.team_id,
    )
    charged_user = billing["charged_user"]
    team = billing["team"]
    credit_source = billing["credit_source"]

    config_snapshot = body.model_dump() if hasattr(body, "model_dump") else body.dict()
    doc = {
        "run_id": run_id,
        "user_id": str(current_user["_id"]),
        "charged_user_id": str(charged_user["_id"]),
        "test_profile": body.test_profile or "custom",
        "target_url": body.target_url,
        "method": body.method,
        "threads": body.threads,
        "ramp_up": body.ramp_up,
        "duration": body.duration,
        "think_time_ms": body.think_time_ms,
        "expected_status": body.expected_status,
        "status": "running",
        "started_at": datetime.utcnow().isoformat(),
        "finished_at": None,
        "metrics": {},
        "config": config_snapshot,
        "cost_breakdown": cost,
        "credits_used": cost["credits_required"],
        "credit_bucket": "performance",
        "credit_source": credit_source,
        "artifacts": {},
        "team_id": str(team["_id"]) if team else None,
        "team_admin_user_id": str(team.get("admin_user_id")) if team else None,
    }
    await db.performance_runs.insert_one(doc)

    try:
        await db.users.update_one(
            {"_id": charged_user["_id"]},
            apply_bucket_spend(charged_user, cost["credits_required"], "performance")
        )
    except ValueError:
        await db.performance_runs.update_one(
            {"run_id": run_id},
            {"$set": {"status": "failed", "finished_at": datetime.utcnow().isoformat(), "error": "Performance credits unavailable"}}
        )
        raise HTTPException(403, "Not enough performance credits")

    result = engine.run_performance_test(body, run_id=run_id)
    artifacts = {
        "html_report": result.get("html_report"),
        "raw_jmeter_index": result.get("jmeter_index"),
        "log_file": result.get("log_file"),
        "report_dir": result.get("report_path"),
    }
    update_doc = {
        "status": result.get("status", "error"),
        "finished_at": result.get("finished_at", datetime.utcnow().isoformat()),
        "metrics": result.get("metrics", {}),
        "artifacts": artifacts,
        "error": result.get("error") or result.get("message"),
    }
    await db.performance_runs.update_one({"run_id": run_id}, {"$set": update_doc})

    recipients = [str(current_user["_id"])]
    if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
        recipients.append(str(team.get("admin_user_id") or ""))
    await create_notification(
        db,
        recipients,
        "performance_completed" if update_doc["status"] == "completed" else "performance_finished",
        "Performance run finished" if update_doc["status"] == "completed" else "Performance run needs review",
        f"{body.target_url} finished using {cost['credits_required']} performance credits from the {credit_source} wallet.",
        level="success" if update_doc["status"] == "completed" else "warning",
        action={"type": "open_performance", "run_id": run_id, "team_id": str(team['_id']) if team else None},
        meta={"run_id": run_id, "team_id": str(team["_id"]) if team else None},
    )

    response = {
        "run_id": run_id,
        "status": update_doc["status"],
        "message": "Performance test completed" if update_doc["status"] == "completed" else "Performance test finished with issues",
        "credits_used": cost["credits_required"],
        "cost_breakdown": cost,
        "metrics": result.get("metrics", {}),
        "artifacts": {
            **artifacts,
            "html_report_url": f"/performance/report/html/{run_id}",
            "pdf_report_url": f"/performance/report/pdf/{run_id}",
        },
    }
    return response


@router.get("/history")
async def perf_history(current_user=Depends(get_current_user)):
    db = get_db()
    cursor = db.performance_runs.find({"user_id": str(current_user["_id"])}).sort("started_at", -1).limit(50)
    runs = []
    async for r in cursor:
        runs.append(serialize_run(r))
    return runs


@router.get("/{run_id}")
async def perf_detail(run_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    r = await db.performance_runs.find_one({"run_id": run_id, "user_id": str(current_user["_id"])})
    if not r:
        user_teams = await get_user_teams(db, current_user)
        team_ids = [str(team["_id"]) for team in user_teams]
        if team_ids:
            r = await db.performance_runs.find_one({"run_id": run_id, "team_id": {"$in": team_ids}})
    if not r:
        raise HTTPException(404, "Run not found")
    payload = serialize_run(r)
    payload["html_report_url"] = payload["report"]["html_report_url"]
    payload["pdf_report_url"] = f"/performance/report/pdf/{run_id}"
    return payload


@router.get("/report/pdf/{run_id}")
async def download_pdf(run_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    run = await db.performance_runs.find_one({"run_id": run_id, "user_id": str(current_user["_id"])})
    if not run:
        user_teams = await get_user_teams(db, current_user)
        team_ids = [str(team["_id"]) for team in user_teams]
        if team_ids:
            run = await db.performance_runs.find_one({"run_id": run_id, "team_id": {"$in": team_ids}})
    if not run:
        raise HTTPException(404, "Run not found")

    html_report = Path((run.get("artifacts") or {}).get("html_report") or "")
    if not html_report.exists():
        raise HTTPException(404, "Performance report not found")

    return FileResponse(
        path=html_report,
        media_type="text/html",
        filename=f"{run_id}-performance-report.html",
    )


@router.get("/report/html/{run_id}", response_class=HTMLResponse)
async def download_html(run_id: str, request: Request, current_user=Depends(get_current_user)):
    db = get_db()
    run = await db.performance_runs.find_one({"run_id": run_id, "user_id": str(current_user["_id"])})
    if not run:
        user_teams = await get_user_teams(db, current_user)
        team_ids = [str(team["_id"]) for team in user_teams]
        if team_ids:
            run = await db.performance_runs.find_one({"run_id": run_id, "team_id": {"$in": team_ids}})
    if not run:
        raise HTTPException(404, "Run not found")

    html_report = Path((run.get("artifacts") or {}).get("html_report") or "")
    if not html_report.exists():
        raise HTTPException(404, "Performance report not found")

    return _html_response(
        html_report.read_text(encoding="utf-8", errors="replace"),
        request,
        filename=f"{run_id}-performance-report.html",
    )


@router.get("/report/raw/{run_id}")
async def download_raw_jmeter_report(run_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    run = await db.performance_runs.find_one({"run_id": run_id, "user_id": str(current_user["_id"])})
    if not run:
        raise HTTPException(404, "Run not found")

    raw_report = Path((run.get("artifacts") or {}).get("raw_jmeter_index") or "")
    if not raw_report.exists():
        raise HTTPException(404, "Raw JMeter report not found")

    return FileResponse(
        path=raw_report,
        media_type="text/html",
        filename=f"{run_id}-jmeter-index.html",
    )
