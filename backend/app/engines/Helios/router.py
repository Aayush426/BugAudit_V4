from __future__ import annotations

from datetime import datetime
from html import escape
from typing import Any
import uuid
from pathlib import Path

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

from app.credit_utils import apply_bucket_spend, get_bucket_balance
from app.database import get_db
from app.engines.Helios import HeliosInput, HeliosIssue, HeliosReport, get_helios_service
from app.engines.Helios.report import generate_helios_report
from app.plan_access import build_team_credit_error, require_tool_access
from app.security import get_current_user
from app.services.notifications import create_notification
from app.team_utils import compute_member_usage, get_active_plan_snapshot, get_team_for_user, get_user_teams, normalize_member_allocation

router = APIRouter()
HELIOS_BASE_COST = 35
HELIOS_REPORT_ROOT = Path(__file__).resolve().parent / "storage" / "reports"


def _new_helios_run_id() -> str:
    return f"HELIOS-{uuid.uuid4().hex[:10].upper()}"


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


class AnalyzeRequest(BaseModel):
    audit_id: str | None = None
    project_name: str | None = None
    source_run_id: str | None = None
    source_type: str = "scan"
    credit_source: str = "personal"
    team_id: str | None = None
    vulnerabilities: list[dict[str, Any]] = Field(default_factory=list)
    coverage: dict[str, Any] = Field(default_factory=dict)
    hotspots: list[dict[str, Any]] = Field(default_factory=list)


def _estimate_cost(body: AnalyzeRequest) -> int:
    issue_count = len(body.vulnerabilities or [])
    hotspot_count = len(body.hotspots or [])
    return HELIOS_BASE_COST + min(120, issue_count * 4 + hotspot_count * 2)


async def _load_accessible_scan(db, run_id: str, current_user: dict) -> dict | None:
    user_id = str(current_user["_id"])
    scan = await db.scans.find_one({"run_id": run_id, "user_id": user_id})
    if scan:
        return scan
    user_teams = await get_user_teams(db, current_user)
    team_ids = [str(team["_id"]) for team in user_teams]
    if team_ids:
        return await db.scans.find_one({"run_id": run_id, "team_id": {"$in": team_ids}})
    return None


async def _load_accessible_performance_run(db, run_id: str, current_user: dict) -> dict | None:
    user_id = str(current_user["_id"])
    run = await db.performance_runs.find_one({"run_id": run_id, "user_id": user_id})
    if run:
        return run
    user_teams = await get_user_teams(db, current_user)
    team_ids = [str(team["_id"]) for team in user_teams]
    if team_ids:
        return await db.performance_runs.find_one({"run_id": run_id, "team_id": {"$in": team_ids}})
    return None


def _extract_scan_vulnerabilities(scan: dict | None) -> list[dict[str, Any]]:
    result = (scan or {}).get("result") or {}
    found: list[dict[str, Any]] = []

    def walk(value: Any) -> None:
        if isinstance(value, list):
            dict_items = [item for item in value if isinstance(item, dict)]
            if dict_items and any(
                any(key in item for key in ("severity", "message", "description", "rule", "file", "component", "package", "id"))
                for item in dict_items
            ):
                found.extend(dict_items)
                return
            for item in value:
                walk(item)
        elif isinstance(value, dict):
            for child in value.values():
                walk(child)

    walk(result)
    seen = set()
    unique: list[dict[str, Any]] = []
    for item in found:
        key = str(item.get("key") or item.get("id") or item.get("rule") or item.get("message") or item.get("description") or item)
        if key in seen:
            continue
        seen.add(key)
        unique.append(item)
    return unique[:80]


def _extract_performance_findings(run: dict | None) -> list[dict[str, Any]]:
    metrics = (run or {}).get("metrics") or {}
    findings: list[dict[str, Any]] = []

    def add_finding(title: str, severity: str, description: str, *, metric: str, value: Any, fix: str, payload: str = "") -> None:
        findings.append(
            {
                "title": title,
                "severity": severity,
                "description": description,
                "message": description,
                "component": metric,
                "tool": "JMeter",
                "engine": "performance",
                "payload": payload,
                "fix": fix,
                "value": value,
            }
        )

    error_rate = float(metrics.get("error_rate") or 0)
    p95_latency = float(metrics.get("p95_latency_ms") or 0)
    avg_latency = float(metrics.get("avg_response_time_ms") or 0)
    throughput = float(metrics.get("throughput_req_per_sec") or 0)
    apdex = float(metrics.get("apdex_t_500ms") or 0)

    if error_rate > 5:
        add_finding(
            "Elevated error rate under load",
            "high",
            f"The run recorded an error rate of {error_rate:.2f}%, which indicates stability issues during load.",
            metric="error_rate",
            value=error_rate,
            fix="Inspect failing requests, validate upstream dependencies, and rerun the same profile after remediation.",
        )
    elif error_rate > 1:
        add_finding(
            "Error budget exceeded",
            "medium",
            f"The run exceeded the 1% error-rate target and finished at {error_rate:.2f}%.",
            metric="error_rate",
            value=error_rate,
            fix="Review failing endpoints and tune timeout, retry, and validation behavior before scaling traffic.",
        )

    if p95_latency > 1500:
        add_finding(
            "P95 latency is critically high",
            "high",
            f"P95 latency reached {p95_latency:.0f} ms, which will be visible to end users.",
            metric="p95_latency_ms",
            value=p95_latency,
            fix="Profile the slowest endpoint, reduce payload size, and optimize the hottest code path or query.",
        )
    elif p95_latency > 800:
        add_finding(
            "P95 latency above target",
            "medium",
            f"P95 latency was {p95_latency:.0f} ms, above the expected 800 ms threshold.",
            metric="p95_latency_ms",
            value=p95_latency,
            fix="Investigate slow endpoints, cache high-traffic reads, and compare this run against the baseline profile.",
        )

    if throughput > 0 and throughput < 5:
        add_finding(
            "Throughput below expected baseline",
            "medium",
            f"Observed throughput was {throughput:.2f} req/s, which suggests the service is not scaling efficiently.",
            metric="throughput_req_per_sec",
            value=throughput,
            fix="Check worker concurrency, database saturation, and third-party latency before increasing load.",
        )

    if apdex and apdex < 0.85:
        add_finding(
            "User experience score below target",
            "medium",
            f"Apdex dropped to {apdex:.2f}, showing a degraded user-perceived experience for this run.",
            metric="apdex_t_500ms",
            value=apdex,
            fix="Reduce tail latency for the busiest endpoints and align alerting with your target response budget.",
        )

    label_summary = metrics.get("label_summary") or []
    for item in label_summary[:5]:
        label = str(item.get("label") or "Endpoint")
        label_p95 = float(item.get("p95_ms") or item.get("p95_latency_ms") or 0)
        label_errors = float(item.get("error_rate") or 0)
        if label_errors <= 1 and label_p95 <= 1000:
            continue
        findings.append(
            {
                "title": f"Endpoint hotspot: {label}",
                "severity": "high" if label_errors > 5 or label_p95 > 1800 else "medium",
                "description": (
                    f"{label} is a hotspot with p95 latency {label_p95:.0f} ms and error rate {label_errors:.2f}%."
                    if label_p95 or label_errors
                    else f"{label} surfaced as a hotspot in the performance summary."
                ),
                "message": f"Performance hotspot detected for {label}",
                "component": label,
                "tool": "JMeter",
                "engine": "performance",
                "payload": "",
                "fix": "Focus performance profiling and regression tests on this route before the next production push.",
                "latency_ms": label_p95,
                "error_rate": label_errors,
            }
        )

    if not findings and avg_latency:
        add_finding(
            "Performance baseline captured",
            "info",
            f"The run completed with an average latency of {avg_latency:.0f} ms and no major gate regressions.",
            metric="avg_response_time_ms",
            value=avg_latency,
            fix="Use this run as a comparison baseline for future Helios insights.",
        )

    return findings[:40]


def _extract_performance_hotspots(run: dict | None) -> list[dict[str, Any]]:
    metrics = (run or {}).get("metrics") or {}
    hotspots: list[dict[str, Any]] = []
    for item in (metrics.get("label_summary") or [])[:10]:
        label = str(item.get("label") or "").strip()
        if not label:
            continue
        p95 = float(item.get("p95_ms") or item.get("p95_latency_ms") or 0)
        avg = float(item.get("avg_ms") or item.get("avg_response_time_ms") or 0)
        error_rate = float(item.get("error_rate") or 0)
        throughput = float(item.get("throughput_req_per_sec") or item.get("throughput") or 0)
        complexity = "high" if p95 > 1500 or error_rate > 5 else "medium" if p95 > 800 or error_rate > 1 else "low"
        hotspots.append(
            {
                "file": label,
                "component": label,
                "complexity": complexity,
                "latency_ms": p95 or avg,
                "error_rate": error_rate,
                "throughput": throughput,
            }
        )
    return hotspots


def _build_performance_coverage(run: dict | None) -> dict[str, Any]:
    metrics = (run or {}).get("metrics") or {}
    quality_gates = metrics.get("quality_gates") or []
    uncovered = []
    for gate in quality_gates:
        if gate.get("passed") is False:
            uncovered.append(str(gate.get("label") or gate.get("id") or "quality gate"))
    return {
        "quality_gates": quality_gates,
        "uncovered_files": uncovered,
        "metrics": {
            "avg_response_time_ms": metrics.get("avg_response_time_ms"),
            "p95_latency_ms": metrics.get("p95_latency_ms"),
            "error_rate": metrics.get("error_rate"),
            "throughput_req_per_sec": metrics.get("throughput_req_per_sec"),
            "apdex_t_500ms": metrics.get("apdex_t_500ms"),
        },
    }


def _get_source_sort_value(item: dict[str, Any]) -> str:
    return str(item.get("finished_at") or item.get("started_at") or item.get("created_at") or "")


def _get_scan_tools_for_source(source_scan: dict | None, source_performance_run: dict | None) -> list[str]:
    if source_performance_run:
        return ["JMeter", "Ollama"]
    engine = str((source_scan or {}).get("engine") or ((source_scan or {}).get("result") or {}).get("engine") or "").lower()
    if engine == "security":
        return ["Snyk", "OSV.dev", "Ollama"]
    return ["SonarQube", "Semgrep", "Bandit", "Pylint", "Ollama"]


def _build_local_report(body: AnalyzeRequest, reason: str = "") -> HeliosReport:
    vulnerabilities = body.vulnerabilities or []
    severity_weight = {"critical": 10, "high": 8, "medium": 5, "low": 2, "info": 1}
    highest = 0
    issues: list[HeliosIssue] = []
    for index, vuln in enumerate(vulnerabilities[:12], start=1):
        severity = str(vuln.get("severity") or vuln.get("level") or "medium").lower()
        highest = max(highest, severity_weight.get(severity, 5))
        title = (
            vuln.get("message")
            or vuln.get("description")
            or vuln.get("title")
            or vuln.get("id")
            or vuln.get("rule")
            or f"Finding {index}"
        )
        location = vuln.get("file") or vuln.get("component") or vuln.get("path") or vuln.get("package") or "reported asset"
        issues.append(
            HeliosIssue(
                issue=str(title),
                severity=severity if severity in {"critical", "high", "medium", "low", "info"} else "medium",
                explanation=f"Helios correlated this finding from {location}. Prioritize it based on severity, exploitability, and ownership.",
                risk_context=f"Source: {location}. Tool: {vuln.get('tool') or vuln.get('engine') or 'BugAudit'}.",
                confidence=0.68,
                test_cases=[
                    {
                        "type": "negative",
                        "description": "Add a regression test that proves the vulnerable path rejects unsafe input or insecure dependency state.",
                        "payload": str(vuln.get("payload") or ""),
                    }
                ],
                fixes=[
                    {
                        "type": "code_change",
                        "description": str(vuln.get("fix") or vuln.get("recommendation") or "Patch the affected code path, update dependencies where relevant, and rerun the audit."),
                    }
                ],
            )
        )
    risk_score = min(10, max(1, highest or (5 if vulnerabilities else 2)))
    actions = [
        "Review critical and high severity findings first.",
        "Assign each fix to the owning team and rerun BugAudit after remediation.",
        "Use the original scan report for raw evidence and exact file references.",
    ]
    if reason:
        actions.append(f"The local fallback report was used because Helios could not complete the LLM analysis: {reason}")
    return HeliosReport(
        summary=(
            f"Helios generated a fallback intelligence report for {body.project_name or body.audit_id or 'this audit'} "
            f"from {len(vulnerabilities)} scan finding(s)."
        ),
        risk_score=risk_score,
        priority_actions=actions,
        issues=issues,
    )


async def _resolve_billing(db, current_user: dict, body: AnalyzeRequest, cost: int) -> tuple[dict | None, dict, str]:
    user_id = str(current_user["_id"])
    source = "team" if str(body.credit_source).lower() == "team" else "personal"
    if source == "team":
        team = await get_team_for_user(db, current_user, body.team_id)
        if not team:
            raise HTTPException(404, "Team not found")
        admin_user_id = str(team.get("admin_user_id") or "")
        if admin_user_id != user_id:
            allocation = normalize_member_allocation((team.get("member_allocations") or {}).get(user_id))
            usage = await compute_member_usage(db, str(team["_id"]), user_id)
            remaining = max(allocation.get("helios", 0) - usage.get("helios", 0), 0)
            if remaining < cost:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        "helios",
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
            if get_bucket_balance(admin_user, "helios") < cost:
                raise HTTPException(
                    403,
                    build_team_credit_error(
                        "helios",
                        team_id=str(team["_id"]),
                        team_name=team.get("name"),
                        team_role="member",
                        remaining=remaining,
                        required=cost,
                        reason="team_budget_required",
                    ),
                )
            return team, admin_user, "team"
        if get_bucket_balance(current_user, "helios") < cost:
            raise HTTPException(
                403,
                build_team_credit_error(
                    "helios",
                    team_id=str(team["_id"]),
                    team_name=team.get("name"),
                    team_role="admin",
                    required=cost,
                    reason="team_budget_required",
                ),
            )
        return team, current_user, "team"

    if get_bucket_balance(current_user, "helios") < cost:
        raise HTTPException(403, f"Not enough Helios credits (Required: {cost})")
    return None, current_user, "personal"


@router.post("/analyze", status_code=status.HTTP_200_OK)
async def analyze(request: AnalyzeRequest, current_user=Depends(get_current_user)) -> dict[str, Any]:
    db = get_db()
    body = request
    plan_snapshot = await get_active_plan_snapshot(db, str(current_user["_id"]))
    if str(body.credit_source or "").lower() != "team":
        require_tool_access(plan_snapshot.get("active_plan"), "helios")
    source_scan = None
    source_performance_run = None
    if body.source_run_id:
        normalized_source_type = str(body.source_type or "scan").lower()
        if normalized_source_type == "performance":
            source_performance_run = await _load_accessible_performance_run(db, body.source_run_id, current_user)
            if not source_performance_run:
                raise HTTPException(404, "Source performance report not found")
            if not body.vulnerabilities:
                body.vulnerabilities = _extract_performance_findings(source_performance_run)
            if not body.coverage:
                body.coverage = _build_performance_coverage(source_performance_run)
            if not body.hotspots:
                body.hotspots = _extract_performance_hotspots(source_performance_run)
            if not body.project_name:
                target_url = (
                    source_performance_run.get("target_url")
                    or (source_performance_run.get("config") or {}).get("target_url")
                    or body.source_run_id
                )
                profile = source_performance_run.get("test_profile") or source_performance_run.get("profile") or "custom"
                body.project_name = f"{target_url} ({profile})"
            if not body.audit_id:
                body.audit_id = body.source_run_id
        else:
            body.source_type = "scan"
            source_scan = await _load_accessible_scan(db, body.source_run_id, current_user)
            if not source_scan:
                raise HTTPException(404, "Source scan not found")
            if not body.vulnerabilities:
                body.vulnerabilities = _extract_scan_vulnerabilities(source_scan)
            if not body.project_name:
                body.project_name = source_scan.get("display_name") or source_scan.get("repo_name") or source_scan.get("file_name")
            if not body.audit_id:
                body.audit_id = body.source_run_id

    cost = _estimate_cost(body)
    team, charged_user, credit_source = await _resolve_billing(db, current_user, body, cost)
    await db.users.update_one({"_id": charged_user["_id"]}, apply_bucket_spend(charged_user, cost, "helios"))

    helios_input = HeliosInput(
        vulnerabilities=body.vulnerabilities,
        coverage=body.coverage,
        hotspots=body.hotspots,
        audit_id=body.audit_id,
        project_name=body.project_name,
    )
    run_id = _new_helios_run_id()
    pending_run_doc = {
        "run_id": run_id,
        "user_id": str(current_user["_id"]),
        "charged_user_id": str(charged_user["_id"]),
        "team_id": str(team["_id"]) if team else None,
        "team_admin_user_id": str(team.get("admin_user_id")) if team else None,
        "source_run_id": body.source_run_id,
        "source_type": "performance" if source_performance_run else "scan",
        "source_engine": (
            "performance"
            if source_performance_run
            else str(source_scan.get("engine") or source_scan.get("result", {}).get("engine") or "codescan") if source_scan
            else "manual"
        ),
        "project_name": body.project_name,
        "audit_id": body.audit_id,
        "status": "running",
        "credits_used": cost,
        "credit_bucket": "helios",
        "credit_source": credit_source,
        "analysis_mode": "queued",
        "degradation_reason": None,
        "analysis_attempts_used": 0,
        "activity": {
            "current_step": "Preparing Helios context",
            "steps": [
                "Preparing Helios context",
                "Loading source report signals",
                "Running primary Ollama analysis",
                "Falling back locally if needed",
                "Rendering Helios report",
            ],
        },
        "report": None,
        "artifacts": {},
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat(),
    }
    await db.helios_runs.insert_one(pending_run_doc)
    helios_result = await get_helios_service().analyze_with_metadata(helios_input)
    run_status = helios_result.status
    analysis_mode = helios_result.mode
    degradation_reason = helios_result.cause
    report = helios_result.report
    if run_status == "failed":
        report = _build_local_report(body, degradation_reason or "Helios could not complete the Ollama run")
        run_status = "degraded"
        analysis_mode = "local_fallback"
    report_payload = report.model_dump() if hasattr(report, "model_dump") else report.dict()
    report_dir = HELIOS_REPORT_ROOT / str(current_user["_id"]) / run_id
    service_health = await get_helios_service().health_check()
    html_report_path = generate_helios_report(
        run_id=run_id,
        report=report_payload,
        config={
            "project_name": body.project_name,
            "audit_id": body.audit_id,
            "triggered_by": str(current_user.get("email") or current_user.get("name") or current_user.get("username") or "BugAudit User"),
            "scan_tools": _get_scan_tools_for_source(source_scan, source_performance_run),
            "model": service_health.get("model", "Helios"),
        },
        raw_input={
            "vulnerabilities": body.vulnerabilities or [],
            "coverage": body.coverage or {},
            "hotspots": body.hotspots or [],
        },
        workspace={"report_dir": str(report_dir)},
    )
    run_doc = {
        "status": run_status,
        "analysis_mode": analysis_mode,
        "degradation_reason": degradation_reason,
        "analysis_attempts_used": helios_result.attempts_used,
        "ollama_timeout_seconds": service_health.get("request_timeout_seconds"),
        "report": report_payload,
        "artifacts": {
            "html_report": html_report_path,
        },
        "activity": {
            "current_step": "Helios report ready",
            "steps": [
                "Preparing Helios context",
                "Loading source report signals",
                "Running primary Ollama analysis",
                "Falling back locally if needed",
                "Rendering Helios report",
                "Helios report ready",
            ],
        },
        "updated_at": datetime.utcnow().isoformat(),
    }
    await db.helios_runs.update_one({"run_id": run_id}, {"$set": run_doc})
    recipients = [str(current_user["_id"])]
    if team and str(team.get("admin_user_id") or "") != str(current_user["_id"]):
        recipients.append(str(team.get("admin_user_id") or ""))
    await create_notification(
        db,
        recipients,
        "helios_completed",
        "Helios analysis completed" if run_status == "completed" else "Helios fallback report ready",
        (
            f"Helios finished {body.project_name or body.audit_id or 'an audit'} using {cost} Helios credits from the {credit_source} wallet."
            if run_status == "completed"
            else f"Helios stored a degraded fallback report for {body.project_name or body.audit_id or 'an audit'}."
        ),
        level="success" if run_status == "completed" else "warning",
        action={"type": "open_helios", "team_id": str(team["_id"]) if team else None, "run_id": run_id},
        meta={
            "team_id": str(team["_id"]) if team else None,
            "source_run_id": body.source_run_id,
            "run_id": run_id,
            "analysis_mode": analysis_mode,
            "degradation_reason": degradation_reason,
        },
    )
    return {
        **report_payload,
        "run_id": run_id,
        "status": run_status,
        "analysis_mode": analysis_mode,
        "degradation_reason": degradation_reason,
        "analysis_attempts_used": helios_result.attempts_used,
        "ollama_timeout_seconds": service_health.get("request_timeout_seconds"),
        "html_report_url": f"/helios/report/html/{run_id}",
        "credit_source": credit_source,
        "credits_used": cost,
        "source_run_id": body.source_run_id,
        "source_type": "performance" if source_performance_run else "scan",
    }


@router.get("/report-sources")
async def report_sources(current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    user_teams = await get_user_teams(db, current_user)
    team_ids = [str(team["_id"]) for team in user_teams]

    scan_query: dict[str, Any] = {"user_id": user_id, "status": "completed"}
    performance_query: dict[str, Any] = {"user_id": user_id, "status": "completed"}
    if team_ids:
        scan_query = {"$or": [scan_query, {"team_id": {"$in": team_ids}, "status": "completed"}]}
        performance_query = {"$or": [performance_query, {"team_id": {"$in": team_ids}, "status": "completed"}]}

    items: list[dict[str, Any]] = []

    async for scan in db.scans.find(scan_query).sort("finished_at", -1).limit(80):
        result = scan.get("result") or {}
        report = result.get("report") if isinstance(result.get("report"), dict) else {}
        has_report = bool(
            scan.get("has_report")
            or report.get("available")
            or result.get("protected_report_url")
            or result.get("html_report_url")
        )
        if not has_report:
            continue
        items.append(
            {
                "report_key": f"scan:{scan.get('run_id')}",
                "source_type": "scan",
                "engine": str(scan.get("engine") or result.get("engine") or result.get("credit_bucket") or "codescan"),
                "run_id": scan.get("run_id"),
                "display_name": scan.get("display_name") or scan.get("repo_name") or scan.get("file_name") or scan.get("run_id"),
                "subtitle": scan.get("source_label") or scan.get("repo_url") or scan.get("file_name") or "",
                "status": scan.get("status"),
                "credits_used": scan.get("credits_used"),
                "credit_source": scan.get("credit_source"),
                "started_at": scan.get("started_at"),
                "finished_at": scan.get("finished_at"),
                "team_id": scan.get("team_id"),
                "report_url": (
                    report.get("protected_report_url")
                    or report.get("html_report_url")
                    or result.get("protected_report_url")
                    or result.get("html_report_url")
                ),
            }
        )

    async for run in db.performance_runs.find(performance_query).sort("finished_at", -1).limit(80):
        artifacts = run.get("artifacts") or {}
        if not artifacts.get("html_report"):
            continue
        target_url = run.get("target_url") or (run.get("config") or {}).get("target_url") or run.get("run_id")
        profile = run.get("test_profile") or run.get("profile") or "custom"
        items.append(
            {
                "report_key": f"performance:{run.get('run_id')}",
                "source_type": "performance",
                "engine": "performance",
                "run_id": run.get("run_id"),
                "display_name": target_url,
                "subtitle": f"{profile} profile",
                "status": run.get("status"),
                "credits_used": run.get("credits_used"),
                "credit_source": run.get("credit_source"),
                "started_at": run.get("started_at"),
                "finished_at": run.get("finished_at"),
                "team_id": run.get("team_id"),
                "report_url": f"/performance/report/html/{run.get('run_id')}",
            }
        )

    items.sort(key=_get_source_sort_value, reverse=True)
    return {"reports": items[:100]}


@router.get("/runs")
async def runs(team_id: str | None = Query(default=None), current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    query: dict[str, Any] = {"user_id": user_id}
    if team_id:
        team = await get_team_for_user(db, current_user, team_id)
        if not team:
            raise HTTPException(404, "Team not found")
        query = {"team_id": str(team["_id"])}
        if str(team.get("admin_user_id") or "") != user_id:
            query["user_id"] = user_id
    cursor = db.helios_runs.find(query).sort("created_at", -1).limit(50)
    items = []
    async for item in cursor:
        item["_id"] = str(item["_id"])
        item["run_id"] = item.get("run_id") or item["_id"]
        item["html_report_url"] = f"/helios/report/html/{item['run_id']}"
        items.append(item)
    return {"runs": items}


@router.get("/health")
async def health():
    return await get_helios_service().health_check()


def _render_helios_html(run: dict[str, Any]) -> str:
    report = run.get("report") or {}
    issues = report.get("issues") or []
    actions = report.get("priority_actions") or []
    project = escape(str(run.get("project_name") or run.get("audit_id") or "Helios Analysis"))
    risk_score = escape(str(report.get("risk_score", "-")))
    summary = escape(str(report.get("summary") or "No summary generated."))
    issue_cards = "\n".join(
        f"""
        <article class="issue">
          <div class="issue-top">
            <h3>{escape(str(issue.get('issue') or 'Finding'))}</h3>
            <span class="severity {escape(str(issue.get('severity') or 'medium')).lower()}">{escape(str(issue.get('severity') or 'medium')).upper()}</span>
          </div>
          <p>{escape(str(issue.get('explanation') or 'No explanation available.'))}</p>
          <div class="context">{escape(str(issue.get('risk_context') or ''))}</div>
          <h4>Recommended fixes</h4>
          <ul>
            {''.join(f"<li>{escape(str(fix.get('description') or fix))}</li>" for fix in (issue.get('fixes') or []))}
          </ul>
          <h4>Validation tests</h4>
          <ul>
            {''.join(f"<li>{escape(str(test.get('description') or test))}</li>" for test in (issue.get('test_cases') or []))}
          </ul>
        </article>
        """
        for issue in issues
    ) or '<div class="empty">No issue-level guidance was generated for this run.</div>'
    action_items = "\n".join(f"<li>{escape(str(action))}</li>" for action in actions) or "<li>Review the original audit report.</li>"
    created_at = escape(str(run.get("created_at") or ""))
    source_run_id = escape(str(run.get("source_run_id") or "Manual input"))
    return f"""
    <!doctype html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Helios Report - {project}</title>
      <style>
        body {{ margin:0; font-family: Inter, Segoe UI, Arial, sans-serif; color:#111827; background:#f5f6fa; }}
        .hero {{ background:#07121b; color:white; padding:42px clamp(20px, 6vw, 72px); }}
        .badge {{ display:inline-flex; border:1px solid rgba(125,251,255,.35); color:#8effff; border-radius:999px; padding:7px 12px; font-size:12px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }}
        h1 {{ font-size:44px; margin:18px 0 10px; letter-spacing:-.03em; }}
        .summary {{ color:#cbd5e1; max-width:900px; line-height:1.7; }}
        main {{ padding:28px clamp(20px, 6vw, 72px); }}
        .grid {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:14px; margin-bottom:20px; }}
        .card,.issue {{ background:white; border:1px solid #e5e7eb; border-radius:18px; padding:18px; box-shadow:0 1px 4px rgba(15,23,42,.05); }}
        .metric {{ color:#0891b2; font-size:30px; font-weight:900; }}
        .muted {{ color:#64748b; font-size:13px; }}
        .issue {{ margin-bottom:14px; }}
        .issue-top {{ display:flex; justify-content:space-between; gap:12px; align-items:flex-start; }}
        h2,h3,h4 {{ margin:0; }}
        h3 {{ font-size:18px; }}
        h4 {{ margin-top:14px; color:#334155; font-size:13px; text-transform:uppercase; letter-spacing:.08em; }}
        p {{ color:#475569; line-height:1.7; }}
        .context {{ background:#ecfeff; color:#0f766e; border:1px solid #a5f3fc; border-radius:12px; padding:10px 12px; font-size:13px; }}
        .severity {{ border-radius:999px; padding:6px 10px; font-size:11px; font-weight:900; background:#f8fafc; color:#475569; }}
        .severity.critical,.severity.high {{ background:#fef2f2; color:#dc2626; }}
        .severity.medium {{ background:#fffbeb; color:#d97706; }}
        .severity.low,.severity.info {{ background:#f0fdf4; color:#16a34a; }}
        li {{ margin:8px 0; color:#475569; }}
        .empty {{ color:#64748b; background:white; border:1px dashed #cbd5e1; border-radius:14px; padding:18px; }}
      </style>
    </head>
    <body>
      <section class="hero">
        <div class="badge">Helios AI Report</div>
        <h1>{project}</h1>
        <div class="summary">{summary}</div>
      </section>
      <main>
        <section class="grid">
          <div class="card"><div class="muted">Risk score</div><div class="metric">{risk_score}/10</div></div>
          <div class="card"><div class="muted">Source audit</div><strong>{source_run_id}</strong></div>
          <div class="card"><div class="muted">Generated</div><strong>{created_at}</strong></div>
        </section>
        <section class="card">
          <h2>Priority actions</h2>
          <ul>{action_items}</ul>
        </section>
        <h2 style="margin:24px 0 14px">Issue guidance</h2>
        {issue_cards}
      </main>
    </body>
    </html>
    """


@router.get("/report/html/{run_id}", response_class=HTMLResponse)
async def html_report(run_id: str, request: Request, current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    run = await db.helios_runs.find_one({"run_id": run_id, "user_id": user_id})
    if not run and ObjectId.is_valid(run_id):
      run = await db.helios_runs.find_one({"_id": ObjectId(run_id), "user_id": user_id})
    if not run:
        user_teams = await get_user_teams(db, current_user)
        team_ids = [str(team["_id"]) for team in user_teams]
        if team_ids:
            run = await db.helios_runs.find_one({"run_id": run_id, "team_id": {"$in": team_ids}})
    if not run:
        raise HTTPException(404, "Helios report not found")
    html_report = Path((run.get("artifacts") or {}).get("html_report") or "")
    if html_report.exists():
        return _html_response(
            html_report.read_text(encoding="utf-8", errors="replace"),
            request,
            filename=f"{run_id}-helios-report.html",
        )
    return _html_response(_render_helios_html(run), request, filename=f"{run_id}-helios-report.html")
