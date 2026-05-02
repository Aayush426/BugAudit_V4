import secrets

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.credit_utils import ALLOCATION_BUCKETS, get_bucket_balance
from app.database import get_db
from app.security import get_current_user
from app.services.notifications import create_notification
from app.team_utils import (
    build_issue_assignment_key,
    build_team_dashboard_payload,
    empty_bucket_map,
    get_team_credit_pool,
    get_active_plan_snapshot,
    get_team_for_user,
    normalize_issue_assignments,
    normalize_member_allocation,
    normalize_team_credit_allocation,
    utc_now_iso,
)

router = APIRouter()


class CreateTeamRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)


class JoinTeamRequest(BaseModel):
    code: str = Field(min_length=4, max_length=32)


class AllocationRequest(BaseModel):
    codescan: int = 0
    codepulse: int = 0
    supplylens: int = 0
    performance: int = 0
    security: int = 0
    helios: int = 0


class TeamCreditAllocationRequest(AllocationRequest):
    pass


class TeamCreditRequestCreate(BaseModel):
    bucket: str = Field(min_length=2, max_length=32)
    amount: int = Field(default=25, ge=1, le=5000)
    reason: str = Field(default="", max_length=240)
    team_id: str | None = None


class ReportScopeRequest(BaseModel):
    team_id: str | None = None


class ReportReviewRequest(BaseModel):
    decision: str
    team_id: str | None = None
    note: str = ""


class IssueAssignRequest(BaseModel):
    developer_id: str
    team_id: str | None = None
    issue_key: str = ""
    issue_title: str = ""
    issue_path: str = ""
    issue_line: int | None = None


def _team_code() -> str:
    return secrets.token_hex(4).upper()


async def _require_team_admin(db, current_user: dict, team_id: str | None = None):
    team = await get_team_for_user(db, current_user, team_id)
    if not team:
        raise HTTPException(404, "Team not found")
    if str(team.get("admin_user_id") or "") != str(current_user["_id"]):
        raise HTTPException(403, "Only the team admin can perform this action")
    return team


@router.get("/dashboard")
async def team_dashboard(
    team_id: str | None = Query(default=None),
    current_user=Depends(get_current_user),
):
    db = get_db()
    return await build_team_dashboard_payload(db, current_user, team_id)


@router.post("/create")
async def create_team(body: CreateTeamRequest, current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])

    plan_snapshot = await get_active_plan_snapshot(db, user_id)
    if not plan_snapshot["can_create_team"]:
        raise HTTPException(403, "Only Team or Enterprise plans can create a team")

    join_code = _team_code()
    while await db.teams.find_one({"join_code": join_code}):
        join_code = _team_code()

    now = utc_now_iso()
    team_doc = {
        "name": body.name.strip(),
        "join_code": join_code,
        "admin_user_id": user_id,
        "member_ids": [user_id],
        "member_joined_at": {user_id: now},
        "member_allocations": {},
        "team_credit_allocation": None,
        "pending_requests": [],
        "credit_requests": [],
        "created_at": now,
        "updated_at": now,
    }
    result = await db.teams.insert_one(team_doc)

    await db.users.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "team_id": str(result.inserted_id),
                "team_name": team_doc["name"],
                "team_role": "admin",
            },
            "$addToSet": {"team_ids": str(result.inserted_id)},
        },
    )

    await create_notification(
        db,
        [user_id],
        "team_created",
        "New team workspace created",
        f"{team_doc['name']} is ready. Invite members with {join_code}.",
        level="success",
        action={"type": "open_team", "team_id": str(result.inserted_id)},
        meta={"team_id": str(result.inserted_id), "join_code": join_code},
    )

    return {
        "ok": True,
        "team_id": str(result.inserted_id),
        "join_code": join_code,
        "message": "Team created successfully",
    }


@router.post("/join")
async def request_join_team(body: JoinTeamRequest, current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    code = body.code.strip().upper()
    team = await db.teams.find_one({"join_code": code})
    if not team:
        raise HTTPException(404, "Invalid team code")

    team_id = str(team["_id"])
    if user_id in [str(member_id) for member_id in team.get("member_ids", [])]:
        raise HTTPException(400, "You are already part of this team")

    if str(team.get("admin_user_id") or "") == user_id:
        raise HTTPException(400, "You already manage this team")

    pending_requests = team.get("pending_requests", []) or []
    if any(item.get("user_id") == user_id and item.get("status", "pending") == "pending" for item in pending_requests):
        raise HTTPException(400, "Your join request is already pending for this team")

    request_doc = {
        "user_id": user_id,
        "name": current_user.get("name", ""),
        "email": current_user.get("email", ""),
        "status": "pending",
        "requested_at": utc_now_iso(),
    }
    await db.teams.update_one(
        {"_id": team["_id"]},
        {"$push": {"pending_requests": request_doc}, "$set": {"updated_at": utc_now_iso()}},
    )

    await create_notification(
        db,
        [str(team.get("admin_user_id") or "")],
        "team_join_request",
        "New join request",
        f"{current_user.get('name') or current_user.get('email') or 'A user'} requested access to {team.get('name', 'your team')}.",
        action={"type": "open_team", "team_id": team_id},
        meta={"team_id": team_id, "request_user_id": user_id},
    )
    await create_notification(
        db,
        [user_id],
        "team_join_pending",
        "Join request sent",
        f"Your access request for {team.get('name', 'the team')} is waiting for admin approval.",
        action={"type": "open_team", "team_id": team_id},
        meta={"team_id": team_id},
    )

    return {"ok": True, "message": "Join request sent to the team admin"}


@router.post("/requests/{user_id}/approve")
async def approve_join_request(
    user_id: str,
    team_id: str | None = Query(default=None),
    current_user=Depends(get_current_user),
):
    db = get_db()
    team = await _require_team_admin(db, current_user, team_id)

    request = next(
        (
            item
            for item in team.get("pending_requests", []) or []
            if item.get("user_id") == user_id and item.get("status", "pending") == "pending"
        ),
        None,
    )
    if not request:
        raise HTTPException(404, "Join request not found")

    now = utc_now_iso()
    await db.teams.update_one(
        {"_id": team["_id"]},
        {
            "$addToSet": {"member_ids": user_id},
            "$set": {
                "updated_at": now,
                f"member_joined_at.{user_id}": now,
                f"member_allocations.{user_id}": empty_bucket_map(),
            },
            "$pull": {"pending_requests": {"user_id": user_id}},
        },
    )
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {
            "$setOnInsert": {"team_id": str(team["_id"])},
            "$set": {"team_name": team.get("name", ""), "team_role": "member"},
            "$addToSet": {"team_ids": str(team["_id"])},
        },
    )

    await create_notification(
        db,
        [user_id],
        "team_join_approved",
        "Access approved",
        f"You now have access to {team.get('name', 'the team')}.",
        level="success",
        action={"type": "open_team", "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"])},
    )

    return {"ok": True, "message": "Team member approved"}


@router.post("/requests/{user_id}/reject")
async def reject_join_request(
    user_id: str,
    team_id: str | None = Query(default=None),
    current_user=Depends(get_current_user),
):
    db = get_db()
    team = await _require_team_admin(db, current_user, team_id)

    await db.teams.update_one(
        {"_id": team["_id"]},
        {"$pull": {"pending_requests": {"user_id": user_id}}, "$set": {"updated_at": utc_now_iso()}},
    )

    await create_notification(
        db,
        [user_id],
        "team_join_rejected",
        "Access request declined",
        f"Your request to join {team.get('name', 'the team')} was declined.",
        level="warning",
        action={"type": "open_team", "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"])},
    )
    return {"ok": True, "message": "Join request rejected"}


@router.put("/members/{member_id}/allocation")
async def update_member_allocation(
    member_id: str,
    body: AllocationRequest,
    team_id: str | None = Query(default=None),
    current_user=Depends(get_current_user),
):
    db = get_db()
    team = await _require_team_admin(db, current_user, team_id)

    if member_id == str(current_user["_id"]):
        raise HTTPException(400, "Admin allocation is managed through your own billing wallet")
    if member_id not in [str(item) for item in team.get("member_ids", [])]:
        raise HTTPException(404, "Member not found in this team")

    payload = body.model_dump() if hasattr(body, "model_dump") else body.dict()
    requested = normalize_member_allocation(payload)
    admin_user = await db.users.find_one({"_id": current_user["_id"]})
    current_limits = team.get("member_allocations", {}) or {}
    admin_teams = await db.teams.find({"admin_user_id": str(current_user["_id"])}).to_list(length=200)
    team_pool = get_team_credit_pool(team, admin_user, admin_teams)

    totals = empty_bucket_map()
    for existing_member_id, allocation in current_limits.items():
        normalized = normalize_member_allocation(allocation)
        if existing_member_id == member_id:
            normalized = requested
        for bucket in ALLOCATION_BUCKETS:
            totals[bucket] += normalized[bucket]

    for bucket in ALLOCATION_BUCKETS:
        available = team_pool.get(bucket, 0)
        if totals[bucket] > available:
            raise HTTPException(400, f"Allocated {bucket} credits exceed this team's available budget")

    credit_requests = list(team.get("credit_requests", []) or [])
    auto_approved_requests = []
    next_credit_requests = []
    for request in credit_requests:
        if (
            request.get("status", "pending") == "pending"
            and request.get("user_id") == member_id
            and requested.get(str(request.get("bucket") or "").strip(), 0) >= int(request.get("requested_total") or 0)
        ):
            next_request = {
                **request,
                "status": "approved",
                "resolved_at": utc_now_iso(),
                "resolved_by": str(current_user["_id"]),
                "resolution_note": "Allocation updated by the team admin",
            }
            auto_approved_requests.append(next_request)
            next_credit_requests.append(next_request)
            continue
        next_credit_requests.append(request)

    await db.teams.update_one(
        {"_id": team["_id"]},
        {
            "$set": {
                f"member_allocations.{member_id}": requested,
                "credit_requests": next_credit_requests,
                "updated_at": utc_now_iso(),
            }
        },
    )

    member_user = await db.users.find_one({"_id": ObjectId(member_id)})
    await create_notification(
        db,
        [member_id],
        "team_allocation_updated",
        "Team credits updated",
        f"{team.get('name', 'Your team')} updated your team credit allocation.",
        action={"type": "open_team", "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"]), "allocation": requested},
    )
    if member_user:
        await create_notification(
            db,
            [str(current_user["_id"])],
            "team_allocation_saved",
            "Allocation saved",
            f"Updated {member_user.get('name') or member_user.get('email') or 'member'} in {team.get('name', 'the team')}.",
            level="success",
            action={"type": "open_team", "team_id": str(team["_id"])},
            meta={"team_id": str(team["_id"]), "member_id": member_id},
        )
    if auto_approved_requests:
        await create_notification(
            db,
            [member_id],
            "team_credit_request_resolved",
            "Credit request approved",
            f"{team.get('name', 'Your team')} increased your team credit allocation.",
            level="success",
            action={"type": "open_team", "team_id": str(team["_id"])},
            meta={"team_id": str(team["_id"]), "member_id": member_id},
        )

    return {"ok": True, "allocation": requested}


@router.post("/credits/request")
async def request_team_credits(body: TeamCreditRequestCreate, current_user=Depends(get_current_user)):
    db = get_db()
    team = await get_team_for_user(db, current_user, body.team_id)
    if not team:
        raise HTTPException(404, "Team not found")

    user_id = str(current_user["_id"])
    admin_user_id = str(team.get("admin_user_id") or "")
    if admin_user_id == user_id:
        raise HTTPException(400, "Team admins can manage allocations directly from the team dashboard")

    bucket = str(body.bucket or "").strip().lower()
    if bucket not in ALLOCATION_BUCKETS:
        raise HTTPException(400, "Invalid team credit bucket")

    credit_requests = list(team.get("credit_requests", []) or [])
    existing_pending = next(
        (
            request
            for request in credit_requests
            if request.get("status", "pending") == "pending"
            and request.get("user_id") == user_id
            and request.get("bucket") == bucket
        ),
        None,
    )
    if existing_pending:
        raise HTTPException(400, "A request for this team credit bucket is already pending")

    allocation = normalize_member_allocation((team.get("member_allocations") or {}).get(user_id))
    request_id = secrets.token_hex(6)
    amount = max(int(body.amount or 0), 1)
    request_doc = {
        "id": request_id,
        "user_id": user_id,
        "name": current_user.get("name", ""),
        "email": current_user.get("email", ""),
        "bucket": bucket,
        "amount": amount,
        "allocation_snapshot": allocation.get(bucket, 0),
        "requested_total": allocation.get(bucket, 0) + amount,
        "reason": (body.reason or "").strip(),
        "status": "pending",
        "requested_at": utc_now_iso(),
    }

    await db.teams.update_one(
        {"_id": team["_id"]},
        {"$push": {"credit_requests": request_doc}, "$set": {"updated_at": utc_now_iso()}},
    )

    await create_notification(
        db,
        [admin_user_id],
        "team_credit_request",
        "New credit request",
        f"{current_user.get('name') or current_user.get('email') or 'A teammate'} requested more {bucket} team credits in {team.get('name', 'your team')}.",
        action={"type": "open_team", "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"]), "request_id": request_id, "bucket": bucket},
    )
    await create_notification(
        db,
        [user_id],
        "team_credit_request_sent",
        "Credit request sent",
        f"Your request for more {bucket} team credits was sent to the team admin.",
        level="success",
        action={"type": "open_team", "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"]), "request_id": request_id, "bucket": bucket},
    )

    return {"ok": True, "request": request_doc, "message": "Team credit request sent"}


@router.put("/allocation")
async def update_team_credit_allocation(
    body: TeamCreditAllocationRequest,
    team_id: str | None = Query(default=None),
    current_user=Depends(get_current_user),
):
    db = get_db()
    team = await _require_team_admin(db, current_user, team_id)
    payload = body.model_dump() if hasattr(body, "model_dump") else body.dict()
    requested = normalize_team_credit_allocation(payload)
    admin_user = await db.users.find_one({"_id": current_user["_id"]})
    admin_teams = await db.teams.find({"admin_user_id": str(current_user["_id"])}).to_list(length=200)

    totals = empty_bucket_map()
    for admin_team in admin_teams:
        team_allocation = requested if str(admin_team["_id"]) == str(team["_id"]) else normalize_team_credit_allocation(admin_team.get("team_credit_allocation"))
        for bucket in ALLOCATION_BUCKETS:
            totals[bucket] += team_allocation.get(bucket, 0)

    for bucket in ALLOCATION_BUCKETS:
        if totals[bucket] > get_bucket_balance(admin_user, bucket):
            raise HTTPException(400, f"Allocated {bucket} credits exceed the credits currently available in your wallet")

    current_member_totals = empty_bucket_map()
    for allocation in (team.get("member_allocations") or {}).values():
        normalized = normalize_member_allocation(allocation)
        for bucket in ALLOCATION_BUCKETS:
            current_member_totals[bucket] += normalized[bucket]

    for bucket in ALLOCATION_BUCKETS:
        if current_member_totals[bucket] > requested[bucket]:
            raise HTTPException(400, f"Reduce member allocations before lowering the team {bucket} budget")

    await db.teams.update_one(
        {"_id": team["_id"]},
        {"$set": {"team_credit_allocation": requested, "updated_at": utc_now_iso()}},
    )

    await create_notification(
        db,
        [str(current_user["_id"])],
        "team_budget_updated",
        "Team credit split saved",
        f"{team.get('name', 'This team')} now has a refreshed team credit budget.",
        level="success",
        action={"type": "open_team", "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"]), "allocation": requested},
    )

    return {"ok": True, "allocation": requested}


@router.post("/reports/{run_id}/share")
async def share_report_with_admin(
    run_id: str,
    body: ReportScopeRequest,
    current_user=Depends(get_current_user),
):
    db = get_db()
    team = await get_team_for_user(db, current_user, body.team_id)
    if not team:
        raise HTTPException(404, "Team not found")

    scan = await db.scans.find_one({"run_id": run_id, "user_id": str(current_user["_id"]), "team_id": str(team["_id"])})
    if not scan:
        raise HTTPException(404, "Report not found")

    await db.scans.update_one(
        {"_id": scan["_id"]},
        {
            "$set": {
                "shared_with_admin": True,
                "approval_status": "pending",
                "approval_requested_at": utc_now_iso(),
            }
        },
    )

    await create_notification(
        db,
        [str(team.get("admin_user_id") or "")],
        "report_review_requested",
        "Report needs review",
        f"{current_user.get('name') or current_user.get('email') or 'A teammate'} shared {scan.get('display_name') or 'a report'} for approval.",
        action={"type": "open_scan", "run_id": run_id, "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"]), "run_id": run_id},
    )

    return {"ok": True, "message": "Report shared with the team admin"}


@router.post("/reports/{run_id}/review")
async def review_report(run_id: str, body: ReportReviewRequest, current_user=Depends(get_current_user)):
    db = get_db()
    team = await _require_team_admin(db, current_user, body.team_id)
    decision = (body.decision or "").strip().lower()
    if decision not in {"approved", "rejected"}:
        raise HTTPException(400, "Decision must be approved or rejected")

    scan = await db.scans.find_one({"run_id": run_id, "team_id": str(team["_id"])})
    if not scan:
        raise HTTPException(404, "Report not found")

    note = (body.note or "").strip()
    await db.scans.update_one(
        {"_id": scan["_id"]},
        {
            "$set": {
                "approval_status": decision,
                "approval_note": note,
                "approval_decision_at": utc_now_iso(),
                "shared_with_admin": True,
            }
        },
    )

    await create_notification(
        db,
        [str(scan.get("user_id") or "")],
        "report_review_completed",
        f"Report {decision}",
        note or f"{scan.get('display_name') or 'Your report'} was {decision} by the team admin.",
        level="success" if decision == "approved" else "warning",
        action={"type": "open_scan", "run_id": run_id, "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"]), "run_id": run_id, "decision": decision},
    )
    return {"ok": True, "message": f"Report {decision}"}


@router.post("/reports/{run_id}/issues/assign")
async def assign_issue(run_id: str, body: IssueAssignRequest, current_user=Depends(get_current_user)):
    db = get_db()
    team = await _require_team_admin(db, current_user, body.team_id)

    developer_id = body.developer_id.strip()
    if developer_id not in [str(item) for item in team.get("member_ids", [])]:
        raise HTTPException(404, "Developer not found in this team")

    user = await db.users.find_one({"_id": ObjectId(developer_id)})
    if not user:
        raise HTTPException(404, "Developer not found")

    scan = await db.scans.find_one({"run_id": run_id, "team_id": str(team["_id"])})
    if not scan:
        raise HTTPException(404, "Report not found")

    issue_key = (body.issue_key or "").strip()
    if not issue_key:
        issue_key = build_issue_assignment_key(
            {
                "message": body.issue_title,
                "component": body.issue_path,
                "line": body.issue_line,
            }
        )

    assignments = normalize_issue_assignments(scan.get("issue_assignments"))
    next_assignment = {
        "issue_key": issue_key,
        "issue_title": body.issue_title,
        "issue_path": body.issue_path,
        "issue_line": body.issue_line,
        "developer_id": developer_id,
        "developer_name": user.get("name", user.get("email", "Assigned developer")),
        "assigned_at": utc_now_iso(),
        "status": "assigned",
    }
    existing_index = next((index for index, item in enumerate(assignments) if item.get("issue_key") == issue_key), None)
    if existing_index is None:
        assignments.append(next_assignment)
    else:
        assignments[existing_index] = next_assignment

    await db.scans.update_one(
        {"_id": scan["_id"]},
        {"$set": {"issue_assignments": assignments, "updated_at": utc_now_iso()}},
    )

    issue_label = body.issue_title or "an issue"
    await create_notification(
        db,
        [developer_id],
        "issue_assigned",
        "Issue assigned to you",
        f"{issue_label} from {scan.get('display_name') or 'the report'} was assigned to you.",
        level="success",
        action={"type": "open_scan", "run_id": run_id, "team_id": str(team["_id"])},
        meta={"team_id": str(team["_id"]), "run_id": run_id, "issue_key": issue_key},
    )

    return {"ok": True, "assignment": next_assignment, "message": "Issue assigned successfully"}
