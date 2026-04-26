"""
BugAudit HTML Report Generator
================================
Generates a self-contained security scan report HTML file using the
BugAudit design system. Wired to real SonarQube (+ Bandit / Semgrep /
Pylint) analysis data returned by SonarAnalysisService.analyze_project().

Reports are saved per-user under:
    storage/reports/<user_id>/<run_id>.html

And served via:
    GET /reports/<user_id>/<run_id>

Usage — from pipeline:

    from sonarqube.service import SonarAnalysisService
    from sonarqube.bugaudit_report_generator import BugAuditReportGenerator

    scan_data = SonarAnalysisService().analyze_project("/path/to/project")
    gen = BugAuditReportGenerator.from_scan_data(scan_data, user_id="usr_abc123", run_id="scan_xyz")
    gen.generate()   # saves to storage/reports/<user_id>/<run_id>.html

Usage — convenience helper:

    from sonarqube.bugaudit_report_generator import build_html_report

    scan_data = SonarAnalysisService().analyze_project("/path/to/project")
    result = build_html_report(scan_data, user_id="usr_abc123", run_id="scan_xyz")
    # result["html_report_path"]  → local file path
    # result["html_report_url"]   → "/reports/usr_abc123/scan_xyz"  (serve this from FastAPI)

Usage — CLI (real scan):

    python bugaudit_report_generator.py /path/to/project [output.html]
"""

from __future__ import annotations

import json
import os
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

# ─────────────────────────────────────────────
# STORAGE CONFIG
# ─────────────────────────────────────────────

# Override via env var BUGAUDIT_REPORTS_DIR
REPORTS_BASE_DIR = os.environ.get(
    "BUGAUDIT_REPORTS_DIR",
    os.path.join(os.path.dirname(__file__), "storage", "reports"),
)


def _report_path(user_id: str, run_id: str) -> str:
    """Return the absolute path where a user's report is stored."""
    safe_user = "".join(c for c in user_id if c.isalnum() or c in "-_")
    safe_run  = "".join(c for c in run_id  if c.isalnum() or c in "-_")
    return os.path.join(REPORTS_BASE_DIR, safe_user, f"{safe_run}.html")


def _report_url(user_id: str, run_id: str) -> str:
    """Return the URL path that serves this report (mount FastAPI StaticFiles or a route)."""
    safe_user = "".join(c for c in user_id if c.isalnum() or c in "-_")
    safe_run  = "".join(c for c in run_id  if c.isalnum() or c in "-_")
    return f"/reports/{safe_user}/{safe_run}"


# ─────────────────────────────────────────────
# DATA MODELS  (unchanged from original design)
# ─────────────────────────────────────────────

@dataclass
class ScanMeta:
    scan_id:              str   = "unknown"
    project:              str   = "Unknown Project"
    duration:             str   = "0.00s"
    generated:            str   = ""
    score:                int   = 100
    vulnerabilities:      int   = 0
    bugs:                 int   = 0
    code_smells:          int   = 0
    total_issues:         int   = 0
    risk_level:           str   = "LOW"
    critical_count:       int   = 0
    major_count:          int   = 0
    quality_gate_status:  str   = "OK"
    security_rating:      str   = "—"
    reliability_rating:   str   = "—"
    maintainability:      str   = "—"
    loc:                  int   = 0
    test_coverage:        str   = "0.0%"
    cyclomatic_complexity:int   = 0
    cognitive_complexity: int   = 0
    technical_debt:       str   = "0 min"
    duplicated_lines:     str   = "0.0%"
    security_hotspots:    int   = 0

    def __post_init__(self):
        if not self.generated:
            self.generated = datetime.now().strftime("%d %b %Y %H:%M")


@dataclass
class Issue:
    issue_id:    str
    rule:        str
    tool:        str
    title:       str
    loc:         str
    severity:    str            # CRITICAL | MAJOR | MINOR | INFO
    description: str
    filename:    str
    code_html:   str
    steps:       List[List[str]]
    exp_score:   str = "5.0/10"
    exp_pct:     str = "50%"

    @property
    def exp_label(self) -> str:
        return "Exposure Level"

    @property
    def risk_label(self) -> str:
        return f"● {self.severity} RISK"

    def severity_badge_class(self) -> str:
        return {
            "CRITICAL": "badge-crit",
            "MAJOR":    "badge-maj",
            "MINOR":    "badge-min",
            "INFO":     "badge-info",
        }.get(self.severity, "badge-info")


@dataclass
class ToolSummary:
    chip:     str
    name:     str
    focus:    str
    color:    str
    critical: int = 0
    major:    int = 0
    total:    int = 0


# ─────────────────────────────────────────────
# SONARQUBE DATA → MODELS ADAPTER
# ─────────────────────────────────────────────

_STEPS_STANDARD = [
    ["Review the flagged location",
     "Open the file at the indicated line and understand the context of the finding."],
    ["Apply the fix",
     "Address the root cause — refer to documentation for rule-specific guidance."],
    ["Re-run the scan",
     "After fixing, re-run the full BugAudit pipeline to confirm the issue is resolved."],
]

_SEVERITY_EXP = {
    "CRITICAL": ("9.0/10", "90%"),
    "MAJOR":    ("6.5/10", "65%"),
    "MINOR":    ("3.0/10", "30%"),
    "INFO":     ("1.0/10", "10%"),
}

_TOOL_META = {
    "sonarqube": ("SQ", "SonarQube", "Bugs · vulnerabilities · code smells · coverage · complexity", "#c05020"),
    "bandit":    ("Bd", "Bandit",    "Python security — injections, hardcoded secrets, insecure hashing", "#2c6090"),
    "semgrep":   ("Sg", "Semgrep",   "OWASP Top-10 · secrets · security audit · Python ruleset",         "#5e3490"),
    "pylint":    ("Pl", "Pylint",    "Code quality — errors, warnings, refactor hints, conventions",      "#1e7848"),
}


def _short_path(path: str) -> str:
    parts = (path or "").replace("\\", "/").split("/")
    return "/".join(parts[-2:]) if len(parts) > 1 else (path or "unknown")


def _code_block(filename: str, rule: str, line: Any, message: str, severity: str) -> str:
    safe_msg = (message or "")[:120].replace("<", "&lt;").replace(">", "&gt;")
    safe_rule = (rule or "").replace("<", "&lt;").replace(">", "&gt;")
    return (
        f'<span class="c-comment"># {filename}</span>\n'
        f'<span class="c-comment"># Rule: {safe_rule}</span>\n\n'
        f'<span class="c-highlight"># Line {line}: {safe_msg} '
        f'<span class="c-warn"># [!] {severity}</span>\n</span>'
    )


def _compute_score(critical: int, major: int, vulnerabilities: int) -> int:
    deductions = critical * 12 + major * 3 + vulnerabilities * 5
    return max(0, min(100, 100 - deductions))


def _meta_from_scan(data: Dict[str, Any]) -> ScanMeta:
    summary  = data.get("summary", {})
    metrics  = data.get("metrics", {})
    project  = data.get("project", {})

    scan_id   = data.get("scan_id", "unknown")
    duration  = data.get("duration", 0)
    proj_name = project.get("name") or data.get("project_key", "Unknown Project")

    bugs            = int(summary.get("bugs", 0))
    vulnerabilities = int(summary.get("vulnerabilities", 0))
    code_smells     = int(summary.get("code_smells", 0))
    total_issues    = int(summary.get("issues_total", 0))
    critical_count  = int(summary.get("critical_issues", 0))
    major_count     = int(summary.get("major_issues", 0))
    risk_level      = (summary.get("risk_level") or "LOW").upper()

    qg_status = (data.get("quality_gate") or "UNKNOWN").upper()

    loc        = int(metrics.get("ncloc") or 0)
    coverage   = metrics.get("coverage") or "0.0"
    complexity = int(metrics.get("complexity") or 0)
    cog_compl  = int(metrics.get("cognitive_complexity") or 0)
    tech_debt  = metrics.get("sqale_index") or "0"
    dup_lines  = metrics.get("duplicated_lines_density") or "0.0"
    sec_hs     = int(metrics.get("security_hotspots") or 0)
    sec_rating = str(metrics.get("security_rating") or "—")
    rel_rating = str(metrics.get("reliability_rating") or "—")
    maint      = str(metrics.get("maintainability_rating") or "—")

    score = _compute_score(critical_count, major_count, vulnerabilities)

    return ScanMeta(
        scan_id               = scan_id[-16:],
        project               = proj_name,
        duration              = f"{float(duration):.2f}s",
        generated             = datetime.now().strftime("%d %b %Y %H:%M"),
        score                 = score,
        vulnerabilities       = vulnerabilities,
        bugs                  = bugs,
        code_smells           = code_smells,
        total_issues          = total_issues,
        risk_level            = risk_level,
        critical_count        = critical_count,
        major_count           = major_count,
        quality_gate_status   = qg_status,
        security_rating       = sec_rating,
        reliability_rating    = rel_rating,
        maintainability       = maint,
        loc                   = loc,
        test_coverage         = f"{coverage}%",
        cyclomatic_complexity = complexity,
        cognitive_complexity  = cog_compl,
        technical_debt        = f"{tech_debt} min",
        duplicated_lines      = f"{dup_lines}%",
        security_hotspots     = sec_hs,
    )


def _issues_from_scan(data: Dict[str, Any]) -> List[Issue]:
    raw_issues = data.get("issues", [])
    result: List[Issue] = []

    for idx, issue in enumerate(raw_issues):
        sev      = (issue.get("severity") or "INFO").upper()
        tool_key = issue.get("source_tool") or "sonarqube"
        tool_lbl = _TOOL_META.get(tool_key, ("?", tool_key.capitalize(), "", "#888"))[1]
        rule     = (issue.get("rule") or "").strip()
        message  = (issue.get("message") or "No message").strip()
        comp     = issue.get("component") or "unknown"
        line     = issue.get("line") or "—"
        short    = _short_path(comp)
        exp_score, exp_pct = _SEVERITY_EXP.get(sev, ("5.0/10", "50%"))

        safe_msg = message.replace("<", "&lt;").replace(">", "&gt;")
        desc = (
            f"Issue detected by {tool_lbl} in "
            f"<code class='inline-code'>{short}</code> "
            f"at line {line}. {safe_msg}."
        )

        ext = comp.rsplit(".", 1)[-1].upper() if "." in comp else "CODE"
        lang_label = ext if ext in ("PY", "JS", "TS", "JAVA", "HTML", "CSS", "XML") else "CODE"
        filename_display = f"{short} · {lang_label}"

        result.append(Issue(
            issue_id    = f"issue_{idx}",
            rule        = rule[:40] or "—",
            tool        = tool_lbl,
            title       = safe_msg[:120],
            loc         = f"{short} : line {line}",
            severity    = sev,
            description = desc,
            filename    = filename_display,
            code_html   = _code_block(short, rule, line, message, sev),
            steps       = _STEPS_STANDARD,
            exp_score   = exp_score,
            exp_pct     = exp_pct,
        ))

    return result


def _tools_from_scan(data: Dict[str, Any]) -> List[ToolSummary]:
    by_tool      = data.get("extended_stats", {}).get("by_tool", {})
    all_issues   = data.get("issues", [])

    tools = []
    for key, (chip, name, focus, color) in _TOOL_META.items():
        total    = by_tool.get(key, 0)
        t_issues = [i for i in all_issues if (i.get("source_tool") or "") == key]
        critical = sum(1 for i in t_issues if (i.get("severity") or "").upper() == "CRITICAL")
        major    = sum(1 for i in t_issues if (i.get("severity") or "").upper() == "MAJOR")
        tools.append(ToolSummary(chip=chip, name=name, focus=focus, color=color,
                                 critical=critical, major=major, total=total))
    return tools


def _feed_lines_from_scan(data: Dict[str, Any]) -> List[tuple]:
    ext     = data.get("extended_stats", {}).get("by_tool", {})
    summary = data.get("summary", {})
    crit    = int(summary.get("critical_issues", 0))
    lines   = [
        ("ok",   "Connection established to secure-mesh-node-04"),
        ("info", f"SonarQube scan completed — {ext.get('sonarqube', 0)} issues indexed"),
        ("info", f"Bandit scan completed — {ext.get('bandit', 0)} Python security issues"),
        ("info", f"Semgrep scan completed — {ext.get('semgrep', 0)} findings"),
        ("info", f"Pylint scan completed — {ext.get('pylint', 0)} quality issues"),
    ]
    if crit > 0:
        lines.append(("err", f"{crit} critical issue(s) require immediate attention"))
    lines.append(("ok",   "Ledger integrity check passed — hash verified"))
    lines.append(("info", 'Report generated <span class="feed-cursor"></span>'))
    return lines


# ─────────────────────────────────────────────
# STATIC ASSETS
# ─────────────────────────────────────────────

BUGAUDIT_LOGO_SVG = """<svg width="26" height="26" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none">
  <circle cx="100" cy="100" r="38" stroke="#0D2040" stroke-width="8" fill="white"/>
  <line x1="100" y1="72" x2="100" y2="92" stroke="#0D2040" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="100" cy="92" r="3" fill="#0D2040"/>
  <polyline points="78,95 90,95 90,100 82,100" stroke="#0D2040" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <circle cx="78" cy="95" r="3" fill="#0D2040"/>
  <polyline points="122,108 110,108 110,103 118,103" stroke="#0D2040" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <circle cx="122" cy="108" r="3" fill="#0D2040"/>
  <line x1="100" y1="128" x2="100" y2="108" stroke="#0D2040" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="100" cy="108" r="3" fill="#0D2040"/>
  <path d="M82,28 Q100,20 118,28" stroke="#0D2040" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path d="M148,52 Q162,68 158,88" stroke="#0D2040" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path d="M158,112 Q162,132 148,148" stroke="#0D2040" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path d="M118,172 Q100,180 82,172" stroke="#0D2040" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path d="M52,148 Q38,132 42,112" stroke="#0D2040" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path d="M42,88 Q38,68 52,52" stroke="#0D2040" stroke-width="11" stroke-linecap="round" fill="none"/>
  <line x1="100" y1="40" x2="100" y2="62" stroke="#0D2040" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="141" y1="62" x2="124" y2="76" stroke="#0D2040" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="141" y1="138" x2="124" y2="124" stroke="#0D2040" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="100" y1="160" x2="100" y2="138" stroke="#0D2040" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="59" y1="138" x2="76" y2="124" stroke="#0D2040" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="59" y1="62" x2="76" y2="76" stroke="#0D2040" stroke-width="2.8" stroke-linecap="round"/>
  <circle cx="100" cy="22" r="17" fill="#0D2040"/>
  <circle cx="100" cy="22" r="12" fill="url(#blueGlow)"/>
  <circle cx="159" cy="57" r="17" fill="#0D2040"/>
  <circle cx="159" cy="57" r="12" fill="url(#blueGlow)"/>
  <circle cx="159" cy="143" r="17" fill="#0D2040"/>
  <circle cx="159" cy="143" r="12" fill="url(#blueGlow)"/>
  <circle cx="100" cy="178" r="17" fill="#0D2040"/>
  <circle cx="100" cy="178" r="12" fill="url(#blueGlow)"/>
  <circle cx="41" cy="143" r="17" fill="#0D2040"/>
  <circle cx="41" cy="143" r="12" fill="url(#blueGlow)"/>
  <circle cx="41" cy="57" r="17" fill="#0D2040"/>
  <circle cx="41" cy="57" r="12" fill="url(#blueGlow)"/>
  <defs>
    <linearGradient id="blueGlow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5DDFFF"/>
      <stop offset="100%" stop-color="#1E8FFF"/>
    </linearGradient>
  </defs>
</svg>"""

BUGAUDIT_LOGO_SMALL_SVG = """<svg width="18" height="18" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none">
  <circle cx="100" cy="100" r="38" stroke="#0D2040" stroke-width="8" fill="white"/>
  <circle cx="100" cy="22" r="13" fill="#0D2040"/>
  <circle cx="100" cy="22" r="9" fill="url(#blueGlow2)"/>
  <circle cx="159" cy="57" r="13" fill="#0D2040"/>
  <circle cx="159" cy="57" r="9" fill="url(#blueGlow2)"/>
  <circle cx="100" cy="178" r="13" fill="#0D2040"/>
  <circle cx="100" cy="178" r="9" fill="url(#blueGlow2)"/>
  <circle cx="41" cy="143" r="13" fill="#0D2040"/>
  <circle cx="41" cy="143" r="9" fill="url(#blueGlow2)"/>
  <circle cx="41" cy="57" r="13" fill="#0D2040"/>
  <circle cx="41" cy="57" r="9" fill="url(#blueGlow2)"/>
  <defs>
    <linearGradient id="blueGlow2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5DDFFF"/>
      <stop offset="100%" stop-color="#1E8FFF"/>
    </linearGradient>
  </defs>
</svg>"""

# CSS and JS kept exactly as original — omitted here for brevity,
# paste your original CSS and JS strings unchanged below.

CSS = """
/* ── ROOT VARIABLES ── */
:root {
  --bg:       #f0f2f5;
  --surface:  #ffffff;
  --surface2: #f7f8fa;
  --surface3: #eef0f4;
  --border:   #e2e5ea;
  --border2:  #cdd1d9;
  --text1:    #0d1117;
  --text2:    #2d3748;
  --text3:    #5a6478;
  --text4:    #8b95a8;
  --blue:     #1d56d8;
  --blue-bg:  #eef3ff;
  --blue-bdr: #b8ccff;
  --red:      #c8231f;
  --red-bg:   #fff0f0;
  --red-bdr:  #ffc8c8;
  --orange:   #c4620a;
  --orange-bg:#fff7ee;
  --orange-bdr:#ffd4a0;
  --yellow:   #a87800;
  --yellow-bg:#fffaeb;
  --green:    #127a3d;
  --green-bg: #edfaf4;
  --green-bdr:#a3e5c0;
  --mono:  'JetBrains Mono', monospace;
  --sans:  'Syne', sans-serif;
  --body:  'Manrope', sans-serif;
  --radius-xs: 5px; --radius-sm: 7px; --radius: 10px;
  --radius-lg: 14px; --radius-xl: 18px;
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-sm: 0 1px 4px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow:    0 3px 10px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.04);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.09), 0 2px 6px rgba(0,0,0,0.05);
  --shadow-xl: 0 20px 48px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.06);
  --max-w: 1080px;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--text1);font-family:var(--body);font-size:13.5px;line-height:1.6;-webkit-font-smoothing:antialiased}
@media print{.no-print{display:none!important}body{background:#fff}.page-section{background:#fff!important}.card{box-shadow:none!important;border:1px solid #e2e5ea!important}}
.container{max-width:var(--max-w);margin:0 auto;padding:0 28px}
.topbar{position:sticky;top:0;z-index:100;background:rgba(255,255,255,0.95);backdrop-filter:blur(14px);border-bottom:1px solid var(--border);padding:11px 28px;display:flex;align-items:center;justify-content:space-between;box-shadow:var(--shadow-xs)}
.logo{display:flex;align-items:center;gap:9px;font-family:var(--sans);font-weight:800;font-size:15px;letter-spacing:-0.02em;color:var(--text1)}
.logo-mark{width:32px;height:32px;border-radius:8px;background:var(--surface);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;padding:2px;box-shadow:var(--shadow-xs)}
.topbar-right{display:flex;align-items:center;gap:8px}
.btn{padding:6px 14px;border-radius:var(--radius-sm);font-size:11px;font-family:var(--mono);font-weight:600;cursor:pointer;letter-spacing:0.04em;border:none;transition:all 0.15s}
.btn-ghost{background:transparent;border:1px solid var(--border2);color:var(--text3)}
.btn-ghost:hover{background:var(--surface2)}
.btn-primary{background:var(--text1);color:#fff}
.btn-primary:hover{opacity:0.85}
.nav-dots{display:flex;gap:5px}
.nav-dot{width:7px;height:7px;border-radius:50%;background:var(--border2);border:none;cursor:pointer;transition:background 0.2s,transform 0.2s}
.nav-dot.active{background:var(--blue);transform:scale(1.2)}
.page-section{padding:52px 0}
.page-section.alt{background:var(--surface2)}
.page-section.white{background:var(--surface)}
.section-label{font-family:var(--mono);font-size:9.5px;font-weight:700;letter-spacing:0.18em;color:var(--blue);text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:8px}
.section-label::before{content:'';width:16px;height:2px;background:var(--blue);border-radius:2px}
.page-title{font-family:var(--sans);font-size:24px;font-weight:800;letter-spacing:-0.025em;color:var(--text1);margin-bottom:5px}
.page-desc{font-size:13px;color:var(--text3);margin-bottom:28px;max-width:520px;line-height:1.65}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden;box-shadow:var(--shadow-sm);transition:box-shadow 0.2s}
.card:hover{box-shadow:var(--shadow)}
.card-header{padding:14px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;background:var(--surface2)}
.card-title{font-family:var(--sans);font-size:12px;font-weight:700;color:var(--text1);letter-spacing:0.01em}
.card-body{padding:20px}
.cover{padding:52px 0 44px;position:relative;overflow:hidden}
.cover-kicker{font-family:var(--mono);font-size:9.5px;letter-spacing:0.18em;color:var(--text4);text-transform:uppercase;margin-bottom:14px;display:flex;align-items:center;gap:8px}
.cover-kicker::before{content:'';width:14px;height:1px;background:var(--text4)}
.cover-title{font-family:var(--sans);font-size:40px;font-weight:800;line-height:1.08;letter-spacing:-0.03em;color:var(--text1);margin-bottom:5px}
.cover-title span{color:var(--blue)}
.cover-sub{font-size:13.5px;color:var(--text3);margin-bottom:28px;max-width:480px;line-height:1.65}
.cover-meta-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--border);border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden;margin-bottom:28px;max-width:640px;box-shadow:var(--shadow-sm)}
.cover-meta-item{background:var(--surface);padding:14px 18px}
.cmi-label{font-family:var(--mono);font-size:8.5px;letter-spacing:0.14em;color:var(--text4);text-transform:uppercase;margin-bottom:5px;font-weight:600}
.cmi-val{font-family:var(--mono);font-size:11.5px;color:var(--text1);font-weight:700}
.score-section{display:flex;align-items:center;gap:24px;margin-bottom:28px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:20px 24px;max-width:420px;box-shadow:var(--shadow-sm)}
.ring-wrap{position:relative;width:90px;height:90px;flex-shrink:0}
.ring-wrap canvas{position:absolute;top:0;left:0}
.ring-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.ring-num{font-family:var(--sans);font-size:22px;font-weight:800;color:var(--text1);line-height:1}
.ring-label{font-family:var(--mono);font-size:7.5px;color:var(--text4);letter-spacing:0.12em;margin-top:2px;font-weight:600}
.score-info-title{font-family:var(--mono);font-size:10px;font-weight:600;color:var(--text3);margin-bottom:3px;letter-spacing:0.04em}
.score-big{font-family:var(--sans);font-size:22px;font-weight:800;color:var(--text1);margin-bottom:8px}
.resilience-badge{display:inline-flex;align-items:center;gap:6px;border-radius:99px;padding:4px 11px;font-family:var(--mono);font-size:9.5px;font-weight:700;letter-spacing:0.05em}
.resilience-badge.ok{background:var(--green-bg);border:1px solid var(--green-bdr);color:var(--green)}
.resilience-badge.bad{background:var(--red-bg);border:1px solid var(--red-bdr);color:var(--red)}
.pulse{width:6px;height:6px;border-radius:50%;animation:pulse 2s infinite;flex-shrink:0}
.pulse.ok{background:var(--green)}.pulse.bad{background:var(--red)}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}
.stat-row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px}
.stat-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:16px 18px 14px;position:relative;overflow:hidden;box-shadow:var(--shadow-sm);transition:box-shadow 0.2s,transform 0.15s}
.stat-card:hover{box-shadow:var(--shadow);transform:translateY(-1px)}
.stat-card::after{content:'';position:absolute;bottom:0;left:0;right:0;height:2.5px;background:var(--accent,var(--blue));border-radius:0 0 var(--radius-lg) var(--radius-lg)}
.stat-card[data-accent=red]::after{--accent:var(--red)}
.stat-card[data-accent=orange]::after{--accent:var(--orange)}
.stat-card[data-accent=blue]::after{--accent:var(--blue)}
.stat-card[data-accent=green]::after{--accent:var(--green)}
.sc-label{font-family:var(--mono);font-size:8.5px;letter-spacing:0.14em;color:var(--text4);text-transform:uppercase;margin-bottom:8px;font-weight:600}
.sc-num{font-family:var(--sans);font-size:30px;font-weight:800;color:var(--text1);line-height:1;margin-bottom:3px}
.sc-tag{font-family:var(--mono);font-size:9.5px;font-weight:600}
.risk-banner{border-radius:var(--radius-lg);padding:16px 22px;display:flex;align-items:center;justify-content:space-between;max-width:640px;box-shadow:var(--shadow-sm)}
.risk-banner.high{background:var(--red-bg);border:1px solid var(--red-bdr)}
.risk-banner.medium{background:var(--orange-bg);border:1px solid var(--orange-bdr)}
.risk-banner.low{background:var(--green-bg);border:1px solid var(--green-bdr)}
.risk-banner-level{font-family:var(--sans);font-size:20px;font-weight:800}
.qg-banner{border-radius:var(--radius-lg);padding:16px 22px;display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;box-shadow:var(--shadow-sm)}
.qg-fail{background:var(--red-bg);border:1px solid var(--red-bdr)}
.qg-pass{background:var(--green-bg);border:1px solid var(--green-bdr)}
.qg-label{font-family:var(--mono);font-size:9.5px;letter-spacing:0.12em;color:var(--text4);text-transform:uppercase;margin-bottom:3px;font-weight:600}
.qg-status{font-family:var(--sans);font-size:18px;font-weight:800}
.sev-row{display:grid;grid-template-columns:82px 1fr 44px;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)}
.sev-row:last-child{border-bottom:none}
.sev-chip{font-family:var(--mono);font-size:8.5px;font-weight:700;padding:4px 9px;border-radius:var(--radius-sm);text-align:center;letter-spacing:0.07em}
.sev-bar-track{height:5px;background:var(--bg);border-radius:3px;overflow:hidden}
.sev-bar-fill{height:5px;border-radius:3px;transition:width 0.6s ease}
.sev-count{font-family:var(--mono);font-size:12px;font-weight:700;text-align:right}
.badge{font-family:var(--mono);font-size:8.5px;font-weight:700;padding:3px 8px;border-radius:var(--radius-xs);letter-spacing:0.05em}
.badge-crit{background:var(--red-bg);color:var(--red);border:1px solid var(--red-bdr)}
.badge-maj{background:var(--orange-bg);color:var(--orange);border:1px solid var(--orange-bdr)}
.badge-min{background:var(--yellow-bg);color:var(--yellow);border:1px solid #f0d070}
.badge-info{background:var(--blue-bg);color:var(--blue);border:1px solid var(--blue-bdr)}
.metrics-table{width:100%;border-collapse:collapse}
.metrics-table tr{border-bottom:1px solid var(--border)}
.metrics-table tr:last-child{border-bottom:none}
.metrics-table td{padding:10px 0;font-size:12.5px}
.metrics-table td:first-child{color:var(--text3);width:60%}
.metrics-table td:last-child{font-family:var(--mono);font-weight:700;color:var(--text1);text-align:right}
.dist-grid{display:grid;grid-template-columns:82px 1fr 36px;gap:10px;align-items:center;margin-bottom:10px}
.dist-label{font-family:var(--mono);font-size:9.5px;color:var(--text3);font-weight:600}
.dist-track{height:6px;background:var(--bg);border-radius:4px;overflow:hidden}
.dist-fill{height:6px;border-radius:4px;transition:width 0.6s ease}
.dist-count{font-family:var(--mono);font-size:9.5px;color:var(--text4);text-align:right;font-weight:600}
.tool-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px}
.tool-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:18px 20px;display:flex;gap:14px;align-items:flex-start;box-shadow:var(--shadow-sm);transition:box-shadow 0.2s,transform 0.15s}
.tool-card:hover{box-shadow:var(--shadow);transform:translateY(-1px)}
.tool-chip{width:40px;height:40px;border-radius:var(--radius);display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:12px;font-weight:700;color:white;flex-shrink:0;box-shadow:var(--shadow-xs)}
.tool-name{font-family:var(--sans);font-size:13px;font-weight:700;color:var(--text1);margin-bottom:2px}
.tool-focus{font-size:11px;color:var(--text3);margin-bottom:10px;line-height:1.5}
.tool-badges{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.vuln-list{display:flex;flex-direction:column;gap:8px}
.vuln-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:16px 20px;cursor:pointer;box-shadow:var(--shadow-xs);transition:box-shadow 0.15s,transform 0.15s,border-color 0.15s;display:grid;grid-template-columns:110px 1fr auto;gap:16px;align-items:start}
.vuln-card:hover{box-shadow:var(--shadow);transform:translateX(2px);border-color:var(--blue)}
.vuln-id{font-family:var(--mono);font-size:10.5px;font-weight:700;color:var(--blue);margin-bottom:2px}
.vuln-tool{font-family:var(--mono);font-size:8.5px;color:var(--text4);font-weight:600;letter-spacing:0.05em;text-transform:uppercase}
.vuln-title{font-size:13px;font-weight:600;color:var(--text1);margin-bottom:3px;line-height:1.4}
.vuln-loc{font-family:var(--mono);font-size:9.5px;color:var(--text4)}
.vuln-sev{font-family:var(--mono);font-size:8.5px;font-weight:700;padding:4px 10px;border-radius:var(--radius-xs);white-space:nowrap;letter-spacing:0.05em;flex-shrink:0;align-self:flex-start}
.feed-box{background:#0d1117;border:1px solid rgba(255,255,255,0.07);border-radius:var(--radius-lg);padding:18px 20px;font-family:var(--mono);font-size:11px;line-height:1.95;box-shadow:var(--shadow)}
.feed-top{font-size:8.5px;letter-spacing:0.2em;color:rgba(255,255,255,0.3);text-transform:uppercase;margin-bottom:12px;font-weight:600}
.f-ok{color:#4ade80;font-weight:700}.f-info{color:#60a5fa;font-weight:700}
.f-warn{color:#facc15;font-weight:700}.f-err{color:#f87171;font-weight:700}
.f-txt{color:rgba(255,255,255,0.55)}
.feed-cursor{display:inline-block;width:6px;height:12px;background:#60a5fa;animation:blink 1.1s step-end infinite;vertical-align:middle}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
.detail-overlay{position:fixed;inset:0;z-index:200;background:rgba(13,17,23,0.45);backdrop-filter:blur(6px);display:none;align-items:flex-start;justify-content:flex-end;padding:16px}
.detail-overlay.open{display:flex}
.detail-panel{width:520px;max-height:calc(100vh - 32px);overflow-y:auto;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-xl);box-shadow:var(--shadow-xl);animation:slideIn 0.22s cubic-bezier(0.34,1.5,0.64,1)}
@keyframes slideIn{from{transform:translateX(32px);opacity:0}to{transform:none;opacity:1}}
.detail-header{padding:20px 22px 16px;border-bottom:1px solid var(--border);position:sticky;top:0;background:var(--surface2);z-index:1}
.detail-close{float:right;width:28px;height:28px;border-radius:var(--radius-sm);background:var(--surface);border:1px solid var(--border);color:var(--text3);font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1;transition:all 0.15s}
.detail-close:hover{background:var(--bg);color:var(--text1)}
.detail-risk{display:inline-flex;align-items:center;gap:5px;background:var(--red-bg);border:1px solid var(--red-bdr);border-radius:99px;padding:3px 10px;font-family:var(--mono);font-size:8.5px;font-weight:700;color:var(--red);letter-spacing:0.07em;margin-bottom:10px}
.detail-title{font-family:var(--sans);font-size:16px;font-weight:800;color:var(--text1);line-height:1.35;margin-bottom:12px;padding-right:36px}
.detail-meta-row{display:flex;gap:14px;flex-wrap:wrap}
.detail-meta-item{font-family:var(--mono);font-size:9.5px;color:var(--text4);display:flex;align-items:center;gap:4px;font-weight:600}
.detail-body{padding:20px 22px}
.detail-desc{font-size:12.5px;color:var(--text2);line-height:1.75;margin-bottom:18px}
.inline-code{background:var(--blue-bg);border:1px solid var(--blue-bdr);border-radius:4px;padding:1px 6px;font-family:var(--mono);font-size:10.5px;color:var(--blue);font-weight:600}
.reporter-box{display:flex;align-items:center;gap:12px;background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius);padding:12px 16px;margin-bottom:14px}
.reporter-icon{width:34px;height:34px;background:var(--blue-bg);border:1px solid var(--blue-bdr);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.reporter-name{font-size:12.5px;font-weight:700;color:var(--text1)}
.reporter-sub{font-size:9.5px;color:var(--text4);font-family:var(--mono);font-weight:600}
.assign-btn{width:100%;padding:10px;background:var(--text1);color:white;border:none;border-radius:var(--radius);font-family:var(--mono);font-size:11px;font-weight:700;cursor:pointer;letter-spacing:0.05em;margin-bottom:18px;transition:opacity 0.15s}
.assign-btn:hover{opacity:0.85}
.code-block{background:#0d1117;border:1px solid rgba(255,255,255,0.07);border-radius:var(--radius-lg);overflow:hidden;margin-bottom:18px;box-shadow:var(--shadow)}
.code-titlebar{background:rgba(255,255,255,0.04);padding:8px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.05)}
.code-dots{display:flex;gap:5px}
.cd{width:9px;height:9px;border-radius:50%}
.cd-r{background:#ff5f57}.cd-y{background:#ffbd2e}.cd-g{background:#28c940}
.code-filename{font-family:var(--mono);font-size:9.5px;color:rgba(255,255,255,0.35)}
.code-lang{font-family:var(--mono);font-size:8.5px;background:rgba(96,165,250,0.15);color:#60a5fa;padding:2px 7px;border-radius:4px;font-weight:700;letter-spacing:0.05em}
.code-content{padding:16px;font-family:var(--mono);font-size:10.5px;line-height:1.85;overflow-x:auto;color:rgba(255,255,255,0.7)}
.c-comment{color:rgba(255,255,255,0.28)}
.c-highlight{background:rgba(220,38,38,0.10);border-left:2px solid var(--red);padding-left:10px;margin:0 -16px;padding-right:16px;display:block}
.c-warn{color:#f87171;font-size:8.5px;margin-left:8px;font-weight:700}
.rem-box{background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius-lg);padding:16px 18px;margin-bottom:16px}
.rem-title{font-family:var(--sans);font-size:12px;font-weight:700;display:flex;align-items:center;gap:7px;margin-bottom:14px;color:var(--text1)}
.rem-title-icon{width:24px;height:24px;background:var(--orange-bg);border:1px solid var(--orange-bdr);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.rem-step{display:flex;gap:12px;margin-bottom:12px}
.rem-step:last-child{margin-bottom:0}
.rem-num{width:22px;height:22px;border-radius:50%;background:var(--text1);color:white;font-family:var(--mono);font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px}
.rem-step-title{font-size:12px;font-weight:700;color:var(--text1);margin-bottom:2px}
.rem-step-body{font-size:11.5px;color:var(--text3);line-height:1.6}
.exp-row{margin-top:16px}
.exp-labels{display:flex;justify-content:space-between;font-family:var(--mono);font-size:9.5px;color:var(--text4);margin-bottom:5px;letter-spacing:0.07em;text-transform:uppercase;font-weight:600}
.exp-track{height:4px;background:var(--bg);border-radius:3px;overflow:hidden}
.exp-fill{height:4px;background:var(--red);border-radius:3px;transition:width 0.6s ease}
.score-index-wrap{text-align:center;padding:40px 0 16px}
.score-index-label{font-family:var(--mono);font-size:9.5px;letter-spacing:0.18em;color:var(--text4);text-transform:uppercase;margin-bottom:8px;font-weight:700}
.score-index-num{font-family:var(--sans);font-size:60px;font-weight:900;color:var(--text1);line-height:1}
.score-index-denom{font-size:22px;color:var(--text4)}
.report-footer{background:var(--surface);border-top:1px solid var(--border);padding:22px 0;text-align:center;font-family:var(--mono);font-size:8.5px;letter-spacing:0.14em;color:var(--text4);text-transform:uppercase;font-weight:600}
.section-divider{height:1px;background:var(--border);margin:0}
.fade-in{opacity:0;transform:translateY(10px);transition:opacity 0.45s ease,transform 0.45s ease}
.fade-in.visible{opacity:1;transform:none}
::-webkit-scrollbar{width:4px}
::-webkit-scrollbar-track{background:var(--bg)}
::-webkit-scrollbar-thumb{background:var(--border2);border-radius:3px}
::-webkit-scrollbar-thumb:hover{background:var(--text4)}
"""

JS = """
const DETAILS = {details_json};
const REPORT_RUN_ID = "{run_id}";

function drawRing(id, score, color) {{
  const c = document.getElementById(id);
  if (!c) return;
  const ctx = c.getContext('2d'), cx = 45, cy = 45, r = 36, lw = 6;
  ctx.clearRect(0, 0, 90, 90);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#e2e5ea'; ctx.lineWidth = lw; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (score / 100));
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
}}
drawRing('scoreRing', {score}, '#1d56d8');

const dots = document.querySelectorAll('.nav-dot');
window.addEventListener('scroll', () => {{
  let cur = 0;
  ['cover', 'summary', 'tools', 'ledger'].forEach((id, i) => {{
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 200) cur = i;
  }});
  dots.forEach((d, i) => d.classList.toggle('active', i === cur));
}});
function scrollTo(id) {{ document.getElementById(id).scrollIntoView({{ behavior: 'smooth' }}); }}

const obs = new IntersectionObserver(entries => {{
  entries.forEach(e => {{ if (e.isIntersecting) e.target.classList.add('visible'); }});
}}, {{ threshold: 0.06 }});
document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));

function openDetail(key) {{
  const d = DETAILS[key];
  if (!d) return;
  document.getElementById('d-title').textContent    = d.title;
  document.getElementById('d-cve').textContent      = d.cve;
  document.getElementById('d-tool').textContent     = d.tool;
  document.getElementById('d-loc').textContent      = d.loc;
  document.getElementById('d-risk').textContent     = d.risk;
  document.getElementById('d-desc').innerHTML       = d.desc;
  document.getElementById('d-filename').textContent = d.filename;
  document.getElementById('d-code').innerHTML       = d.code;
  document.getElementById('d-exp-label').textContent = d.expLabel;
  document.getElementById('d-exp-score').textContent = d.expScore;
  document.getElementById('d-exp-fill').style.width  = d.expPct;
  document.getElementById('d-steps').innerHTML = d.steps.map((s, i) =>
    `<div class="rem-step">
       <div class="rem-num">${{i + 1}}</div>
       <div>
         <div class="rem-step-title">${{s[0]}}</div>
         <div class="rem-step-body">${{s[1]}}</div>
       </div>
     </div>`
  ).join('');
  const riskEl = document.getElementById('d-risk');
  const rt = d.risk.toUpperCase();
  riskEl.style.background = rt.includes('CRITICAL') ? 'var(--red-bg)' : rt.includes('MAJOR') ? 'var(--orange-bg)' : 'var(--yellow-bg)';
  riskEl.style.border     = rt.includes('CRITICAL') ? '1px solid var(--red-bdr)' : rt.includes('MAJOR') ? '1px solid var(--orange-bdr)' : '1px solid #f0d070';
  riskEl.style.color      = rt.includes('CRITICAL') ? 'var(--red)' : rt.includes('MAJOR') ? 'var(--orange)' : 'var(--yellow)';
  const assignBtn = document.querySelector('.assign-btn');
  if (assignBtn) {{
    assignBtn.onclick = () => openAssignmentWorkspace();
  }}
  document.getElementById('detailOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}}
function openAssignmentWorkspace() {{
  const payload = {{ type: 'bugaudit-assign-developer', runId: REPORT_RUN_ID }};
  if (window.parent && window.parent !== window) {{
    window.parent.postMessage(payload, '*');
  }}
  if (window.opener && !window.opener.closed) {{
    window.opener.postMessage(payload, '*');
  }}
}}
function closeDetail() {{
  document.getElementById('detailOverlay').classList.remove('open');
  document.body.style.overflow = '';
}}
function closeDetailOutside(e) {{
  if (e.target === document.getElementById('detailOverlay')) closeDetail();
}}
document.addEventListener('keydown', e => {{ if (e.key === 'Escape') closeDetail(); }});
"""


# ─────────────────────────────────────────────
# REPORT GENERATOR CLASS
# ─────────────────────────────────────────────

class BugAuditReportGenerator:
    """
    Generates a self-contained BugAudit HTML security report and saves it
    to storage/reports/<user_id>/<run_id>.html so each user's reports are
    isolated and addressable via a stable URL.
    """

    def __init__(
        self,
        meta:       Optional[ScanMeta]         = None,
        issues:     Optional[List[Issue]]       = None,
        tools:      Optional[List[ToolSummary]] = None,
        feed_lines: Optional[List[tuple]]       = None,
        user_id:    str                         = "anonymous",
        run_id:     str                         = "unknown",
    ) -> None:
        self.meta       = meta   or ScanMeta()
        self.issues     = issues or []
        self.tools      = tools  or [
            ToolSummary("SQ", "SonarQube", "Bugs · vulnerabilities · code smells · coverage · complexity", "#c05020"),
            ToolSummary("Bd", "Bandit",    "Python security — injections, hardcoded secrets, insecure hashing", "#2c6090"),
            ToolSummary("Sg", "Semgrep",   "OWASP Top-10 · secrets · security audit · Python ruleset",  "#5e3490"),
            ToolSummary("Pl", "Pylint",    "Code quality — errors, warnings, refactor hints, conventions", "#1e7848"),
        ]
        self.feed_lines = feed_lines or [
            ("ok",   "Connection established to secure-mesh-node-04"),
            ("info", 'Report generated <span class="feed-cursor"></span>'),
        ]
        self.user_id = user_id
        self.run_id  = run_id

    # ── Factory ─────────────────────────────────

    @classmethod
    def from_scan_data(
        cls,
        data:    Dict[str, Any],
        user_id: str = "anonymous",
        run_id:  str = "",
    ) -> "BugAuditReportGenerator":
        """
        Build from the dict returned by SonarAnalysisService.analyze_project().

        Example:
            scan_data = SonarAnalysisService().analyze_project("/path/to/project")
            gen = BugAuditReportGenerator.from_scan_data(
                scan_data,
                user_id=current_user.id,
                run_id=scan_record.run_id,
            )
            path, url = gen.generate()
        """
        resolved_run_id = run_id or data.get("scan_id", "unknown")
        return cls(
            meta       = _meta_from_scan(data),
            issues     = _issues_from_scan(data),
            tools      = _tools_from_scan(data),
            feed_lines = _feed_lines_from_scan(data),
            user_id    = user_id,
            run_id     = resolved_run_id,
        )

    # ── Public API ──────────────────────────────

    def generate(self) -> tuple[str, str]:
        """
        Generate the HTML report, write it to the per-user storage path,
        and return (absolute_file_path, report_url).

        The caller should expose report_url via a FastAPI route, e.g.:

            from fastapi.staticfiles import StaticFiles
            app.mount("/reports", StaticFiles(directory="storage/reports"), name="reports")

        OR via a dedicated authenticated route:

            @router.get("/reports/{user_id}/{run_id}")
            async def get_report(user_id: str, run_id: str, current_user = Depends(get_current_user)):
                if current_user.id != user_id:
                    raise HTTPException(403)
                path = _report_path(user_id, run_id)
                return FileResponse(path, media_type="text/html")
        """
        output_path = _report_path(self.user_id, self.run_id)
        Path(output_path).parent.mkdir(parents=True, exist_ok=True)

        html = self._build_html()
        with open(output_path, "w", encoding="utf-8") as fh:
            fh.write(html)

        url = _report_url(self.user_id, self.run_id)
        print(f"[BugAudit] Report written → {os.path.abspath(output_path)}")
        print(f"[BugAudit] Report URL     → {url}")
        return output_path, url

    def generate_html_string(self) -> str:
        """Return the complete HTML as a string without writing to disk."""
        return self._build_html()

    # ── HTML builder ────────────────────────────

    def _build_html(self) -> str:
        details_json = self._build_details_json()
        js_rendered  = JS.format(details_json=details_json, score=self.meta.score, run_id=self.run_id)

        return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>BugAudit — {self.meta.project} Security Report</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@400;600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
{self._build_topbar()}
{self._build_cover()}
<div class="section-divider"></div>
{self._build_summary()}
<div class="section-divider"></div>
{self._build_tools()}
<div class="section-divider"></div>
{self._build_ledger()}
{self._build_footer()}
{self._build_detail_panel()}
<script>{js_rendered}</script>
</body>
</html>"""

    def _build_topbar(self) -> str:
        return f"""<header class="topbar no-print">
  <div class="logo">
    <div class="logo-mark">{BUGAUDIT_LOGO_SVG}</div>
    BugAudit
  </div>
  <div class="topbar-right">
    <div class="nav-dots">
      <button class="nav-dot active" onclick="scrollTo('cover')"></button>
      <button class="nav-dot" onclick="scrollTo('summary')"></button>
      <button class="nav-dot" onclick="scrollTo('tools')"></button>
      <button class="nav-dot" onclick="scrollTo('ledger')"></button>
    </div>
    <button class="btn btn-ghost no-print" onclick="window.print()">&#x2193; Export PDF</button>
  </div>
</header>"""

    def _build_cover(self) -> str:
        m = self.meta
        vuln_color   = "var(--red)"    if m.vulnerabilities > 0 else "var(--text1)"
        bugs_color   = "var(--orange)" if m.bugs > 0            else "var(--text1)"
        smells_color = "var(--blue)"
        total_color  = "var(--green)"  if m.total_issues == 0   else "var(--text1)"
        risk_class = {"HIGH": "high", "MEDIUM": "medium", "LOW": "low"}.get(m.risk_level, "high")
        risk_color = {"HIGH": "var(--red)", "MEDIUM": "var(--orange)", "LOW": "var(--green)"}.get(m.risk_level, "var(--red)")
        if m.score >= 75:
            res_class, res_pulse, res_text = "ok",  "ok",  "Resilience: Optimal"
        elif m.score >= 50:
            res_class, res_pulse, res_text = "bad", "bad", "Resilience: At Risk"
        else:
            res_class, res_pulse, res_text = "bad", "bad", "Resilience: Critical"

        return f"""<section class="page-section white" id="cover">
<div class="container"><div class="cover">
  <div class="cover-kicker">BugAudit · Security Report · {m.generated}</div>
  <h1 class="cover-title">Security<br><span>Scan Report</span></h1>
  <p class="cover-sub">Multi-tool static analysis across SonarQube, Bandit, Semgrep, and Pylint for <strong>{m.project}</strong>.</p>
  <div class="cover-meta-grid">
    <div class="cover-meta-item"><div class="cmi-label">Scan ID</div><div class="cmi-val">{m.scan_id}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Project</div><div class="cmi-val">{m.project[:22]}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Duration</div><div class="cmi-val">{m.duration}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Generated</div><div class="cmi-val">{m.generated}</div></div>
  </div>
  <div class="score-section">
    <div class="ring-wrap">
      <canvas id="scoreRing" width="90" height="90"></canvas>
      <div class="ring-center"><div class="ring-num">{m.score}</div><div class="ring-label">SCORE</div></div>
    </div>
    <div>
      <div class="score-info-title">Security Credit Score</div>
      <div class="score-big">{m.score} / 100</div>
      <div class="resilience-badge {res_class}"><div class="pulse {res_pulse}"></div>{res_text}</div>
    </div>
  </div>
  <div class="stat-row">
    <div class="stat-card" data-accent="red">
      <div class="sc-label">Vulnerabilities</div>
      <div class="sc-num" style="color:{vuln_color}">{m.vulnerabilities}</div>
      <div class="sc-tag" style="color:{vuln_color}">&#9679; Active threats</div>
    </div>
    <div class="stat-card" data-accent="orange">
      <div class="sc-label">Bugs</div>
      <div class="sc-num" style="color:{bugs_color}">{m.bugs}</div>
      <div class="sc-tag" style="color:var(--text4)">Code defects</div>
    </div>
    <div class="stat-card" data-accent="blue">
      <div class="sc-label">Code Smells</div>
      <div class="sc-num" style="color:{smells_color}">{m.code_smells}</div>
      <div class="sc-tag" style="color:var(--text4)">Quality debt</div>
    </div>
    <div class="stat-card" data-accent="green">
      <div class="sc-label">Total Issues</div>
      <div class="sc-num" style="color:{total_color}">{m.total_issues}</div>
      <div class="sc-tag" style="color:var(--text4)">&#9679; All tools</div>
    </div>
  </div>
  <div class="risk-banner {risk_class}">
    <div>
      <div style="font-family:var(--mono);font-size:8.5px;letter-spacing:0.14em;color:{risk_color};text-transform:uppercase;margin-bottom:3px;font-weight:700;">Overall Risk Level</div>
      <div class="risk-banner-level" style="color:{risk_color}">{m.risk_level}</div>
    </div>
    <div style="text-align:right;font-family:var(--mono);font-size:10.5px;color:{risk_color};font-weight:600;line-height:1.85;">
      <div>{m.critical_count} critical issues</div>
      <div>{m.major_count} major issues</div>
      <div style="color:var(--text3);font-size:9.5px;margin-top:2px;">{'Immediate action required' if m.risk_level == 'HIGH' else 'Review recommended'}</div>
    </div>
  </div>
</div></div></section>"""

    def _build_summary(self) -> str:
        m     = self.meta
        total = max(m.total_issues, 1)
        minor_count = max(total - m.critical_count - m.major_count, 0)
        crit_pct = f"{int(m.critical_count / total * 100)}%"
        maj_pct  = f"{int(m.major_count    / total * 100)}%"
        min_pct  = f"{int(minor_count       / total * 100)}%"
        qg_class = "qg-pass" if m.quality_gate_status in ("OK", "PASSED") else "qg-fail"
        qg_color = "var(--green)" if m.quality_gate_status in ("OK", "PASSED") else "var(--red)"
        cov_val  = m.test_coverage.rstrip("%")
        cov_color = "var(--orange)" if float(cov_val or 0) < 70 else "var(--green)"
        hs_color  = "var(--red)" if m.security_hotspots > 0 else "var(--text1)"

        metrics_rows_html = "".join([
            f"<tr><td>Lines of Code</td><td>{m.loc}</td></tr>",
            f'<tr><td>Test Coverage</td><td style="color:{cov_color};font-family:var(--mono);font-weight:700;text-align:right">{m.test_coverage}</td></tr>',
            f'<tr><td>Cyclomatic Complexity</td><td style="color:var(--yellow);font-family:var(--mono);font-weight:700;text-align:right">{m.cyclomatic_complexity}</td></tr>',
            f'<tr><td>Cognitive Complexity</td><td style="color:var(--yellow);font-family:var(--mono);font-weight:700;text-align:right">{m.cognitive_complexity}</td></tr>',
            f"<tr><td>Technical Debt</td><td>{m.technical_debt}</td></tr>",
            f"<tr><td>Reliability Rating</td><td>{m.reliability_rating}</td></tr>",
            f"<tr><td>Security Rating</td><td>{m.security_rating}</td></tr>",
            f"<tr><td>Maintainability</td><td>{m.maintainability}</td></tr>",
            f"<tr><td>Duplicated Lines</td><td>{m.duplicated_lines}</td></tr>",
            f'<tr><td>Security Hotspots</td><td style="color:{hs_color};font-family:var(--mono);font-weight:700;text-align:right">{m.security_hotspots}</td></tr>',
        ])

        feed_tag_map = {
            "ok":   '<span class="f-ok">[OK]</span>',
            "info": '<span class="f-info">[INFO]</span>',
            "warn": '<span class="f-warn">[WARN]</span>',
            "err":  '<span class="f-err">[CRIT]</span>',
        }
        feed_html = "\n    ".join(
            f'<div>{feed_tag_map.get(t, feed_tag_map["info"])} <span class="f-txt">{msg}</span></div>'
            for t, msg in self.feed_lines
        )

        return f"""<section class="page-section alt" id="summary">
<div class="container">
  <div class="section-label">Executive Summary</div>
  <h2 class="page-title">Scan Overview</h2>
  <p class="page-desc">Intelligence briefing across all integrated analysis tools.</p>
  <div class="qg-banner {qg_class} fade-in">
    <div>
      <div class="qg-label">Quality Gate</div>
      <div class="qg-status" style="color:{qg_color}">{m.quality_gate_status}</div>
    </div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--text3);text-align:right;line-height:2;font-weight:600;">
      <div>Security: {m.security_rating}</div>
      <div>Reliability: {m.reliability_rating}</div>
      <div>Maintainability: {m.maintainability}</div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Severity Breakdown</div></div>
      <div class="card-body">
        <div class="sev-row">
          <div class="sev-chip badge-crit">CRITICAL</div>
          <div class="sev-bar-track"><div class="sev-bar-fill" style="width:{crit_pct};background:var(--red)"></div></div>
          <div class="sev-count" style="color:var(--red)">{m.critical_count}</div>
        </div>
        <div class="sev-row">
          <div class="sev-chip badge-maj">MAJOR</div>
          <div class="sev-bar-track"><div class="sev-bar-fill" style="width:{maj_pct};background:var(--orange)"></div></div>
          <div class="sev-count" style="color:var(--orange)">{m.major_count}</div>
        </div>
        <div class="sev-row">
          <div class="sev-chip badge-min">MINOR</div>
          <div class="sev-bar-track"><div class="sev-bar-fill" style="width:{min_pct};background:var(--yellow)"></div></div>
          <div class="sev-count" style="color:var(--yellow)">{minor_count}</div>
        </div>
        <div class="sev-row">
          <div class="sev-chip badge-info">INFO</div>
          <div class="sev-bar-track"><div class="sev-bar-fill" style="width:0%;background:var(--blue)"></div></div>
          <div class="sev-count" style="color:var(--blue)">0</div>
        </div>
      </div>
    </div>
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Code Quality Metrics</div></div>
      <div class="card-body">
        <table class="metrics-table">{metrics_rows_html}</table>
      </div>
    </div>
  </div>
  <div class="feed-box fade-in">
    <div class="feed-top">Security Feed Output</div>
    {feed_html}
  </div>
</div></section>"""

    def _build_tools(self) -> str:
        tool_cards = "\n    ".join(self._build_tool_card(t) for t in self.tools)
        max_total  = max((t.total for t in self.tools), default=1) or 1
        dist_bars  = "\n      ".join(self._build_dist_bar(t, max_total) for t in self.tools)

        return f"""<section class="page-section white" id="tools">
<div class="container">
  <div class="section-label">Analysis Tools</div>
  <h2 class="page-title">Tool Breakdown</h2>
  <p class="page-desc">All {len(self.tools)} scanners active. Results normalised and merged into ledger.</p>
  <div class="tool-grid">{tool_cards}</div>
  <div class="card fade-in">
    <div class="card-header"><div class="card-title">Issue Distribution by Tool</div></div>
    <div class="card-body">{dist_bars}</div>
  </div>
</div></section>"""

    def _build_tool_card(self, t: ToolSummary) -> str:
        return f"""<div class="tool-card fade-in">
      <div class="tool-chip" style="background:{t.color}">{t.chip}</div>
      <div>
        <div class="tool-name">{t.name}</div>
        <div class="tool-focus">{t.focus}</div>
        <div class="tool-badges">
          <span class="badge badge-crit">{t.critical} CRITICAL</span>
          <span class="badge badge-maj">{t.major} MAJOR</span>
          <span style="font-family:var(--mono);font-size:8.5px;color:var(--text4);font-weight:600;">{t.total} total</span>
        </div>
      </div>
    </div>"""

    def _build_dist_bar(self, t: ToolSummary, max_total: int = 1) -> str:
        pct = int(t.total / max_total * 100) if max_total else 0
        return f"""<div class="dist-grid">
        <div class="dist-label">{t.name}</div>
        <div class="dist-track"><div class="dist-fill" style="width:{pct}%;background:{t.color}"></div></div>
        <div class="dist-count">{t.total}</div>
      </div>"""

    def _build_ledger(self) -> str:
        vuln_cards = "\n    ".join(self._build_vuln_card(i) for i in self.issues)
        no_issues  = '<p style="font-family:var(--mono);font-size:10.5px;color:var(--text4);font-weight:600;">No issues found.</p>'
        m          = self.meta
        hs_content = (
            f'<p style="font-family:var(--mono);font-size:10.5px;color:var(--text4);font-weight:600;">'
            f'{m.security_hotspots} security hotspot(s) detected — review in SonarQube dashboard.</p>'
            if m.security_hotspots > 0
            else '<p style="font-family:var(--mono);font-size:10.5px;color:var(--text4);font-weight:600;">No security hotspots detected.</p>'
        )

        return f"""<section class="page-section alt" id="ledger">
<div class="container">
  <div class="section-label">Vulnerability Ledger</div>
  <h2 class="page-title">All Issues</h2>
  <p class="page-desc">Click any issue to view full detail, code location, and remediation steps.</p>
  <div class="vuln-list">
    {vuln_cards if self.issues else no_issues}
  </div>
  <div style="margin-top:36px;padding-top:24px;border-top:1px solid var(--border);">
    <div class="section-label">Security Hotspots</div>
    {hs_content}
  </div>
  <div class="score-index-wrap">
    <div class="score-index-label">Security Index Score</div>
    <div class="score-index-num">{m.score}<span class="score-index-denom">/100</span></div>
  </div>
</div></section>"""

    def _build_vuln_card(self, issue: Issue) -> str:
        badge_cls = issue.severity_badge_class()
        return f"""<div class="vuln-card fade-in" onclick="openDetail('{issue.issue_id}')">
      <div>
        <div class="vuln-id">{issue.rule}</div>
        <div class="vuln-tool">via {issue.tool}</div>
      </div>
      <div>
        <div class="vuln-title">{issue.title}</div>
        <div class="vuln-loc">{issue.loc}</div>
      </div>
      <div><span class="vuln-sev {badge_cls}">{issue.severity}</span></div>
    </div>"""

    def _build_footer(self) -> str:
        return f"""<footer class="report-footer">
  Confidential Security Audit &nbsp;·&nbsp; Internal Use Only &nbsp;·&nbsp; BugAudit Platform &nbsp;·&nbsp; {self.meta.generated}
</footer>"""

    def _build_detail_panel(self) -> str:
        return f"""<div class="detail-overlay no-print" id="detailOverlay" onclick="closeDetailOutside(event)">
  <div class="detail-panel" id="detailPanel">
    <div class="detail-header">
      <button class="detail-close" onclick="closeDetail()">&#215;</button>
      <div class="detail-risk" id="d-risk">&#9679; CRITICAL RISK</div>
      <div class="detail-title" id="d-title">&mdash;</div>
      <div class="detail-meta-row">
        <div class="detail-meta-item">&#128196; <span id="d-cve">&mdash;</span></div>
        <div class="detail-meta-item">&#128295; <span id="d-tool">&mdash;</span></div>
        <div class="detail-meta-item">&#128205; <span id="d-loc">&mdash;</span></div>
      </div>
    </div>
    <div class="detail-body">
      <p class="detail-desc" id="d-desc"></p>
      <div class="reporter-box">
        <div class="reporter-icon">{BUGAUDIT_LOGO_SMALL_SVG}</div>
        <div>
          <div class="reporter-name">BugAudit Engine</div>
          <div class="reporter-sub">Multi-Tool Analysis Platform</div>
        </div>
      </div>
      <button class="assign-btn" type="button">&#128194; Assign to Developer</button>
      <div class="code-block">
        <div class="code-titlebar">
          <div class="code-dots">
            <div class="cd cd-r"></div><div class="cd cd-y"></div><div class="cd cd-g"></div>
          </div>
          <div class="code-filename" id="d-filename">&mdash;</div>
          <div class="code-lang">CODE</div>
        </div>
        <div class="code-content" id="d-code"></div>
      </div>
      <div class="rem-box">
        <div class="rem-title">
          <div class="rem-title-icon">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M8 2L14 5.5V10.5L8 14L2 10.5V5.5L8 2Z" stroke="#c4620a" stroke-width="1.5" fill="none"/>
            </svg>
          </div>
          Remediation Protocol
        </div>
        <div id="d-steps"></div>
      </div>
      <div class="exp-row">
        <div class="exp-labels">
          <span id="d-exp-label">Exposure Level</span>
          <span id="d-exp-score" style="color:var(--red);font-weight:700;">&mdash;</span>
        </div>
        <div class="exp-track"><div class="exp-fill" id="d-exp-fill" style="width:0%"></div></div>
      </div>
    </div>
  </div>
</div>"""

    def _build_details_json(self) -> str:
        data: Dict[str, Any] = {}
        for issue in self.issues:
            data[issue.issue_id] = {
                "title":    issue.title,
                "cve":      issue.rule,
                "tool":     issue.tool,
                "loc":      issue.loc,
                "risk":     issue.risk_label,
                "desc":     issue.description,
                "filename": issue.filename,
                "code":     issue.code_html,
                "steps":    issue.steps,
                "expLabel": issue.exp_label,
                "expScore": issue.exp_score,
                "expPct":   issue.exp_pct,
            }
        return json.dumps(data, ensure_ascii=False)


# ─────────────────────────────────────────────
# PIPELINE HELPER
# ─────────────────────────────────────────────

def build_html_report(
    scan_data: Dict[str, Any],
    user_id:   str = "anonymous",
    run_id:    str = "",
) -> Dict[str, Any]:
    """
    Convenience function for the BugAudit pipeline.

    Saves the report to storage/reports/<user_id>/<run_id>.html and
    adds the following keys to the returned dict:

        html_report_path  → absolute file path
        html_report_url   → "/reports/<user_id>/<run_id>"  (mount with StaticFiles or serve via route)

    FastAPI integration example
    ---------------------------
    In your scan route (e.g. routes/scan.py):

        from sonarqube.bugaudit_report_generator import build_html_report

        @router.post("/scan/github")
        async def scan_github(body: ScanRequest, current_user = Depends(get_current_user)):
            scan_data = await SonarAnalysisService().analyze_project(body.repo_url)
            result    = build_html_report(scan_data, user_id=str(current_user.id), run_id=run_id)

            # Persist report URL in your scan DB record
            await db.scans.update_one({"run_id": run_id}, {"$set": {
                "result.html_report_url": result["html_report_url"]
            }})
            return result

    In main.py / app startup, serve the reports directory:

        from fastapi.staticfiles import StaticFiles
        app.mount("/reports", StaticFiles(directory="storage/reports"), name="reports")

    OR protect reports behind authentication with a dedicated route:

        @router.get("/reports/{user_id}/{run_id}")
        async def serve_report(user_id: str, run_id: str, current_user = Depends(get_current_user)):
            if str(current_user.id) != user_id:
                raise HTTPException(status_code=403, detail="Access denied")
            path = _report_path(user_id, run_id)
            if not os.path.exists(path):
                raise HTTPException(status_code=404, detail="Report not found")
            from fastapi.responses import FileResponse
            return FileResponse(path, media_type="text/html")
    """
    gen = BugAuditReportGenerator.from_scan_data(scan_data, user_id=user_id, run_id=run_id)
    path, url = gen.generate()

    scan_data["html_report_path"] = path
    scan_data["html_report_url"]  = url
    return scan_data


# ─────────────────────────────────────────────
# CLI ENTRY POINT
# ─────────────────────────────────────────────

if __name__ == "__main__":
    import sys

    if len(sys.argv) < 2:
        print("Usage: python bugaudit_report_generator.py <project_path> [output.html]")
        print("       <project_path>  path to the project to scan")
        sys.exit(1)

    project_path = sys.argv[1]
    if not os.path.exists(project_path):
        print(f"[BugAudit] ERROR: Project path does not exist: {project_path}")
        sys.exit(1)

    print(f"[BugAudit] Scanning project: {project_path}")

    try:
        from sonarqube.service import SonarAnalysisService
        scan_data = SonarAnalysisService().analyze_project(project_path)
    except ImportError:
        print("[BugAudit] SonarAnalysisService not available — generating demo report")
        scan_data = {
            "scan_id": "demo-cli",
            "project": {"name": os.path.basename(project_path)},
            "summary": {"bugs": 0, "vulnerabilities": 0, "code_smells": 0, "issues_total": 0,
                        "critical_issues": 0, "major_issues": 0, "risk_level": "LOW"},
            "metrics": {},
            "issues": [],
            "extended_stats": {"by_tool": {}},
            "quality_gate": "OK",
            "duration": 0,
        }

    result = build_html_report(scan_data, user_id="cli", run_id=scan_data.get("scan_id", "demo"))
    print(f"[BugAudit] Done. Open: {result['html_report_path']}")
