import os
import shutil
import time
import uuid
from collections import Counter
from typing import Any

from app.engines.security.osv_scanner import OSVScanner
from app.engines.security.security_report import generate_security_report
from app.engines.security.synk_scanner import SnykScanner
from app.engines.sonarqube.report_builder import _report_path


_SEVERITY_ORDER = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "UNKNOWN": 4}


def _normalize_risk_level(counts: Counter) -> str:
    if counts.get("CRITICAL", 0) > 0:
        return "CRITICAL"
    if counts.get("HIGH", 0) > 0:
        return "HIGH"
    if counts.get("MEDIUM", 0) > 0:
        return "MEDIUM"
    return "LOW"


def _compute_score(counts: Counter, total_issues: int) -> int:
    deductions = (
        counts.get("CRITICAL", 0) * 12
        + counts.get("HIGH", 0) * 6
        + counts.get("MEDIUM", 0) * 3
        + total_issues * 2
    )
    return max(0, min(100, 100 - deductions))


def _tool_summary(result: dict[str, Any]) -> dict[str, Any]:
    summary = result.get("summary") or {}
    return {
        "status": result.get("status"),
        "issues": len(result.get("issues") or []),
        "error": result.get("error"),
        "summary": summary,
    }


def run_security_scan(project_path: str, user_id: str = "anonymous", run_id: str = "") -> dict[str, Any]:
    start_time = time.time()
    effective_run_id = run_id or f"SEC-{uuid.uuid4().hex[:10].upper()}"

    snyk_result = SnykScanner().scan_project(project_path)
    osv_result = OSVScanner().scan_project(project_path)

    issues = sorted(
        (snyk_result.get("issues") or []) + (osv_result.get("issues") or []),
        key=lambda issue: _SEVERITY_ORDER.get((issue.get("severity") or "UNKNOWN").upper(), 4),
    )
    counts = Counter((issue.get("severity") or "UNKNOWN").upper() for issue in issues)
    risk_level = _normalize_risk_level(counts)
    score = _compute_score(counts, len(issues))
    duration = round(time.time() - start_time, 2)

    report_path = _report_path(user_id, effective_run_id)
    report_dir = os.path.dirname(report_path)
    html_report_path = None
    report_error = None

    try:
        generated_report_path = generate_security_report(
            run_id=effective_run_id,
            project_path=project_path,
            snyk_result=snyk_result,
            osv_result=osv_result,
            workspace={"report_dir": report_dir},
        )
        if os.path.abspath(generated_report_path) != os.path.abspath(report_path):
            shutil.move(generated_report_path, report_path)
        html_report_path = report_path
    except Exception as exc:  # noqa: BLE001
        report_error = str(exc)

    statuses = {str(snyk_result.get("status") or "").lower(), str(osv_result.get("status") or "").lower()}
    if "completed" in statuses:
        overall_status = "completed"
    elif "skipped" in statuses and "failed" not in statuses:
        overall_status = "completed"
    else:
        overall_status = "failed"

    errors = [value for value in (snyk_result.get("error"), osv_result.get("error"), report_error) if value]
    summary = {
        "issues_total": len(issues),
        "critical_issues": counts.get("CRITICAL", 0),
        "high_issues": counts.get("HIGH", 0),
        "major_issues": counts.get("HIGH", 0),
        "medium_issues": counts.get("MEDIUM", 0),
        "low_issues": counts.get("LOW", 0),
        "unknown_issues": counts.get("UNKNOWN", 0),
        "vulnerabilities": len(issues),
        "risk_level": risk_level,
        "score": score,
        "snyk_issues": len(snyk_result.get("issues") or []),
        "osv_issues": len(osv_result.get("issues") or []),
        "dependencies_scanned": (osv_result.get("summary") or {}).get("deps_scanned", 0),
        "tool_failures": len([value for value in (snyk_result.get("error"), osv_result.get("error")) if value]),
    }

    return {
        "status": overall_status,
        "engine": "security",
        "scan_id": effective_run_id,
        "project": {"name": os.path.basename(os.path.normpath(project_path)) or "Security Audit"},
        "duration": duration,
        "score": score,
        "risk_level": risk_level,
        "summary": summary,
        "issues": issues,
        "tool_results": {
            "snyk": _tool_summary(snyk_result),
            "osv": _tool_summary(osv_result),
        },
        "errors": errors,
        "error": "; ".join(errors) if errors and overall_status == "failed" else None,
        "report": {
            "available": bool(html_report_path and os.path.exists(html_report_path)),
            "html_report_path": html_report_path,
            "html_report_url": f"/scan/{effective_run_id}/report" if html_report_path else None,
            "protected_report_url": f"/scan/{effective_run_id}/report" if html_report_path else None,
        },
    }
