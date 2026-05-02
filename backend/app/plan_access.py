from __future__ import annotations

from fastapi import HTTPException


PLAN_NAMES = {
    "starter": "Individual",
    "pro": "Pro",
    "team": "Team",
    "enterprise": "Enterprise",
}

PLAN_TOOL_ACCESS = {
    None: {"codescan"},
    "starter": {"codescan", "performance"},
    "pro": {"codescan", "performance", "security", "helios"},
    "team": {"codescan", "performance", "security", "helios", "codepulse", "supplylens", "teams"},
    "enterprise": {"codescan", "performance", "security", "helios", "codepulse", "supplylens", "teams"},
}

TOOL_UPGRADE_TARGET = {
    "codescan": "starter",
    "performance": "starter",
    "security": "pro",
    "helios": "pro",
    "codepulse": "team",
    "supplylens": "team",
    "teams": "team",
}


def normalize_plan_id(plan_id: str | None) -> str | None:
    normalized = str(plan_id or "").strip().lower()
    return normalized or None


def get_plan_name(plan_id: str | None) -> str:
    normalized = normalize_plan_id(plan_id)
    return PLAN_NAMES.get(normalized, "Free")


def get_allowed_tools(plan_id: str | None) -> set[str]:
    normalized = normalize_plan_id(plan_id)
    return set(PLAN_TOOL_ACCESS.get(normalized, PLAN_TOOL_ACCESS[None]))


def get_locked_tools(plan_id: str | None) -> list[str]:
    allowed = get_allowed_tools(plan_id)
    known_tools = {tool for tools in PLAN_TOOL_ACCESS.values() for tool in tools}.union(TOOL_UPGRADE_TARGET)
    return sorted(tool for tool in known_tools if tool not in allowed)


def get_required_plan_for_tool(tool_id: str) -> str:
    return TOOL_UPGRADE_TARGET.get(tool_id, "team")


def build_tool_access_payload(plan_id: str | None) -> dict:
    allowed = get_allowed_tools(plan_id)
    tool_order = ["codescan", "performance", "security", "helios", "codepulse", "supplylens", "teams"]
    return {
        "active_plan": normalize_plan_id(plan_id),
        "active_plan_name": get_plan_name(plan_id),
        "allowed_tools": [tool for tool in tool_order if tool in allowed],
        "locked_tools": [tool for tool in tool_order if tool not in allowed],
        "required_plan_by_tool": {
            tool: get_required_plan_for_tool(tool)
            for tool in tool_order
        },
    }


def require_tool_access(plan_id: str | None, tool_id: str) -> None:
    if tool_id in get_allowed_tools(plan_id):
        return

    required_plan = get_required_plan_for_tool(tool_id)
    raise HTTPException(
        403,
        {
            "message": f"{get_plan_name(plan_id)} cannot access {tool_id}. Upgrade to {get_plan_name(required_plan)}.",
            "tool": tool_id,
            "required_plan": required_plan,
            "required_plan_name": get_plan_name(required_plan),
            "active_plan": normalize_plan_id(plan_id),
            "active_plan_name": get_plan_name(plan_id),
        },
    )


def build_team_credit_error(
    tool_id: str,
    *,
    plan_id: str | None = None,
    team_id: str | None = None,
    team_name: str | None = None,
    team_role: str = "member",
    remaining: int | None = None,
    required: int | None = None,
    reason: str = "team_allocation_required",
) -> dict:
    tool_name = tool_id.replace("_", " ").strip() or tool_id
    normalized_role = "admin" if str(team_role or "").lower() == "admin" else "member"
    required_plan = get_required_plan_for_tool(tool_id)

    if normalized_role == "admin":
        message = (
            f"{team_name or 'This team'} does not have enough {tool_name} team credits available. "
            "Open the team dashboard to rebalance credits or add more from billing."
        )
    else:
        remaining_label = f" Remaining: {remaining}." if remaining is not None else ""
        required_label = f" Required: {required}." if required is not None else ""
        message = (
            f"{team_name or 'Your team'} does not have enough {tool_name} credits allocated to your workspace."
            f"{remaining_label}{required_label} Request more team credits from the admin."
        )

    return {
        "message": message,
        "tool": tool_id,
        "reason": reason,
        "required_plan": required_plan,
        "required_plan_name": get_plan_name(required_plan),
        "active_plan": normalize_plan_id(plan_id),
        "active_plan_name": get_plan_name(plan_id),
        "team_id": team_id,
        "team_name": team_name,
        "team_role": normalized_role,
        "remaining": remaining,
        "required": required,
        "can_request_team_credits": normalized_role != "admin",
        "can_manage_team_credits": normalized_role == "admin",
    }
