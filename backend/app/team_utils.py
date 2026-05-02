from __future__ import annotations

from datetime import datetime
from typing import Any

from bson import ObjectId

from app.credit_utils import ALLOCATION_BUCKETS, get_bucket_balance
from app.plan_access import PLAN_NAMES
PLAN_PRIORITY = {
    "starter": 1,
    "pro": 2,
    "team": 3,
    "enterprise": 4,
}
TEAM_ELIGIBLE_PLANS = {"team", "enterprise"}


def utc_now_iso() -> str:
    return datetime.utcnow().isoformat()


def empty_bucket_map() -> dict[str, int]:
    return {bucket: 0 for bucket in ALLOCATION_BUCKETS}


def normalize_member_allocation(raw: Any) -> dict[str, int]:
    normalized = empty_bucket_map()
    if not isinstance(raw, dict):
        return normalized

    for bucket in ALLOCATION_BUCKETS:
        try:
            normalized[bucket] = max(int(raw.get(bucket) or 0), 0)
        except (TypeError, ValueError):
            normalized[bucket] = 0
    return normalized


def normalize_team_credit_allocation(raw: Any) -> dict[str, int]:
    return normalize_member_allocation(raw)


def build_member_profile(user: dict | None) -> dict[str, Any]:
    user = user or {}
    return {
        "id": str(user.get("_id") or user.get("id") or ""),
        "name": user.get("name", ""),
        "email": user.get("email", ""),
        "avatar": user.get("avatar", ""),
        "provider": user.get("provider", "email"),
        "role": user.get("role", "developer"),
        "team_role": user.get("team_role", "member"),
    }


def serialize_team_identity(team: dict, user_id: str, admin_name: str = "") -> dict[str, Any]:
    admin_user_id = str(team.get("admin_user_id") or "")
    is_admin = admin_user_id == str(user_id)
    pending_requests = team.get("pending_requests", []) or []
    pending_credit_requests = [
        request for request in (team.get("credit_requests", []) or []) if request.get("status", "pending") == "pending"
    ]
    return {
        "id": str(team.get("_id")),
        "name": team.get("name", ""),
        "join_code": team.get("join_code", ""),
        "admin_user_id": admin_user_id,
        "admin_name": admin_name,
        "is_admin": is_admin,
        "member_count": len(team.get("member_ids", []) or []),
        "pending_count": len([request for request in pending_requests if request.get("status", "pending") == "pending"]),
        "pending_credit_request_count": len(pending_credit_requests),
        "created_at": team.get("created_at"),
    }


async def get_active_plan_snapshot(db, user_id: str) -> dict[str, Any]:
    cursor = db.payments.find(
        {"user_id": str(user_id), "status": "paid", "item_type": "plan"}
    ).sort("created_at", -1).limit(1)

    payment = None
    async for item in cursor:
        payment = item
        break

    active_plan = payment.get("item_id") if payment else None
    return {
        "active_plan": active_plan,
        "active_plan_name": PLAN_NAMES.get(active_plan) if active_plan else None,
        "active_plan_billing": payment.get("billing", "monthly") if payment else None,
        "can_create_team": active_plan in TEAM_ELIGIBLE_PLANS,
    }


async def get_user_teams(db, user: dict) -> list[dict]:
    user_id = str(user["_id"])
    teams: list[dict] = []
    cursor = db.teams.find({"member_ids": user_id}).sort("created_at", 1)
    async for team in cursor:
        teams.append(team)

    legacy_team_id = str(user.get("team_id") or "")
    if legacy_team_id and all(str(team.get("_id")) != legacy_team_id for team in teams):
        try:
            legacy_team = await db.teams.find_one({"_id": ObjectId(legacy_team_id), "member_ids": user_id})
            if legacy_team:
                teams.insert(0, legacy_team)
        except Exception:
            pass

    teams.sort(
        key=lambda team: (
            0 if str(team.get("admin_user_id") or "") == user_id else 1,
            str(team.get("name") or "").lower(),
        )
    )
    return teams


async def get_team_for_user(db, user: dict, team_id: str | None = None) -> dict | None:
    user_id = str(user["_id"])
    if team_id:
        try:
            team = await db.teams.find_one({"_id": ObjectId(team_id), "member_ids": user_id})
            if team:
                return team
        except Exception:
            return None
        return None

    user_teams = await get_user_teams(db, user)
    if not user_teams:
        return None

    preferred_team_id = str(user.get("team_id") or "")
    for team in user_teams:
        if str(team.get("_id")) == preferred_team_id:
            return team

    return user_teams[0]


async def find_pending_team_requests_for_user(db, user_id: str) -> list[dict]:
    pending = []
    cursor = db.teams.find({"pending_requests.user_id": str(user_id)})
    async for team in cursor:
        request = next(
            (
                item
                for item in team.get("pending_requests", []) or []
                if item.get("user_id") == str(user_id) and item.get("status", "pending") == "pending"
            ),
            None,
        )
        if request:
            pending.append(
                {
                    "team_id": str(team["_id"]),
                    "team_name": team.get("name", ""),
                    "requested_at": request.get("requested_at"),
                    "status": request.get("status", "pending"),
                }
            )
    pending.sort(key=lambda item: item.get("requested_at") or "", reverse=True)
    return pending


async def compute_team_usage_map(db, team_id: str, user_ids: list[str] | None = None) -> dict[str, dict[str, int]]:
    usage: dict[str, dict[str, int]] = {}
    if user_ids:
        usage = {str(user_id): empty_bucket_map() for user_id in user_ids}

    scan_cursor = db.scans.find({"team_id": team_id, "status": {"$in": ["running", "completed"]}})
    async for scan in scan_cursor:
        member_id = str(scan.get("user_id") or "")
        bucket = scan.get("credit_bucket") or "codescan"
        credits_used = max(int(scan.get("credits_used") or 0), 0)
        usage.setdefault(member_id, empty_bucket_map())
        if bucket in usage[member_id]:
            usage[member_id][bucket] += credits_used

    perf_cursor = db.performance_runs.find(
        {"team_id": team_id, "status": {"$in": ["running", "completed", "failed", "error"]}}
    )
    async for run in perf_cursor:
        member_id = str(run.get("user_id") or "")
        credits_used = max(int(run.get("credits_used") or 0), 0)
        usage.setdefault(member_id, empty_bucket_map())
        usage[member_id]["performance"] += credits_used

    helios_cursor = db.helios_runs.find(
        {"team_id": team_id, "status": {"$in": ["completed", "degraded"]}}
    )
    async for run in helios_cursor:
        member_id = str(run.get("user_id") or "")
        credits_used = max(int(run.get("credits_used") or 0), 0)
        usage.setdefault(member_id, empty_bucket_map())
        usage[member_id]["helios"] += credits_used

    return usage


async def compute_member_usage(db, team_id: str, user_id: str) -> dict[str, int]:
    usage = await compute_team_usage_map(db, team_id, [str(user_id)])
    return usage.get(str(user_id), empty_bucket_map())


def get_team_pool(admin_user: dict) -> dict[str, int]:
    return {bucket: get_bucket_balance(admin_user, bucket) for bucket in ALLOCATION_BUCKETS}


def build_issue_assignment_key(issue: dict | None, fallback_index: int = 0) -> str:
    issue = issue or {}
    parts = [
        str(issue.get("rule") or ""),
        str(issue.get("component") or issue.get("path") or ""),
        str(issue.get("line") or ""),
        str(issue.get("message") or issue.get("description") or ""),
        str(issue.get("key") or ""),
        str(fallback_index),
    ]
    return "|".join(parts).strip("|") or f"issue-{fallback_index}"


def normalize_issue_assignments(raw: Any) -> list[dict[str, Any]]:
    normalized: list[dict[str, Any]] = []
    if not isinstance(raw, list):
        return normalized

    for index, item in enumerate(raw):
        if not isinstance(item, dict):
            continue
        normalized.append(
            {
                "issue_key": str(item.get("issue_key") or item.get("key") or f"issue-{index}"),
                "issue_title": item.get("issue_title") or item.get("title") or "",
                "issue_path": item.get("issue_path") or item.get("path") or item.get("component") or "",
                "issue_line": item.get("issue_line") or item.get("line"),
                "developer_id": str(item.get("developer_id") or ""),
                "developer_name": item.get("developer_name") or "Assigned developer",
                "assigned_at": item.get("assigned_at"),
                "status": item.get("status") or "assigned",
            }
        )
    return normalized


def build_issue_assignment_map(raw: Any) -> dict[str, dict[str, Any]]:
    return {
        assignment["issue_key"]: assignment
        for assignment in normalize_issue_assignments(raw)
        if assignment.get("issue_key")
    }


def get_team_credit_pool(team: dict, admin_user: dict, sibling_admin_teams: list[dict] | None = None) -> dict[str, int]:
    available_admin_pool = get_team_pool(admin_user)
    raw_allocation = team.get("team_credit_allocation")
    normalized_allocation = normalize_team_credit_allocation(raw_allocation)
    if isinstance(raw_allocation, dict):
        return {
            bucket: min(normalized_allocation.get(bucket, 0), available_admin_pool.get(bucket, 0))
            for bucket in ALLOCATION_BUCKETS
        }

    sibling_admin_teams = sibling_admin_teams or []
    has_explicit_team_split = any(isinstance(item.get("team_credit_allocation"), dict) for item in sibling_admin_teams)
    if has_explicit_team_split:
        return empty_bucket_map()

    return available_admin_pool


async def build_team_wallets(db, current_user: dict) -> list[dict[str, Any]]:
    user_id = str(current_user["_id"])
    user_teams = await get_user_teams(db, current_user)
    if not user_teams:
        return []

    admin_ids = {
        ObjectId(team["admin_user_id"])
        for team in user_teams
        if ObjectId.is_valid(str(team.get("admin_user_id") or ""))
    }
    admin_users_by_id: dict[str, dict] = {}
    if admin_ids:
        cursor = db.users.find({"_id": {"$in": list(admin_ids)}})
        async for admin_user in cursor:
            admin_users_by_id[str(admin_user["_id"])] = admin_user

    admin_managed_teams: dict[str, list[dict]] = {}
    for team in user_teams:
        admin_managed_teams.setdefault(str(team.get("admin_user_id") or ""), []).append(team)

    wallets: list[dict[str, Any]] = []
    for team in user_teams:
        team_id = str(team["_id"])
        admin_user_id = str(team.get("admin_user_id") or "")
        is_admin = admin_user_id == user_id
        admin_user = admin_users_by_id.get(admin_user_id) or (current_user if is_admin else None)
        if not admin_user:
            continue

        member_ids = [str(member_id) for member_id in team.get("member_ids", []) or []]
        usage_map = await compute_team_usage_map(db, team_id, member_ids)
        allocation_map = team.get("member_allocations", {}) or {}
        pool = get_team_credit_pool(team, admin_user, admin_managed_teams.get(admin_user_id))
        allocated_totals = empty_bucket_map()
        team_usage_totals = empty_bucket_map()
        for member_usage in usage_map.values():
            for bucket in ALLOCATION_BUCKETS:
                team_usage_totals[bucket] += max(int(member_usage.get(bucket) or 0), 0)
        for member_id in member_ids:
            if member_id == admin_user_id:
                continue
            member_allocation = normalize_member_allocation(allocation_map.get(member_id))
            for bucket in ALLOCATION_BUCKETS:
                allocated_totals[bucket] += member_allocation[bucket]

        unallocated_pool = {
            bucket: max(pool.get(bucket, 0) - allocated_totals.get(bucket, 0), 0)
            for bucket in ALLOCATION_BUCKETS
        }
        allocation = unallocated_pool if is_admin else normalize_member_allocation(allocation_map.get(user_id))
        usage = usage_map.get(user_id, empty_bucket_map())
        remaining = {
            bucket: max(allocation.get(bucket, 0) - usage.get(bucket, 0), 0)
            for bucket in ALLOCATION_BUCKETS
        }
        wallets.append(
            {
                "team_id": team_id,
                "team_name": team.get("name", ""),
                "role": "admin" if is_admin else "member",
                "admin_name": admin_user.get("name", ""),
                "pool": pool,
                "team_credit_allocation": normalize_team_credit_allocation(team.get("team_credit_allocation")),
                "allocated_totals": allocated_totals,
                "unallocated_pool": unallocated_pool,
                "allocation": allocation,
                "usage": usage,
                "remaining": remaining,
                "team_usage_totals": team_usage_totals,
                "member_count": len(member_ids),
            }
        )
    return wallets


async def build_team_dashboard_payload(db, current_user: dict, team_id: str | None = None) -> dict[str, Any]:
    user_id = str(current_user["_id"])
    plan_snapshot = await get_active_plan_snapshot(db, user_id)
    user_teams = await get_user_teams(db, current_user)
    team_wallets = await build_team_wallets(db, current_user)
    pending_requests = await find_pending_team_requests_for_user(db, user_id)
    
    # Calculate team allocation statistics
    teams_created_by_user = sum(1 for team in user_teams if str(team.get("admin_user_id") or "") == user_id)
    teams_allocated = len(user_teams)  # Total teams user is member of
    plan_active = plan_snapshot.get("active_plan")
    team_limit = None if plan_active in {"team", "enterprise"} else 1  # Only starter and pro have limits
    if team_limit is None:
        team_limit_label = "Unlimited"
    elif plan_active in {"team", "enterprise"}:
        team_limit_label = "Unlimited"
    else:
        team_limit_label = str(team_limit)
    
    plan_snapshot["teams_created"] = teams_created_by_user
    plan_snapshot["teams_allocated"] = teams_allocated
    plan_snapshot["team_limit"] = team_limit_label
    plan_snapshot["teams_remaining"] = None if team_limit is None else max(0, team_limit - teams_created_by_user)

    admin_ids = {
        ObjectId(str(team.get("admin_user_id")))
        for team in user_teams
        if ObjectId.is_valid(str(team.get("admin_user_id") or ""))
    }
    users_to_load = {
        ObjectId(member_id)
        for team in user_teams
        for member_id in team.get("member_ids", []) or []
        if ObjectId.is_valid(str(member_id))
    }
    users_to_load.update(admin_ids)

    users_by_id: dict[str, dict] = {}
    if users_to_load:
        users_cursor = db.users.find({"_id": {"$in": list(users_to_load)}})
        async for member in users_cursor:
            users_by_id[str(member["_id"])] = member

    team_summaries = [
        serialize_team_identity(team, user_id, (users_by_id.get(str(team.get("admin_user_id") or ""), {}) or {}).get("name", ""))
        for team in user_teams
    ]

    active_team = await get_team_for_user(db, current_user, team_id)
    if not active_team:
        return {
            "has_team": bool(user_teams),
            "plan": plan_snapshot,
            "pending_join_requests": pending_requests,
            "teams": team_summaries,
            "active_team_id": team_summaries[0]["id"] if team_summaries else None,
            "team_wallets": team_wallets,
            "team": None,
        }

    active_team_id = str(active_team["_id"])
    admin_user_id = str(active_team.get("admin_user_id") or "")
    is_admin = admin_user_id == user_id
    member_ids = [str(member_id) for member_id in active_team.get("member_ids", [])]
    usage_map = await compute_team_usage_map(db, active_team_id, member_ids)
    allocation_map = active_team.get("member_allocations", {}) or {}
    admin_user = users_by_id.get(admin_user_id) or current_user
    admin_managed_teams = [team for team in user_teams if str(team.get("admin_user_id") or "") == admin_user_id]
    pool = get_team_credit_pool(active_team, admin_user, admin_managed_teams)

    allocated_totals = empty_bucket_map()
    team_usage_totals = empty_bucket_map()
    for member_usage in usage_map.values():
        for bucket in ALLOCATION_BUCKETS:
            team_usage_totals[bucket] += max(int(member_usage.get(bucket) or 0), 0)

    assignment_loads = {
        member_id: 0
        for member_id in member_ids
        if member_id != admin_user_id
    }
    if assignment_loads:
        assignment_cursor = db.scans.find(
            {
                "team_id": active_team_id,
                "issue_assignments": {"$elemMatch": {"developer_id": {"$in": list(assignment_loads.keys())}, "status": "assigned"}},
            },
            {"issue_assignments": 1},
        )
        async for scan in assignment_cursor:
            for assignment in normalize_issue_assignments(scan.get("issue_assignments")):
                developer_id = str(assignment.get("developer_id") or "")
                if developer_id in assignment_loads and assignment.get("status") == "assigned":
                    assignment_loads[developer_id] += 1

    for member_id in member_ids:
        if member_id == admin_user_id:
            continue
        member_allocation = normalize_member_allocation(allocation_map.get(member_id))
        for bucket in ALLOCATION_BUCKETS:
            allocated_totals[bucket] += member_allocation[bucket]

    unallocated_pool = {bucket: max(pool[bucket] - allocated_totals[bucket], 0) for bucket in ALLOCATION_BUCKETS}

    members = []
    for member_id in member_ids:
        profile = users_by_id.get(member_id, {"_id": member_id, "name": "Unknown member", "email": ""})
        allocation = unallocated_pool if member_id == admin_user_id else normalize_member_allocation(allocation_map.get(member_id))
        usage = usage_map.get(member_id, empty_bucket_map())
        remaining = {
            bucket: max(allocation.get(bucket, 0) - usage.get(bucket, 0), 0)
            for bucket in ALLOCATION_BUCKETS
        }
        joined_at = (active_team.get("member_joined_at") or {}).get(member_id)

        members.append(
            {
                **build_member_profile(profile),
                "team_role": "admin" if member_id == admin_user_id else "member",
                "allocation": allocation,
                "usage": usage,
                "remaining": remaining,
                "joined_at": joined_at,
                "assignment_load": assignment_loads.get(member_id, 0),
            }
        )

    members.sort(key=lambda member: (0 if member["team_role"] == "admin" else 1, member["name"].lower()))

    reports_query = {"team_id": active_team_id}
    if not is_admin:
        reports_query = {
            "team_id": active_team_id,
            "$or": [
                {"user_id": user_id},
                {"issue_assignments": {"$elemMatch": {"developer_id": user_id}}},
            ],
        }

    reports_cursor = db.scans.find(reports_query).sort("started_at", -1).limit(100)
    reports = []
    async for scan in reports_cursor:
        owner = users_by_id.get(str(scan.get("user_id")), {})
        result = scan.get("result") or {}
        summary = result.get("summary") or result.get("issues", {}).get("summary") or {}
        issue_assignments = normalize_issue_assignments(scan.get("issue_assignments"))
        current_user_assignment = next(
            (assignment for assignment in issue_assignments if str(assignment.get("developer_id") or "") == user_id),
            None,
        )
        ranked_members = [member for member in members if member.get("team_role") != "admin"]
        ranked_members.sort(
            key=lambda member: (
                member.get("assignment_load", 0),
                -sum(int(member.get("remaining", {}).get(bucket, 0)) for bucket in ALLOCATION_BUCKETS),
                member.get("name", "").lower(),
            )
        )
        recommended_member = ranked_members[0] if ranked_members else None
        reports.append(
            {
                "run_id": scan.get("run_id"),
                "display_name": scan.get("display_name") or scan.get("file_name") or scan.get("repo_url") or "Scan report",
                "status": scan.get("status"),
                "engine": scan.get("engine", "codescan"),
                "type": scan.get("type"),
                "credits_used": scan.get("credits_used", 0),
                "credit_bucket": scan.get("credit_bucket", "codescan"),
                "credit_source": scan.get("credit_source", "personal"),
                "started_at": scan.get("started_at"),
                "finished_at": scan.get("finished_at"),
                "user_id": str(scan.get("user_id") or ""),
                "owner_name": owner.get("name", ""),
                "owner_email": owner.get("email", ""),
                "has_report": bool(result.get("report") or result.get("html_report_url")),
                "shared_with_admin": bool(scan.get("shared_with_admin")),
                "approval_status": scan.get("approval_status", "not_requested"),
                "approval_note": scan.get("approval_note", ""),
                "approval_decision_at": scan.get("approval_decision_at"),
                "issue_assignment_count": len(issue_assignments),
                "issue_assignments": issue_assignments[:4],
                "assigned_to_current_user": bool(current_user_assignment),
                "current_user_assignment": current_user_assignment,
                "recommended_developer_id": recommended_member.get("id") if recommended_member else "",
                "recommended_developer_name": recommended_member.get("name") if recommended_member else "",
                "primary_action": "Open your assigned issue" if current_user_assignment else ("Review top risks" if is_admin else "Share for approval"),
                "summary": {
                    "issues_total": summary.get("issues_total", 0),
                    "critical_issues": summary.get("critical_issues", 0),
                    "major_issues": summary.get("major_issues", 0),
                    "risk_level": summary.get("risk_level", "LOW"),
                },
            }
        )

    reports.sort(
        key=lambda report: (
            0 if report.get("assigned_to_current_user") else 1,
            -int(report.get("summary", {}).get("critical_issues", 0) or 0),
            -int(report.get("summary", {}).get("major_issues", 0) or 0),
            str(report.get("started_at") or ""),
        ),
        reverse=False,
    )

    current_team_wallet = next((wallet for wallet in team_wallets if wallet.get("team_id") == active_team_id), None)

    visible_pending_requests = []
    if is_admin:
        for request in active_team.get("pending_requests", []) or []:
            if request.get("status", "pending") == "pending":
                visible_pending_requests.append(request)

    visible_credit_requests = []
    member_credit_requests = []
    for request in active_team.get("credit_requests", []) or []:
        if request.get("status", "pending") != "pending":
            continue
        request_user_id = str(request.get("user_id") or "")
        if is_admin:
            visible_credit_requests.append(request)
        if request_user_id == user_id:
            member_credit_requests.append(request)

    return {
        "has_team": True,
        "plan": plan_snapshot,
        "pending_join_requests": pending_requests,
        "teams": team_summaries,
        "active_team_id": active_team_id,
        "team_wallets": team_wallets,
        "team": {
            "id": active_team_id,
            "name": active_team.get("name", ""),
            "join_code": active_team.get("join_code", ""),
            "admin_user_id": admin_user_id,
            "admin_name": admin_user.get("name", ""),
            "is_admin": is_admin,
            "member_count": len(member_ids),
            "pool": pool,
            "team_credit_allocation": normalize_team_credit_allocation(active_team.get("team_credit_allocation")),
            "allocated_totals": allocated_totals,
            "unallocated_pool": unallocated_pool,
            "current_wallet": current_team_wallet,
            "team_usage_totals": team_usage_totals,
            "members": members,
            "pending_requests": visible_pending_requests,
            "credit_requests": visible_credit_requests,
            "my_credit_requests": member_credit_requests,
            "reports": reports,
            "created_at": active_team.get("created_at"),
        },
    }
