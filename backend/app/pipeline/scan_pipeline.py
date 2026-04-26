from app.engines.security.service import run_security_scan
from app.engines.sonarqube.report_builder import build_html_report
from app.engines.sonarqube.service import analyze_project


def run_full_scan(project_path: str, user_id: str = "anonymous", run_id: str = ""):
    sonar_data = analyze_project(project_path)

    report_meta = build_html_report(sonar_data, user_id=user_id, run_id=run_id or sonar_data.get("scan_id", "scan"))

    return {
        "status": "completed",
        "engine": "codescan",
        "scan_id": sonar_data.get("scan_id"),
        "project_key": sonar_data.get("project_key"),
        "project": sonar_data.get("project", {}),
        "duration": sonar_data.get("duration"),
        "summary": sonar_data.get("summary", {}),
        "metrics": sonar_data.get("metrics", {}),
        "hotspots": sonar_data.get("hotspots", []),
        "issues": sonar_data.get("issues", []),
        "extended_stats": sonar_data.get("extended_stats", {}),
        "tool_results": sonar_data.get("tool_results", {}),
        "report": {
            "available": bool(report_meta.get("html_report_url")),
            "html_report_path": report_meta.get("html_report_path"),
            "html_report_url": report_meta.get("html_report_url"),
            "protected_report_url": f"/scan/{run_id}/report" if run_id else None,
        },
    }


def run_pipeline_scan(
    project_path: str,
    user_id: str = "anonymous",
    run_id: str = "",
    engine: str = "codescan",
):
    normalized_engine = "security" if str(engine or "").lower() == "security" else "codescan"
    if normalized_engine == "security":
        return run_security_scan(project_path, user_id=user_id, run_id=run_id)
    return run_full_scan(project_path, user_id=user_id, run_id=run_id)
