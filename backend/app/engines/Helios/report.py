"""
BugAudit — Helios AI Intelligence Report Generator
====================================================
Generates a self-contained HTML report from a HeliosReport output.

Displays everything: risk score, cross-analysis, per-issue explanations,
test cases, fixes, coverage intelligence, hotspot correlation, and priority actions.

Usage:
    from app.engines.helios.report_generator import generate_helios_report
    from app.engines.helios import HeliosReport

    path = generate_helios_report(
        run_id="helios-001",
        report=helios_report_instance,
        config={
            "project_name": "payments-service",
            "audit_id": "audit-20240915-001",
            "triggered_by": "CI/CD Pipeline",
            "scan_tools": ["SonarQube", "Semgrep", "Bandit", "Snyk", "OSV.dev"],
        },
        raw_input={
            "vulnerabilities": [...],
            "coverage": {...},
            "hotspots": [...],
        },
        workspace={"report_dir": "/tmp/bugaudit/reports"},
    )
"""

from __future__ import annotations

import json
import os
from datetime import datetime
from typing import Any


# ─── SVG Assets (reused from BugAudit design system) ─────────────────────────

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
  <line x1="100" y1="40" x2="141" y2="62" stroke="#0D2040" stroke-width="2" stroke-linecap="round"/>
  <line x1="141" y1="62" x2="141" y2="138" stroke="#0D2040" stroke-width="2" stroke-linecap="round"/>
  <line x1="141" y1="138" x2="100" y2="160" stroke="#0D2040" stroke-width="2" stroke-linecap="round"/>
  <line x1="100" y1="160" x2="59" y2="138" stroke="#0D2040" stroke-width="2" stroke-linecap="round"/>
  <line x1="59" y1="138" x2="59" y2="62" stroke="#0D2040" stroke-width="2" stroke-linecap="round"/>
  <line x1="59" y1="62" x2="100" y2="40" stroke="#0D2040" stroke-width="2" stroke-linecap="round"/>
  <circle cx="100" cy="40" r="4" fill="#0D2040"/>
  <circle cx="141" cy="62" r="4" fill="#0D2040"/>
  <circle cx="141" cy="138" r="4" fill="#0D2040"/>
  <circle cx="100" cy="160" r="4" fill="#0D2040"/>
  <circle cx="59" cy="138" r="4" fill="#0D2040"/>
  <circle cx="59" cy="62" r="4" fill="#0D2040"/>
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

HELIOS_ICON_SVG = """<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="12" cy="12" r="4" fill="url(#heliosGrad)"/>
  <line x1="12" y1="2" x2="12" y2="5" stroke="url(#heliosGrad)" stroke-width="2" stroke-linecap="round"/>
  <line x1="12" y1="19" x2="12" y2="22" stroke="url(#heliosGrad)" stroke-width="2" stroke-linecap="round"/>
  <line x1="2" y1="12" x2="5" y2="12" stroke="url(#heliosGrad)" stroke-width="2" stroke-linecap="round"/>
  <line x1="19" y1="12" x2="22" y2="12" stroke="url(#heliosGrad)" stroke-width="2" stroke-linecap="round"/>
  <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" stroke="url(#heliosGrad)" stroke-width="2" stroke-linecap="round"/>
  <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" stroke="url(#heliosGrad)" stroke-width="2" stroke-linecap="round"/>
  <line x1="19.78" y1="4.22" x2="17.66" y2="6.34" stroke="url(#heliosGrad)" stroke-width="2" stroke-linecap="round"/>
  <line x1="6.34" y1="17.66" x2="4.22" y2="19.78" stroke="url(#heliosGrad)" stroke-width="2" stroke-linecap="round"/>
  <defs>
    <linearGradient id="heliosGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#EF4444"/>
    </linearGradient>
  </defs>
</svg>"""


# ─── CSS ─────────────────────────────────────────────────────────────────────

CSS = """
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
  --yellow-bdr:#ffe07a;
  --green:    #127a3d;
  --green-bg: #edfaf4;
  --green-bdr:#a3e5c0;
  --purple:   #6d29e0;
  --purple-bg:#f3eeff;
  --purple-bdr:#c9a8ff;
  --amber:    #b45309;
  --amber-bg: #fffbeb;
  --amber-bdr:#fde68a;
  --helios:   #d97706;
  --helios-bg:#fef3c7;
  --helios-bdr:#fcd34d;

  --mono:  'JetBrains Mono', monospace;
  --sans:  'Syne', sans-serif;
  --body:  'Manrope', sans-serif;

  --radius-xs: 5px;
  --radius-sm: 7px;
  --radius:    10px;
  --radius-lg: 14px;
  --radius-xl: 18px;

  --shadow-xs:  0 1px 2px rgba(0,0,0,0.05);
  --shadow-sm:  0 1px 4px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow:     0 3px 10px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.04);
  --shadow-lg:  0 8px 24px rgba(0,0,0,0.09), 0 2px 6px rgba(0,0,0,0.05);

  --max-w: 1100px;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  background: var(--bg);
  color: var(--text1);
  font-family: var(--body);
  font-size: 13.5px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

@media print {
  .no-print { display: none !important; }
  body { background: #fff; }
  .page-section { background: #fff !important; }
  .card { box-shadow: none !important; border: 1px solid #e2e5ea !important; }
  .issue-card { page-break-inside: avoid; }
}

.container { max-width: var(--max-w); margin: 0 auto; padding: 0 28px; }

/* ── TOPBAR ── */
.topbar {
  position: sticky; top: 0; z-index: 100;
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
  padding: 11px 28px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: var(--shadow-xs);
}
.logo {
  display: flex; align-items: center; gap: 9px;
  font-family: var(--sans); font-weight: 800; font-size: 15px;
  letter-spacing: -0.02em; color: var(--text1);
}
.logo-mark {
  width: 32px; height: 32px; border-radius: 8px;
  background: var(--surface); border: 1px solid var(--border);
  display: flex; align-items: center; justify-content: center;
  padding: 2px; box-shadow: var(--shadow-xs);
}
.logo-sep { color: var(--border2); font-weight: 300; font-size: 18px; }
.helios-badge {
  display: flex; align-items: center; gap: 6px;
  font-family: var(--mono); font-size: 10.5px; font-weight: 700;
  color: var(--helios); letter-spacing: 0.06em;
  background: var(--helios-bg); border: 1px solid var(--helios-bdr);
  border-radius: var(--radius-sm); padding: 4px 10px;
}
.topbar-right { display: flex; align-items: center; gap: 8px; }
.btn {
  padding: 6px 14px; border-radius: var(--radius-sm);
  font-size: 11px; font-family: var(--mono); font-weight: 600;
  cursor: pointer; letter-spacing: 0.04em; border: none; transition: all 0.15s;
}
.btn-ghost { background: transparent; border: 1px solid var(--border2); color: var(--text3); }
.btn-ghost:hover { background: var(--surface2); }
.btn-primary { background: var(--text1); color: #fff; }
.btn-primary:hover { opacity: 0.85; }
.nav-dots { display: flex; gap: 5px; }
.nav-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--border2); border: none; cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}
.nav-dot.active { background: var(--helios); transform: scale(1.2); }

/* ── SECTIONS ── */
.page-section { padding: 52px 0; }
.page-section.alt { background: var(--surface2); }
.page-section.white { background: var(--surface); }
.page-section.dark { background: #0d1117; }
.section-divider { height: 1px; background: var(--border); }

/* ── TYPOGRAPHY ── */
.section-label {
  font-family: var(--mono); font-size: 9.5px; font-weight: 700;
  letter-spacing: 0.18em; color: var(--helios); text-transform: uppercase;
  margin-bottom: 8px; display: flex; align-items: center; gap: 8px;
}
.section-label::before { content: ''; width: 16px; height: 2px; background: var(--helios); border-radius: 2px; }
.section-label.blue { color: var(--blue); }
.section-label.blue::before { background: var(--blue); }
.section-label.red { color: var(--red); }
.section-label.red::before { background: var(--red); }
.section-label.green { color: var(--green); }
.section-label.green::before { background: var(--green); }
.section-label.purple { color: var(--purple); }
.section-label.purple::before { background: var(--purple); }
.page-title { font-family: var(--sans); font-size: 24px; font-weight: 800; letter-spacing: -0.025em; color: var(--text1); margin-bottom: 5px; }
.page-desc { font-size: 13px; color: var(--text3); margin-bottom: 28px; max-width: 560px; line-height: 1.65; }

/* ── CARDS ── */
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm); transition: box-shadow 0.2s; }
.card:hover { box-shadow: var(--shadow); }
.card-header { padding: 14px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: var(--surface2); }
.card-title { font-family: var(--sans); font-size: 12px; font-weight: 700; color: var(--text1); letter-spacing: 0.01em; }
.card-body { padding: 20px; }

/* ── COVER ── */
.cover { padding: 52px 0 44px; position: relative; overflow: hidden; }
.cover::before { content: ''; position: absolute; top: -80px; right: -120px; width: 500px; height: 500px; background: radial-gradient(circle, rgba(217,119,6,0.07) 0%, transparent 70%); pointer-events: none; }
.cover::after  { content: ''; position: absolute; bottom: -40px; left: -60px; width: 300px; height: 300px; background: radial-gradient(circle, rgba(29,86,216,0.04) 0%, transparent 70%); pointer-events: none; }
.cover-kicker { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.18em; color: var(--text4); text-transform: uppercase; margin-bottom: 14px; display: flex; align-items: center; gap: 8px; }
.cover-kicker::before { content: ''; width: 14px; height: 1px; background: var(--text4); }
.cover-title { font-family: var(--sans); font-size: 42px; font-weight: 800; line-height: 1.06; letter-spacing: -0.03em; color: var(--text1); margin-bottom: 5px; }
.cover-title span { color: var(--helios); }
.cover-sub { font-size: 13.5px; color: var(--text3); margin-bottom: 28px; max-width: 520px; line-height: 1.65; }

/* ── COVER META GRID ── */
.cover-meta-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; margin-bottom: 28px; max-width: 820px; box-shadow: var(--shadow-sm); }
.cover-meta-item { background: var(--surface); padding: 14px 18px; }
.cmi-label { font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em; color: var(--text4); text-transform: uppercase; margin-bottom: 5px; font-weight: 600; }
.cmi-val { font-family: var(--mono); font-size: 11.5px; color: var(--text1); font-weight: 700; word-break: break-all; }

/* ── SCORE SECTION ── */
.score-section { display: flex; align-items: center; gap: 24px; margin-bottom: 28px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px 24px; max-width: 460px; box-shadow: var(--shadow-sm); }
.ring-wrap { position: relative; width: 90px; height: 90px; flex-shrink: 0; }
.ring-wrap canvas { position: absolute; top: 0; left: 0; }
.ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ring-num { font-family: var(--sans); font-size: 24px; font-weight: 800; color: var(--text1); line-height: 1; }
.ring-label { font-family: var(--mono); font-size: 7.5px; color: var(--text4); letter-spacing: 0.12em; margin-top: 2px; font-weight: 600; }
.score-info-title { font-family: var(--mono); font-size: 10px; font-weight: 600; color: var(--text3); margin-bottom: 3px; letter-spacing: 0.04em; }
.score-big { font-family: var(--sans); font-size: 26px; font-weight: 800; color: var(--text1); margin-bottom: 8px; }

/* ── STAT ROW ── */
.stat-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px; }
.stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 16px 18px 14px; position: relative; overflow: hidden; box-shadow: var(--shadow-sm); transition: box-shadow 0.2s, transform 0.15s; }
.stat-card:hover { box-shadow: var(--shadow); transform: translateY(-1px); }
.stat-card::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2.5px; background: var(--accent, var(--blue)); border-radius: 0 0 var(--radius-lg) var(--radius-lg); }
.stat-card[data-accent=red]::after    { --accent: var(--red); }
.stat-card[data-accent=orange]::after { --accent: var(--orange); }
.stat-card[data-accent=blue]::after   { --accent: var(--blue); }
.stat-card[data-accent=green]::after  { --accent: var(--green); }
.stat-card[data-accent=purple]::after { --accent: var(--purple); }
.stat-card[data-accent=helios]::after { --accent: var(--helios); }
.sc-label { font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em; color: var(--text4); text-transform: uppercase; margin-bottom: 8px; font-weight: 600; }
.sc-num { font-family: var(--sans); font-size: 28px; font-weight: 800; color: var(--text1); line-height: 1; margin-bottom: 3px; }
.sc-tag { font-family: var(--mono); font-size: 9.5px; font-weight: 600; }

/* ── RISK BANNER ── */
.risk-banner { border-radius: var(--radius-lg); padding: 18px 24px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; box-shadow: var(--shadow-sm); }
.risk-critical { background: var(--red-bg); border: 1px solid var(--red-bdr); }
.risk-high     { background: var(--orange-bg); border: 1px solid var(--orange-bdr); }
.risk-medium   { background: var(--yellow-bg); border: 1px solid var(--yellow-bdr); }
.risk-low      { background: var(--green-bg); border: 1px solid var(--green-bdr); }
.risk-label    { font-family: var(--mono); font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 4px; font-weight: 700; }
.risk-status   { font-family: var(--sans); font-size: 20px; font-weight: 800; }

/* ── SEVERITY CHIPS ── */
.sev-chip {
  font-family: var(--mono); font-size: 8px; font-weight: 700;
  padding: 3px 8px; border-radius: var(--radius-xs);
  text-align: center; letter-spacing: 0.08em; display: inline-block;
}
.sev-critical { background: var(--red-bg);    color: var(--red);    border: 1px solid var(--red-bdr); }
.sev-high     { background: var(--orange-bg); color: var(--orange); border: 1px solid var(--orange-bdr); }
.sev-medium   { background: var(--yellow-bg); color: var(--yellow); border: 1px solid var(--yellow-bdr); }
.sev-low      { background: var(--green-bg);  color: var(--green);  border: 1px solid var(--green-bdr); }
.sev-info     { background: var(--blue-bg);   color: var(--blue);   border: 1px solid var(--blue-bdr); }

/* ── SEV BREAKDOWN BAR ── */
.sev-row { display: grid; grid-template-columns: 88px 1fr 44px; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
.sev-row:last-child { border-bottom: none; }
.sev-bar-track { height: 5px; background: var(--bg); border-radius: 3px; overflow: hidden; }
.sev-bar-fill  { height: 5px; border-radius: 3px; transition: width 0.6s ease; }
.sev-count { font-family: var(--mono); font-size: 12px; font-weight: 700; text-align: right; }

/* ── BADGES ── */
.badge { font-family: var(--mono); font-size: 8.5px; font-weight: 700; padding: 3px 8px; border-radius: var(--radius-xs); letter-spacing: 0.05em; display: inline-block; }
.badge-pass   { background: var(--green-bg);  color: var(--green);  border: 1px solid var(--green-bdr); }
.badge-fail   { background: var(--red-bg);    color: var(--red);    border: 1px solid var(--red-bdr); }
.badge-warn   { background: var(--orange-bg); color: var(--orange); border: 1px solid var(--orange-bdr); }
.badge-info   { background: var(--blue-bg);   color: var(--blue);   border: 1px solid var(--blue-bdr); }
.badge-helios { background: var(--helios-bg); color: var(--helios); border: 1px solid var(--helios-bdr); }
.badge-purple { background: var(--purple-bg); color: var(--purple); border: 1px solid var(--purple-bdr); }

/* ── DIST BAR ── */
.dist-grid { display: grid; grid-template-columns: 160px 1fr 54px; gap: 10px; align-items: center; margin-bottom: 10px; }
.dist-label { font-family: var(--mono); font-size: 9.5px; color: var(--text3); font-weight: 600; }
.dist-track { height: 6px; background: var(--bg); border-radius: 4px; overflow: hidden; }
.dist-fill  { height: 6px; border-radius: 4px; transition: width 0.6s ease; }
.dist-count { font-family: var(--mono); font-size: 9.5px; color: var(--text4); text-align: right; font-weight: 600; }

/* ── METRICS TABLE ── */
.metrics-table { width: 100%; border-collapse: collapse; }
.metrics-table tr { border-bottom: 1px solid var(--border); }
.metrics-table tr:last-child { border-bottom: none; }
.metrics-table td { padding: 10px 0; font-size: 12.5px; }
.metrics-table td:first-child { color: var(--text3); width: 58%; }
.metrics-table td:last-child { font-family: var(--mono); font-weight: 700; color: var(--text1); text-align: right; }

/* ── CFG GRID ── */
.cfg-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
.cfg-item { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 14px 16px; box-shadow: var(--shadow-xs); }
.cfg-key { font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em; color: var(--text4); text-transform: uppercase; margin-bottom: 6px; font-weight: 600; }
.cfg-val { font-family: var(--mono); font-size: 12.5px; color: var(--text1); font-weight: 700; word-break: break-all; }

/* ── ISSUE CARD ── */
.issue-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm); margin-bottom: 16px; transition: box-shadow 0.2s; }
.issue-card:hover { box-shadow: var(--shadow); }
.issue-header { padding: 14px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.issue-header.critical { background: linear-gradient(90deg, #fff5f5 0%, #ffffff 100%); border-left: 3px solid var(--red); }
.issue-header.high     { background: linear-gradient(90deg, #fffaf5 0%, #ffffff 100%); border-left: 3px solid var(--orange); }
.issue-header.medium   { background: linear-gradient(90deg, #fffef0 0%, #ffffff 100%); border-left: 3px solid var(--yellow); }
.issue-header.low      { background: linear-gradient(90deg, #f0fdf6 0%, #ffffff 100%); border-left: 3px solid var(--green); }
.issue-header.info     { background: linear-gradient(90deg, #f0f4ff 0%, #ffffff 100%); border-left: 3px solid var(--blue); }
.issue-num { font-family: var(--mono); font-size: 9px; color: var(--text4); font-weight: 700; background: var(--surface3); border: 1px solid var(--border); border-radius: var(--radius-xs); padding: 2px 7px; }
.issue-title { font-family: var(--sans); font-size: 13px; font-weight: 700; color: var(--text1); flex: 1; min-width: 200px; }
.issue-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.confidence-bar-wrap { display: flex; align-items: center; gap: 8px; }
.confidence-bar-track { width: 60px; height: 4px; background: var(--bg); border-radius: 3px; overflow: hidden; }
.confidence-bar-fill  { height: 4px; border-radius: 3px; }
.confidence-val { font-family: var(--mono); font-size: 8.5px; color: var(--text4); font-weight: 700; }
.issue-body { padding: 20px; }
.issue-section-title {
  font-family: var(--mono); font-size: 8.5px; font-weight: 700;
  letter-spacing: 0.14em; text-transform: uppercase; color: var(--text4);
  margin: 18px 0 10px; display: flex; align-items: center; gap: 8px;
}
.issue-section-title:first-child { margin-top: 0; }
.issue-section-title::before { content: ''; width: 10px; height: 2px; background: currentColor; border-radius: 2px; }
.explanation-block { font-size: 13px; color: var(--text2); line-height: 1.75; background: var(--surface2); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; }
.risk-context-block { font-size: 12px; color: var(--orange); line-height: 1.7; background: var(--orange-bg); border: 1px solid var(--orange-bdr); border-radius: var(--radius); padding: 12px 16px; display: flex; gap: 10px; align-items: flex-start; }
.risk-context-icon { font-size: 14px; flex-shrink: 0; margin-top: 1px; }

/* ── TEST CASES ── */
.test-case-grid { display: flex; flex-direction: column; gap: 8px; }
.test-case { border-radius: var(--radius); overflow: hidden; border: 1px solid var(--border); }
.tc-header { padding: 8px 14px; display: flex; align-items: center; gap: 8px; background: var(--surface2); border-bottom: 1px solid var(--border); }
.tc-type-attack   { color: var(--red);    background: var(--red-bg);    border-color: var(--red-bdr); }
.tc-type-edge     { color: var(--orange); background: var(--orange-bg); border-color: var(--orange-bdr); }
.tc-type-negative { color: var(--blue);   background: var(--blue-bg);   border-color: var(--blue-bdr); }
.tc-badge { font-family: var(--mono); font-size: 8px; font-weight: 700; padding: 2px 7px; border-radius: var(--radius-xs); letter-spacing: 0.08em; border: 1px solid; }
.tc-desc { font-size: 11.5px; color: var(--text2); font-weight: 600; flex: 1; }
.tc-payload { background: #0d1117; padding: 10px 14px; font-family: var(--mono); font-size: 11px; color: #e2e5ea; line-height: 1.5; white-space: pre-wrap; word-break: break-all; }

/* ── FIX BLOCKS ── */
.fix-grid { display: flex; flex-direction: column; gap: 8px; }
.fix-item { border-radius: var(--radius); border: 1px solid var(--border); overflow: hidden; }
.fix-header { padding: 8px 14px; display: flex; align-items: center; gap: 8px; background: var(--surface2); border-bottom: 1px solid var(--border); }
.fix-type-upgrade { background: var(--green-bg); border-color: var(--green-bdr); }
.fix-type-code    { background: var(--blue-bg);  border-color: var(--blue-bdr); }
.fix-type-config  { background: var(--purple-bg);border-color: var(--purple-bdr); }
.fix-badge { font-family: var(--mono); font-size: 8px; font-weight: 700; padding: 2px 7px; border-radius: var(--radius-xs); letter-spacing: 0.08em; border: 1px solid; }
.fix-badge-upgrade { color: var(--green);  background: var(--green-bg);  border-color: var(--green-bdr); }
.fix-badge-code    { color: var(--blue);   background: var(--blue-bg);   border-color: var(--blue-bdr); }
.fix-badge-config  { color: var(--purple); background: var(--purple-bg); border-color: var(--purple-bdr); }
.fix-desc { font-size: 11.5px; color: var(--text2); font-weight: 600; flex: 1; }
.fix-snippet { background: #0d1117; padding: 10px 14px; font-family: var(--mono); font-size: 11px; color: #e2e5ea; line-height: 1.6; white-space: pre-wrap; word-break: break-all; }

/* ── COVERAGE ── */
.coverage-ring-wrap { display: flex; align-items: center; gap: 24px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px 24px; box-shadow: var(--shadow-sm); margin-bottom: 20px; }
.coverage-details { flex: 1; }
.file-list { display: flex; flex-direction: column; gap: 6px; }
.file-item { display: flex; align-items: center; justify-content: space-between; background: var(--surface2); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 8px 14px; font-family: var(--mono); font-size: 10.5px; }
.file-item.critical-file { background: var(--red-bg); border-color: var(--red-bdr); }
.file-item.hotspot-file  { background: var(--orange-bg); border-color: var(--orange-bdr); }
.file-name { color: var(--text1); font-weight: 700; word-break: break-all; }
.file-tags { display: flex; gap: 5px; flex-wrap: wrap; }

/* ── HOTSPOT TABLE ── */
.hotspot-table { width: 100%; border-collapse: collapse; }
.hotspot-table th { background: var(--text1); color: white; font-family: var(--mono); font-size: 8.5px; font-weight: 700; padding: 9px 12px; text-align: left; letter-spacing: 0.08em; }
.hotspot-table td { padding: 9px 12px; font-size: 11.5px; border-bottom: 1px solid var(--border); vertical-align: middle; }
.hotspot-table tr:last-child td { border-bottom: none; }
.hotspot-table tr:nth-child(even) td { background: var(--surface2); }
.hotspot-table td:first-child { font-family: var(--mono); font-weight: 700; color: var(--blue); font-size: 10.5px; word-break: break-all; }

/* ── CROSS ANALYSIS TABLE ── */
.cross-table { width: 100%; border-collapse: collapse; }
.cross-table th { background: #0d1117; color: rgba(255,255,255,0.7); font-family: var(--mono); font-size: 8.5px; font-weight: 700; padding: 9px 14px; text-align: left; letter-spacing: 0.1em; }
.cross-table td { padding: 10px 14px; font-size: 11.5px; border-bottom: 1px solid rgba(255,255,255,0.05); vertical-align: middle; }
.cross-table tr:last-child td { border-bottom: none; }
.cross-table tbody tr { background: #111827; transition: background 0.15s; }
.cross-table tbody tr:hover { background: #1a2233; }
.cross-table td:first-child { font-family: var(--mono); font-size: 10.5px; color: #93c5fd; font-weight: 700; word-break: break-all; }
.cross-indicator { display: flex; gap: 5px; flex-wrap: wrap; }
.ci-dot { width: 8px; height: 8px; border-radius: 50%; }

/* ── PRIORITY ACTIONS ── */
.action-list { display: flex; flex-direction: column; gap: 8px; }
.action-item { display: flex; align-items: flex-start; gap: 12px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 16px; box-shadow: var(--shadow-xs); transition: box-shadow 0.15s; }
.action-item:hover { box-shadow: var(--shadow-sm); }
.action-num { font-family: var(--mono); font-size: 10px; font-weight: 800; color: var(--helios); background: var(--helios-bg); border: 1px solid var(--helios-bdr); border-radius: var(--radius-sm); width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.action-text { font-size: 13px; color: var(--text2); line-height: 1.6; padding-top: 4px; }

/* ── TOOLS SECTION ── */
.tools-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
.tool-chip { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 14px; text-align: center; box-shadow: var(--shadow-xs); }
.tool-name { font-family: var(--mono); font-size: 10.5px; font-weight: 700; color: var(--text1); }
.tool-role { font-family: var(--mono); font-size: 8.5px; color: var(--text4); margin-top: 3px; letter-spacing: 0.06em; }

/* ── FEED BOX ── */
.feed-box { background: #0d1117; border: 1px solid rgba(255,255,255,0.07); border-radius: var(--radius-lg); padding: 18px 20px; font-family: var(--mono); font-size: 11px; line-height: 2; box-shadow: var(--shadow); }
.feed-top { font-size: 8.5px; letter-spacing: 0.2em; color: rgba(255,255,255,0.3); text-transform: uppercase; margin-bottom: 12px; font-weight: 600; }
.f-ok   { color: #4ade80; font-weight: 700; }
.f-info { color: #60a5fa; font-weight: 700; }
.f-warn { color: #facc15; font-weight: 700; }
.f-err  { color: #f87171; font-weight: 700; }
.f-txt  { color: rgba(255,255,255,0.55); }
.f-helios { color: #fbbf24; font-weight: 700; }
.feed-cursor { display: inline-block; width: 6px; height: 12px; background: #fbbf24; animation: blink 1.1s step-end infinite; vertical-align: middle; }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

/* ── PULSE ── */
.pulse { width: 6px; height: 6px; border-radius: 50%; animation: pulse-anim 2s infinite; flex-shrink: 0; display: inline-block; }
.pulse-red    { background: var(--red); }
.pulse-orange { background: var(--orange); }
.pulse-green  { background: var(--green); }
.pulse-helios { background: var(--helios); }
@keyframes pulse-anim { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .4; transform: scale(1.5); } }

/* ── SCORE INDEX ── */
.score-index-wrap { text-align: center; padding: 40px 0 16px; }
.score-index-label { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.18em; color: var(--text4); text-transform: uppercase; margin-bottom: 8px; font-weight: 700; }
.score-index-num { font-family: var(--sans); font-size: 72px; font-weight: 900; color: var(--text1); line-height: 1; }
.score-index-denom { font-size: 28px; color: var(--text4); }

/* ── FOOTER ── */
.report-footer { background: var(--surface); border-top: 1px solid var(--border); padding: 22px 0; text-align: center; font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em; color: var(--text4); text-transform: uppercase; font-weight: 600; }

/* ── FADE-IN ── */
.fade-in { opacity: 0; transform: translateY(10px); transition: opacity 0.45s ease, transform 0.45s ease; }
.fade-in.visible { opacity: 1; transform: none; }

/* ── FILTER TABS ── */
.filter-tabs { display: flex; gap: 6px; margin-bottom: 20px; flex-wrap: wrap; }
.filter-tab { font-family: var(--mono); font-size: 9.5px; font-weight: 700; padding: 5px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border2); background: var(--surface); color: var(--text3); cursor: pointer; letter-spacing: 0.05em; transition: all 0.15s; }
.filter-tab:hover { background: var(--surface2); }
.filter-tab.active { background: var(--text1); color: white; border-color: var(--text1); }

::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--text4); }
"""


# ─── Helpers ─────────────────────────────────────────────────────────────────

SEV_ORDER = ["critical", "high", "medium", "low", "info"]

SEV_COLORS = {
    "critical": ("var(--red)",    "#fff0f0", "var(--red-bdr)"),
    "high":     ("var(--orange)", "#fff7ee", "var(--orange-bdr)"),
    "medium":   ("var(--yellow)", "#fffaeb", "var(--yellow-bdr)"),
    "low":      ("var(--green)",  "#edfaf4", "var(--green-bdr)"),
    "info":     ("var(--blue)",   "#eef3ff", "var(--blue-bdr)"),
}

def _risk_level(score: int) -> tuple[str, str]:
    """Return (level_name, css_class) for a 0-10 risk score."""
    if score >= 8: return "CRITICAL", "risk-critical"
    if score >= 6: return "HIGH",     "risk-high"
    if score >= 4: return "MEDIUM",   "risk-medium"
    return "LOW", "risk-low"

def _risk_color(score: int) -> str:
    if score >= 8: return "var(--red)"
    if score >= 6: return "var(--orange)"
    if score >= 4: return "var(--yellow)"
    return "var(--green)"

def _ring_color(score_0_10: int) -> str:
    if score_0_10 >= 7: return "#c8231f"
    if score_0_10 >= 4: return "#c4620a"
    return "#127a3d"

def _sev_count(issues: list[dict], sev: str) -> int:
    return sum(1 for i in issues if i.get("severity", "").lower() == sev)

def _escape(s: str) -> str:
    return (str(s)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;"))

def _json_to_dict(obj: Any) -> dict | list:
    """Convert pydantic model or dict to plain dict."""
    if hasattr(obj, "model_dump"):
        return obj.model_dump()
    if hasattr(obj, "dict"):
        return obj.dict()
    return obj


def _first_present(*values: Any, fallback: str = "") -> str:
    for value in values:
        if isinstance(value, dict):
            nested = _first_present(*value.values(), fallback="")
            if nested:
                return nested
            continue
        if isinstance(value, (list, tuple, set)):
            nested = _first_present(*list(value), fallback="")
            if nested:
                return nested
            continue
        if value is None:
            continue
        text = str(value).strip()
        if text and text.lower() not in {"n/a", "na", "none", "null", "unknown"}:
            return text
    return fallback


def _normalize_tool_name(raw: str) -> str:
    value = str(raw or "").strip()
    if not value:
        return ""
    normalized = value.lower()
    aliases = {
        "osv": "OSV.dev",
        "osv.dev": "OSV.dev",
        "sonar": "SonarQube",
        "sonarqube": "SonarQube",
        "code scene": "CodeScene",
        "codescene": "CodeScene",
        "coverage": "CodeCoverage",
        "codecoverage": "CodeCoverage",
        "github advisory": "GitHub Advisory",
        "github": "GitHub Advisory",
    }
    return aliases.get(normalized, value)


def _extract_vuln_tool(vuln: dict) -> str:
    return _normalize_tool_name(_first_present(
        vuln.get("tool"),
        vuln.get("scanner"),
        vuln.get("engine"),
        vuln.get("provider"),
        vuln.get("source"),
        vuln.get("origin"),
        vuln.get("vendor"),
        vuln.get("rule_source"),
        fallback="",
    ))


def _extract_vuln_id(vuln: dict) -> str:
    identifiers = vuln.get("identifiers") if isinstance(vuln.get("identifiers"), dict) else {}
    return _first_present(
        vuln.get("id"),
        vuln.get("rule_id"),
        vuln.get("rule"),
        vuln.get("vulnerability_id"),
        vuln.get("finding_id"),
        vuln.get("cve"),
        vuln.get("ghsa"),
        vuln.get("cwe"),
        identifiers.get("CVE"),
        identifiers.get("GHSA"),
        identifiers.get("CWE"),
        fallback="N/A",
    )


def _extract_vuln_file(vuln: dict) -> str:
    location = vuln.get("location") if isinstance(vuln.get("location"), dict) else {}
    return _first_present(
        vuln.get("file"),
        vuln.get("path"),
        vuln.get("file_path"),
        vuln.get("target_file"),
        location.get("path"),
        location.get("file"),
        vuln.get("component"),
        vuln.get("package_path"),
        fallback="N/A",
    )


def _extract_vuln_desc(vuln: dict) -> str:
    return _first_present(
        vuln.get("description"),
        vuln.get("message"),
        vuln.get("title"),
        vuln.get("summary"),
        vuln.get("details"),
        vuln.get("issue"),
        fallback="N/A",
    )


def _extract_vuln_package(vuln: dict) -> str:
    package = vuln.get("package") if isinstance(vuln.get("package"), dict) else {}
    return _first_present(
        vuln.get("package"),
        vuln.get("package_name"),
        vuln.get("dependency"),
        vuln.get("module_name"),
        vuln.get("component"),
        vuln.get("purl"),
        package.get("name"),
        fallback="",
    )


def _extract_vuln_fixed(vuln: dict) -> str:
    remediation = vuln.get("remediation") if isinstance(vuln.get("remediation"), dict) else {}
    return _first_present(
        vuln.get("fixed_version"),
        vuln.get("fix_version"),
        vuln.get("patched_version"),
        vuln.get("upgrade_to"),
        remediation.get("fixed_version"),
        remediation.get("version"),
        remediation.get("upgrade_to"),
        fallback="",
    )


def _collect_scan_tools(config: dict, raw_input: dict) -> list[str]:
    configured = config.get("scan_tools")
    if isinstance(configured, list) and configured:
        return configured

    tools: list[str] = []
    seen: set[str] = set()
    for vuln in raw_input.get("vulnerabilities") or []:
        if not isinstance(vuln, dict):
            continue
        tool = _extract_vuln_tool(vuln)
        if tool and tool.lower() not in seen:
            tools.append(tool)
            seen.add(tool.lower())
    return tools or ["SonarQube", "Semgrep", "Bandit", "Snyk", "OSV.dev", "CodeScene"]


# ─── Section Builders ─────────────────────────────────────────────────────────

def _build_tools_grid(tools: list[str]) -> str:
    TOOL_ROLES = {
        "sonarqube": "Code Quality",
        "semgrep":   "Static Security",
        "bandit":    "Python Security",
        "snyk":      "Dependency Vulns",
        "osv.dev":   "Vuln Database",
        "jmeter":    "Performance",
        "codecoverage": "Test Coverage",
        "codescene": "Complexity / Hotspots",
        "ollama":    "Local LLM Engine",
    }
    chips = ""
    for t in tools:
        role = TOOL_ROLES.get(t.lower(), "Scan Tool")
        chips += f"""<div class="tool-chip">
          <div class="tool-name">{_escape(t)}</div>
          <div class="tool-role">{role}</div>
        </div>"""
    return f'<div class="tools-grid fade-in">{chips}</div>'


def _build_severity_breakdown(issues: list[dict], total_vulns: int) -> str:
    rows = ""
    for sev in SEV_ORDER:
        count = _sev_count(issues, sev)
        pct = f"{int(count / max(total_vulns, 1) * 100)}%"
        color, _, _ = SEV_COLORS.get(sev, ("var(--blue)", "", ""))
        rows += f"""<div class="sev-row">
          <div class="sev-chip sev-{sev}">{sev.upper()}</div>
          <div class="sev-bar-track"><div class="sev-bar-fill" style="width:{pct};background:{color}"></div></div>
          <div class="sev-count" style="color:{color}">{count}</div>
        </div>"""
    return rows


def _build_priority_actions(actions: list[str]) -> str:
    if not actions:
        return '<p style="color:var(--text4);font-family:var(--mono);font-size:11px;">No priority actions generated.</p>'
    items = ""
    for i, action in enumerate(actions, 1):
        items += f"""<div class="action-item fade-in">
          <div class="action-num">#{i}</div>
          <div class="action-text">{_escape(action)}</div>
        </div>"""
    return f'<div class="action-list">{items}</div>'


def _build_test_case(tc: dict, idx: int) -> str:
    tc_type = tc.get("type", "edge_case").lower()
    payload = tc.get("payload") or ""
    desc    = _escape(tc.get("description", ""))

    type_map = {
        "attack":    ("ATTACK",    "tc-type-attack",   "tc-badge sev-critical"),
        "edge_case": ("EDGE CASE", "tc-type-edge",     "tc-badge sev-high"),
        "negative":  ("NEGATIVE",  "tc-type-negative", "tc-badge sev-info"),
    }
    label, header_cls, badge_cls = type_map.get(tc_type, ("EDGE CASE", "tc-type-edge", "tc-badge sev-high"))

    payload_html = ""
    if payload:
        payload_html = f'<div class="tc-payload">{_escape(payload)}</div>'

    return f"""<div class="test-case">
      <div class="tc-header {header_cls}">
        <span class="{badge_cls}">{label}</span>
        <span class="tc-desc">{desc}</span>
      </div>
      {payload_html}
    </div>"""


def _build_fix(fix: dict) -> str:
    fix_type = fix.get("type", "code_change").lower()
    desc     = _escape(fix.get("description", ""))
    snippet  = fix.get("snippet") or ""

    type_map = {
        "upgrade":     ("UPGRADE",     "fix-type-upgrade", "fix-badge-upgrade"),
        "code_change": ("CODE CHANGE", "fix-type-code",    "fix-badge-code"),
        "config":      ("CONFIG",      "fix-type-config",  "fix-badge-config"),
    }
    label, header_cls, badge_cls = type_map.get(fix_type, ("CODE CHANGE", "fix-type-code", "fix-badge-code"))

    snippet_html = ""
    if snippet:
        snippet_html = f'<div class="fix-snippet">{_escape(snippet)}</div>'

    return f"""<div class="fix-item">
      <div class="fix-header {header_cls}">
        <span class="fix-badge {badge_cls}">{label}</span>
        <span class="fix-desc">{desc}</span>
      </div>
      {snippet_html}
    </div>"""


def _build_issue_card(issue: dict, idx: int) -> str:
    sev       = issue.get("severity", "info").lower()
    title     = _escape(issue.get("issue", f"Issue #{idx}"))
    explain   = _escape(issue.get("explanation", ""))
    risk_ctx  = _escape(issue.get("risk_context", ""))
    confidence= float(issue.get("confidence", 0.5))
    conf_pct  = f"{int(confidence * 100)}%"
    test_cases= issue.get("test_cases", []) or []
    fixes     = issue.get("fixes", []) or []

    # Confidence colour
    if confidence >= 0.8:  conf_color = "var(--green)"
    elif confidence >= 0.5: conf_color = "var(--orange)"
    else:                   conf_color = "var(--red)"

    # Test cases
    tc_html = ""
    if test_cases:
        tc_items = "".join(_build_test_case(tc, i) for i, tc in enumerate(test_cases))
        tc_html = f"""<div class="issue-section-title">Test Cases ({len(test_cases)})</div>
        <div class="test-case-grid">{tc_items}</div>"""
    else:
        tc_html = """<div class="issue-section-title">Test Cases</div>
        <p style="font-family:var(--mono);font-size:10.5px;color:var(--text4);">No test cases generated.</p>"""

    # Fixes
    fix_html = ""
    if fixes:
        fix_items = "".join(_build_fix(f) for f in fixes)
        fix_html = f"""<div class="issue-section-title">Remediation ({len(fixes)} fix{'es' if len(fixes) != 1 else ''})</div>
        <div class="fix-grid">{fix_items}</div>"""
    else:
        fix_html = """<div class="issue-section-title">Remediation</div>
        <p style="font-family:var(--mono);font-size:10.5px;color:var(--text4);">No fixes generated.</p>"""

    # Risk context
    risk_html = ""
    if risk_ctx:
        risk_html = f"""<div class="issue-section-title">Cross-Analysis Context</div>
        <div class="risk-context-block">
          <div class="risk-context-icon">&#9888;</div>
          <div>{risk_ctx}</div>
        </div>"""

    return f"""<div class="issue-card fade-in" id="issue-{idx}">
      <div class="issue-header {sev}">
        <div class="issue-num">#{idx:02d}</div>
        <div class="issue-title">{title}</div>
        <div class="issue-meta">
          <span class="sev-chip sev-{sev}">{sev.upper()}</span>
          <div class="confidence-bar-wrap">
            <div class="confidence-bar-track">
              <div class="confidence-bar-fill" style="width:{conf_pct};background:{conf_color}"></div>
            </div>
            <span class="confidence-val">{conf_pct} conf.</span>
          </div>
        </div>
      </div>
      <div class="issue-body">
        <div class="issue-section-title">Explanation</div>
        <div class="explanation-block">{explain}</div>
        {risk_html}
        {tc_html}
        {fix_html}
      </div>
    </div>"""


def _build_coverage_section(raw_input: dict, issues: list[dict]) -> str:
    coverage = raw_input.get("coverage") or {}
    if not coverage:
        return '<p style="color:var(--text4);font-family:var(--mono);font-size:11px;">No coverage data provided.</p>'

    pct           = float(coverage.get("percentage", 0))
    uncovered     = coverage.get("uncovered_files") or []
    covered_files = coverage.get("covered_files") or []

    # Files appearing in vulnerabilities
    vuln_files = set()
    for iss in issues:
        # Try to extract file from issue title or risk context
        risk = iss.get("risk_context", "")
        for word in risk.split():
            if "." in word and "/" in word:
                vuln_files.add(word.strip(".,;:\"'"))

    # Hotspot files
    hotspots = raw_input.get("hotspots") or []
    hotspot_files = {h.get("file", "") for h in hotspots}

    ring_color = "#127a3d" if pct >= 70 else ("#c4620a" if pct >= 50 else "#c8231f")
    ring_val   = int(pct)

    # Build uncovered file list
    file_items = ""
    for f in uncovered:
        tags = ""
        extra_cls = ""
        if f in hotspot_files:
            tags  += '<span class="badge badge-warn" style="font-size:7.5px;">HOTSPOT</span>'
            extra_cls = "hotspot-file"
        if f in vuln_files or any(f in str(iss) for iss in issues):
            tags  += '<span class="badge badge-fail" style="font-size:7.5px;">VULNERABLE</span>'
            extra_cls = "critical-file"
        tags += '<span class="badge badge-fail" style="font-size:7.5px;">UNCOVERED</span>'
        file_items += f"""<div class="file-item {extra_cls}">
          <div class="file-name">{_escape(f)}</div>
          <div class="file-tags">{tags}</div>
        </div>"""

    for f in covered_files:
        tags = '<span class="badge badge-pass" style="font-size:7.5px;">COVERED</span>'
        if f in hotspot_files:
            tags += '<span class="badge badge-warn" style="font-size:7.5px;">HOTSPOT</span>'
        file_items += f"""<div class="file-item">
          <div class="file-name">{_escape(f)}</div>
          <div class="file-tags">{tags}</div>
        </div>"""

    uncovered_count = len(uncovered)
    covered_count   = len(covered_files)
    gap_risk = "HIGH" if uncovered_count > 0 and pct < 70 else ("MEDIUM" if pct < 85 else "LOW")
    gap_color = "var(--red)" if gap_risk == "HIGH" else ("var(--orange)" if gap_risk == "MEDIUM" else "var(--green)")

    return f"""
      <div class="coverage-ring-wrap fade-in">
        <div class="ring-wrap" style="width:100px;height:100px;">
          <canvas id="coverageRing" width="100" height="100"></canvas>
          <div class="ring-center">
            <div class="ring-num" style="font-size:20px;">{ring_val}%</div>
            <div class="ring-label">COVERED</div>
          </div>
        </div>
        <div class="coverage-details">
          <div class="cfg-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:0;">
            <div class="cfg-item">
              <div class="cfg-key">Coverage %</div>
              <div class="cfg-val" style="color:{ring_color}">{pct}%</div>
            </div>
            <div class="cfg-item">
              <div class="cfg-key">Uncovered Files</div>
              <div class="cfg-val" style="color:var(--red)">{uncovered_count}</div>
            </div>
            <div class="cfg-item">
              <div class="cfg-key">Covered Files</div>
              <div class="cfg-val" style="color:var(--green)">{covered_count}</div>
            </div>
            <div class="cfg-item">
              <div class="cfg-key">Coverage Gap Risk</div>
              <div class="cfg-val" style="color:{gap_color}">{gap_risk}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="card fade-in">
        <div class="card-header">
          <div class="card-title">File Coverage Map</div>
          <span class="badge {'badge-fail' if uncovered_count > 0 else 'badge-pass'}">{uncovered_count} uncovered</span>
        </div>
        <div class="card-body">
          <div class="file-list">{file_items if file_items else '<p style="color:var(--text4);font-size:11px;font-family:var(--mono);">No file data available.</p>'}</div>
        </div>
      </div>"""


def _build_hotspot_section(raw_input: dict, issues: list[dict]) -> str:
    hotspots = raw_input.get("hotspots") or []
    if not hotspots:
        return '<p style="color:var(--text4);font-family:var(--mono);font-size:11px;">No CodeScene hotspot data provided.</p>'

    # Files appearing in any issue string
    all_issue_text = " ".join(json.dumps(iss) for iss in issues)

    rows = ""
    for hs in hotspots:
        f    = hs.get("file", "")
        comp = hs.get("complexity", "unknown").lower()
        freq = hs.get("change_frequency", hs.get("churn", "N/A"))
        score= hs.get("hotspot_score", hs.get("score", "N/A"))
        tags = ""

        comp_color = {"high": "var(--red)", "medium": "var(--orange)", "low": "var(--green)"}.get(comp, "var(--text3)")
        comp_badge = {"high": "badge-fail", "medium": "badge-warn", "low": "badge-pass"}.get(comp, "badge-info")

        if f in all_issue_text:
            tags += '<span class="badge badge-fail" style="font-size:7.5px;">VULNERABLE</span> '
        if hs.get("complexity", "").lower() == "high":
            tags += '<span class="badge badge-warn" style="font-size:7.5px;">HIGH COMPLEXITY</span> '

        # Check if uncovered
        coverage = raw_input.get("coverage") or {}
        uncovered = coverage.get("uncovered_files") or []
        if f in uncovered:
            tags += '<span class="badge badge-fail" style="font-size:7.5px;">UNCOVERED</span>'

        rows += f"""<tr>
          <td>{_escape(f)}</td>
          <td><span class="badge {comp_badge}">{comp.upper()}</span></td>
          <td style="font-family:var(--mono);font-size:11px;">{freq}</td>
          <td style="font-family:var(--mono);font-size:11px;">{score}</td>
          <td>{tags}</td>
        </tr>"""

    return f"""<div class="card fade-in">
      <div class="card-body" style="padding:0;">
        <table class="hotspot-table">
          <tr>
            <th>File</th>
            <th>Complexity</th>
            <th>Change Freq.</th>
            <th>Hotspot Score</th>
            <th>Risk Flags</th>
          </tr>
          {rows}
        </table>
      </div>
    </div>"""


def _build_cross_analysis_section(raw_input: dict, issues: list[dict]) -> str:
    """
    Build a cross-analysis matrix showing which files appear
    in vulnerabilities, coverage gaps, and hotspots simultaneously.
    """
    hotspots = raw_input.get("hotspots") or []
    coverage = raw_input.get("coverage") or {}
    vulns    = raw_input.get("vulnerabilities") or []

    hotspot_files  = {h.get("file", "") for h in hotspots if h.get("file")}
    uncovered_files= set(coverage.get("uncovered_files") or [])

    vuln_files = set()
    for v in vulns:
        if v.get("file"):
            vuln_files.add(v["file"])

    # Also collect from issue risk contexts
    for iss in issues:
        risk = iss.get("risk_context", "")
        for word in risk.split():
            clean = word.strip(".,;:\"'()")
            if "." in clean and len(clean) > 3:
                vuln_files.add(clean)

    all_files = vuln_files | hotspot_files | uncovered_files
    if not all_files:
        return '<p style="color:var(--text4);font-family:var(--mono);font-size:11px;">Insufficient data for cross-analysis.</p>'

    rows = ""
    for f in sorted(all_files):
        in_vuln      = f in vuln_files
        in_uncovered = f in uncovered_files
        in_hotspot   = f in hotspot_files

        # Priority score: each factor adds weight
        priority_score = sum([in_vuln * 3, in_uncovered * 2, in_hotspot * 2])

        if priority_score >= 7: priority = "CRITICAL"; p_color = "#f87171"
        elif priority_score >= 5: priority = "HIGH";   p_color = "#fb923c"
        elif priority_score >= 3: priority = "MEDIUM"; p_color = "#fbbf24"
        else:                     priority = "LOW";    p_color = "#4ade80"

        vuln_dot = f'<div class="ci-dot" style="background:#f87171;" title="Vulnerable"></div>' if in_vuln else f'<div class="ci-dot" style="background:rgba(255,255,255,0.1);" title="No vulnerability"></div>'
        uncov_dot= f'<div class="ci-dot" style="background:#fb923c;" title="Uncovered"></div>' if in_uncovered else f'<div class="ci-dot" style="background:rgba(255,255,255,0.1);" title="Covered"></div>'
        hot_dot  = f'<div class="ci-dot" style="background:#fbbf24;" title="Hotspot"></div>' if in_hotspot else f'<div class="ci-dot" style="background:rgba(255,255,255,0.1);" title="Not a hotspot"></div>'

        rows += f"""<tr>
          <td>{_escape(f)}</td>
          <td><div class="cross-indicator">{vuln_dot}</div></td>
          <td><div class="cross-indicator">{uncov_dot}</div></td>
          <td><div class="cross-indicator">{hot_dot}</div></td>
          <td style="font-family:var(--mono);font-size:11px;font-weight:700;color:{p_color};">{priority}</td>
        </tr>"""

    legend = """<div style="display:flex;gap:16px;padding:12px 14px;background:rgba(255,255,255,0.04);border-top:1px solid rgba(255,255,255,0.06);">
      <div style="display:flex;align-items:center;gap:6px;font-family:var(--mono);font-size:9px;color:rgba(255,255,255,0.45);">
        <div style="width:8px;height:8px;border-radius:50%;background:#f87171;"></div> VULNERABLE
      </div>
      <div style="display:flex;align-items:center;gap:6px;font-family:var(--mono);font-size:9px;color:rgba(255,255,255,0.45);">
        <div style="width:8px;height:8px;border-radius:50%;background:#fb923c;"></div> UNCOVERED
      </div>
      <div style="display:flex;align-items:center;gap:6px;font-family:var(--mono);font-size:9px;color:rgba(255,255,255,0.45);">
        <div style="width:8px;height:8px;border-radius:50%;background:#fbbf24;"></div> HOTSPOT
      </div>
      <div style="display:flex;align-items:center;gap:6px;font-family:var(--mono);font-size:9px;color:rgba(255,255,255,0.45);">
        <div style="width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,0.1);"></div> NOT PRESENT
      </div>
    </div>"""

    return f"""<div style="background:#0d1117;border:1px solid rgba(255,255,255,0.08);border-radius:var(--radius-lg);overflow:hidden;box-shadow:var(--shadow-lg);" class="fade-in">
      <table class="cross-table" style="width:100%;">
        <tr>
          <th>File</th>
          <th>Vulnerable</th>
          <th>Uncovered</th>
          <th>Hotspot</th>
          <th>Priority</th>
        </tr>
        {rows}
      </table>
      {legend}
    </div>"""


def _build_vuln_raw_section(raw_input: dict) -> str:
    vulns = raw_input.get("vulnerabilities") or []
    if not vulns:
        return '<p style="color:var(--text4);font-family:var(--mono);font-size:11px;">No raw vulnerability data provided.</p>'

    rows = ""
    for v in vulns:
        vid   = _escape(_extract_vuln_id(v))
        tool  = _escape(_extract_vuln_tool(v) or "N/A")
        file_ = _escape(_extract_vuln_file(v))
        sev   = v.get("severity", "info").lower()
        desc  = _escape(_extract_vuln_desc(v))
        pkg   = _escape(_extract_vuln_package(v))
        fixed = _escape(_extract_vuln_fixed(v))
        rows += f"""<tr>
          <td style="font-family:var(--mono);font-size:10px;color:var(--blue);font-weight:700;">{vid}</td>
          <td><span class="badge badge-info" style="font-size:7.5px;">{tool}</span></td>
          <td style="font-family:var(--mono);font-size:10px;">{file_}</td>
          <td><span class="sev-chip sev-{sev}">{sev.upper()}</span></td>
          <td style="font-size:11.5px;color:var(--text2);max-width:300px;">{desc}</td>
          <td style="font-family:var(--mono);font-size:9.5px;color:var(--text4);">{pkg}</td>
          <td style="font-family:var(--mono);font-size:9.5px;color:var(--green);">{fixed}</td>
        </tr>"""

    return f"""<div class="card fade-in">
      <div class="card-body" style="padding:0;overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;min-width:700px;">
          <tr style="background:var(--text1);">
            <th style="color:white;font-family:var(--mono);font-size:8.5px;font-weight:700;padding:9px 12px;text-align:left;letter-spacing:0.08em;">ID</th>
            <th style="color:white;font-family:var(--mono);font-size:8.5px;font-weight:700;padding:9px 12px;text-align:left;letter-spacing:0.08em;">Tool</th>
            <th style="color:white;font-family:var(--mono);font-size:8.5px;font-weight:700;padding:9px 12px;text-align:left;letter-spacing:0.08em;">File</th>
            <th style="color:white;font-family:var(--mono);font-size:8.5px;font-weight:700;padding:9px 12px;text-align:left;letter-spacing:0.08em;">Severity</th>
            <th style="color:white;font-family:var(--mono);font-size:8.5px;font-weight:700;padding:9px 12px;text-align:left;letter-spacing:0.08em;">Description</th>
            <th style="color:white;font-family:var(--mono);font-size:8.5px;font-weight:700;padding:9px 12px;text-align:left;letter-spacing:0.08em;">Package</th>
            <th style="color:white;font-family:var(--mono);font-size:8.5px;font-weight:700;padding:9px 12px;text-align:left;letter-spacing:0.08em;">Fixed Ver.</th>
          </tr>
          {rows}
        </table>
      </div>
    </div>"""


def _build_helios_log(report: dict, run_id: str, config: dict) -> str:
    issues   = report.get("issues", [])
    score    = report.get("risk_score", 5)
    n_crit   = _sev_count(issues, "critical")
    n_high   = _sev_count(issues, "high")
    n_vulns  = len(issues)
    actions  = report.get("priority_actions", [])

    sla_line = f'<div><span class="f-{"err" if score >= 7 else "warn" if score >= 4 else "ok"}">[{"CRITICAL" if score >= 7 else "ELEVATED" if score >= 4 else "OK"}]</span> <span class="f-txt">Risk score: {score}/10 — {n_crit} critical, {n_high} high severity</span></div>'

    action_lines = ""
    for i, a in enumerate(actions[:5], 1):
        action_lines += f'<div><span class="f-helios">[ACTION {i}]</span> <span class="f-txt">{_escape(a)}</span></div>'

    return f"""<div class="feed-box fade-in">
      <div class="feed-top">Helios AI Engine — Analysis Log</div>
      <div><span class="f-helios">[HELIOS]</span> <span class="f-txt">Run ID: {_escape(run_id)} — Project: {_escape(config.get('project_name', 'N/A'))}</span></div>
      <div><span class="f-info">[INIT]</span> <span class="f-txt">Model: {_escape(config.get('model', 'codellama:13b'))} via Ollama</span></div>
      <div><span class="f-info">[SCAN]</span> <span class="f-txt">Vulnerabilities ingested: {len(config.get('scan_tools', []))} tools</span></div>
      <div><span class="f-info">[SCAN]</span> <span class="f-txt">Coverage data processed — hotspot correlation active</span></div>
      <div><span class="f-ok">[PARSE]</span> <span class="f-txt">LLM response validated — {n_vulns} issues extracted</span></div>
      {sla_line}
      {action_lines}
      <div><span class="f-helios">[DONE]</span> <span class="f-txt">Report generated — Awaiting developer review <span class="feed-cursor"></span></span></div>
    </div>"""


# ─── JavaScript ───────────────────────────────────────────────────────────────

JS_TEMPLATE = """
/* ── RINGS ── */
function drawRing(id, val, maxVal, color, w, h) {{
  const c = document.getElementById(id);
  if (!c) return;
  const ctx = c.getContext('2d');
  const cx = w/2, cy = h/2, r = Math.min(w,h)/2 - 6, lw = 6;
  ctx.clearRect(0, 0, w, h);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#e2e5ea'; ctx.lineWidth = lw; ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI/2, -Math.PI/2 + Math.PI*2*(val/maxVal));
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
}}
drawRing('riskRing',     {risk_val},     10,  '{risk_ring_color}',  90, 90);
drawRing('coverageRing', {coverage_val}, 100, '{coverage_color}', 100, 100);

/* ── NAV DOTS ── */
const sectionIds = ['cover','summary','actions','issues','coverage','hotspots','cross','raw','log'];
const dots = document.querySelectorAll('.nav-dot');
window.addEventListener('scroll', () => {{
  let cur = 0;
  sectionIds.forEach((id, i) => {{
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 220) cur = i;
  }});
  dots.forEach((d, i) => d.classList.toggle('active', i === cur));
}});
function scrollToId(id) {{ document.getElementById(id)?.scrollIntoView({{ behavior: 'smooth' }}); }}

/* ── FADE-IN OBSERVER ── */
const obs = new IntersectionObserver(entries => {{
  entries.forEach(e => {{ if (e.isIntersecting) e.target.classList.add('visible'); }});
}}, {{ threshold: 0.05 }});
document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));

/* ── ISSUE FILTER ── */
function filterIssues(sev) {{
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  const activeTab = [...document.querySelectorAll('.filter-tab')].find(t => t.dataset.sev === sev);
  if (activeTab) activeTab.classList.add('active');

  document.querySelectorAll('.issue-card').forEach(card => {{
    if (sev === 'all') {{
      card.style.display = '';
    }} else {{
      const header = card.querySelector('.issue-header');
      const hasSev = header && header.classList.contains(sev);
      card.style.display = hasSev ? '' : 'none';
    }}
  }});
}}
"""


# ─── Main Generator ───────────────────────────────────────────────────────────

def generate_helios_report(
    run_id: str,
    report: Any,
    config: dict,
    raw_input: dict,
    workspace: dict,
) -> str:
    """
    Generate a self-contained HTML Helios intelligence report.

    Args:
        run_id:    Unique identifier for this analysis run.
        report:    HeliosReport instance (or plain dict with same schema).
        config:    Analysis metadata:
                     project_name, audit_id, triggered_by, scan_tools, model, ...
        raw_input: Original scan inputs:
                     vulnerabilities, coverage, hotspots
        workspace: Must contain 'report_dir' (output directory).

    Returns:
        Absolute path to the generated HTML file.
    """
    report_dir = workspace.get("report_dir")
    if not report_dir:
        raise ValueError("workspace must contain 'report_dir'")

    os.makedirs(report_dir, exist_ok=True)
    html_path = os.path.join(report_dir, "helios_report.html")

    # Normalise report to dict
    rdict = _json_to_dict(report) if not isinstance(report, dict) else report

    # ── Extract report fields ─────────────────────────────────────────────
    summary    = rdict.get("summary", "No summary available.")
    risk_score = int(rdict.get("risk_score", 5))
    actions    = rdict.get("priority_actions", []) or []
    issues     = rdict.get("issues", []) or []
    # Normalise issues to dicts
    issues = [_json_to_dict(i) if not isinstance(i, dict) else i for i in issues]

    gen_time   = datetime.now().strftime("%d %b %Y %H:%M")
    project    = config.get("project_name", "Unknown Project")
    audit_id   = config.get("audit_id", run_id)
    triggered  = config.get("triggered_by", "Manual")
    model      = config.get("model", "codellama:13b")
    scan_tools = _collect_scan_tools(config, raw_input)

    # ── Derived values ────────────────────────────────────────────────────
    risk_level, risk_cls = _risk_level(risk_score)
    risk_color           = _risk_color(risk_score)
    ring_color           = _ring_color(risk_score)

    n_issues   = len(issues)
    n_critical = _sev_count(issues, "critical")
    n_high     = _sev_count(issues, "high")
    n_medium   = _sev_count(issues, "medium")
    n_low      = _sev_count(issues, "low")
    n_info     = _sev_count(issues, "info")
    n_vulns    = len(raw_input.get("vulnerabilities") or [])
    n_hotspots = len(raw_input.get("hotspots") or [])
    coverage_input = raw_input.get("coverage") or {}
    coverage_pct = float(coverage_input.get("percentage", 0))
    uncovered_count = len(coverage_input.get("uncovered_files") or [])

    # Ring values
    risk_ring_pct = risk_score  # 0-10 out of 10
    cov_color     = "#127a3d" if coverage_pct >= 70 else ("#c4620a" if coverage_pct >= 50 else "#c8231f")

    # ── JS ────────────────────────────────────────────────────────────────
    js = JS_TEMPLATE.format(
        risk_val=risk_ring_pct,
        risk_ring_color=ring_color,
        coverage_val=int(coverage_pct),
        coverage_color=cov_color,
    )

    # ── Build all sections ────────────────────────────────────────────────
    sev_breakdown_html   = _build_severity_breakdown(issues, n_issues)
    priority_actions_html= _build_priority_actions(actions)
    tools_html           = _build_tools_grid(scan_tools)
    coverage_html        = _build_coverage_section(raw_input, issues)
    hotspot_html         = _build_hotspot_section(raw_input, issues)
    cross_html           = _build_cross_analysis_section(raw_input, issues)
    vuln_raw_html        = _build_vuln_raw_section(raw_input)
    helios_log_html      = _build_helios_log(rdict, run_id, config | {"model": model, "scan_tools": scan_tools})
    issues_html          = "".join(_build_issue_card(iss, i+1) for i, iss in enumerate(issues))

    if not issues_html:
        issues_html = '<div class="feed-box"><div class="feed-top">No Issues</div><div><span class="f-ok">[OK]</span> <span class="f-txt">Helios found no issues to report.</span></div></div>'

    # ── Assemble HTML ─────────────────────────────────────────────────────
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Helios AI Report — {_escape(project)} [{_escape(run_id)}]</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@400;600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>

<!-- ══════════════════════════════════════════════════════════════ TOPBAR -->
<header class="topbar no-print">
  <div style="display:flex;align-items:center;gap:12px;">
    <div class="logo">
      <div class="logo-mark">{BUGAUDIT_LOGO_SVG}</div>
      BugAudit
    </div>
    <span class="logo-sep">/</span>
    <div class="helios-badge">{HELIOS_ICON_SVG}&nbsp; HELIOS AI</div>
  </div>
  <div class="topbar-right">
    <div class="nav-dots">
      <button class="nav-dot active" onclick="scrollToId('cover')" title="Cover"></button>
      <button class="nav-dot" onclick="scrollToId('summary')" title="Summary"></button>
      <button class="nav-dot" onclick="scrollToId('actions')" title="Actions"></button>
      <button class="nav-dot" onclick="scrollToId('issues')" title="Issues"></button>
      <button class="nav-dot" onclick="scrollToId('coverage')" title="Coverage"></button>
      <button class="nav-dot" onclick="scrollToId('hotspots')" title="Hotspots"></button>
      <button class="nav-dot" onclick="scrollToId('cross')" title="Cross Analysis"></button>
      <button class="nav-dot" onclick="scrollToId('raw')" title="Raw Vulns"></button>
      <button class="nav-dot" onclick="scrollToId('log')" title="Log"></button>
    </div>
    <button class="btn btn-ghost" onclick="window.print()">&#x2193; Export PDF</button>
  </div>
</header>

<!-- ══════════════════════════════════════════════════════════════ COVER -->
<section class="page-section white" id="cover">
<div class="container">
<div class="cover">
  <div class="cover-kicker">BugAudit · Helios AI Intelligence Report · {gen_time}</div>
  <h1 class="cover-title">Helios AI<br><span>Security Report</span></h1>
  <p class="cover-sub">AI-powered vulnerability intelligence for <strong>{_escape(project)}</strong> — cross-correlated analysis of code quality, security, coverage, and hotspots.</p>

  <div class="cover-meta-grid">
    <div class="cover-meta-item"><div class="cmi-label">Run ID</div><div class="cmi-val">{_escape(run_id)}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Audit ID</div><div class="cmi-val">{_escape(audit_id)}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Project</div><div class="cmi-val">{_escape(project)}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Triggered By</div><div class="cmi-val">{_escape(triggered)}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Generated</div><div class="cmi-val">{gen_time}</div></div>
  </div>

  <div class="score-section">
    <div class="ring-wrap">
      <canvas id="riskRing" width="90" height="90"></canvas>
      <div class="ring-center">
        <div class="ring-num">{risk_score}</div>
        <div class="ring-label">RISK</div>
      </div>
    </div>
    <div>
      <div class="score-info-title">Helios Risk Score</div>
      <div class="score-big">{risk_score} <span style="font-size:14px;color:var(--text4);">/ 10</span></div>
      <div style="display:flex;align-items:center;gap:8px;">
        <div class="pulse {'pulse-red' if risk_score >= 7 else 'pulse-orange' if risk_score >= 4 else 'pulse-green'}"></div>
        <span style="font-family:var(--mono);font-size:11px;font-weight:700;color:{risk_color};">{risk_level} RISK</span>
      </div>
    </div>
  </div>

  <div class="stat-row">
    <div class="stat-card" data-accent="helios">
      <div class="sc-label">Issues Found</div>
      <div class="sc-num" style="color:var(--helios)">{n_issues}</div>
      <div class="sc-tag" style="color:var(--text4)">AI-analysed</div>
    </div>
    <div class="stat-card" data-accent="red">
      <div class="sc-label">Critical</div>
      <div class="sc-num" style="color:var(--red)">{n_critical}</div>
      <div class="sc-tag" style="color:var(--red)">&#9679; Immediate</div>
    </div>
    <div class="stat-card" data-accent="orange">
      <div class="sc-label">High</div>
      <div class="sc-num" style="color:var(--orange)">{n_high}</div>
      <div class="sc-tag" style="color:var(--text4)">Escalated</div>
    </div>
    <div class="stat-card" data-accent="blue">
      <div class="sc-label">Raw Vulns</div>
      <div class="sc-num" style="color:var(--blue)">{n_vulns}</div>
      <div class="sc-tag" style="color:var(--text4)">Input signals</div>
    </div>
    <div class="stat-card" data-accent="purple">
      <div class="sc-label">Hotspots</div>
      <div class="sc-num" style="color:var(--purple)">{n_hotspots}</div>
      <div class="sc-tag" style="color:var(--text4)">CodeScene</div>
    </div>
  </div>

  <div class="risk-banner {risk_cls} fade-in">
    <div>
      <div class="risk-label" style="color:{risk_color};">Helios Risk Gate</div>
      <div class="risk-status" style="color:{risk_color};">{risk_level}</div>
    </div>
    <div style="text-align:right;font-family:var(--mono);font-size:10.5px;color:{risk_color};font-weight:600;line-height:2;">
      <div>Risk Score: {risk_score}/10</div>
      <div>Critical Issues: {n_critical} &nbsp;|&nbsp; High: {n_high}</div>
      <div>Coverage: {coverage_pct}% &nbsp;|&nbsp; Hotspots: {n_hotspots}</div>
      <div style="color:var(--text3);font-size:9.5px;margin-top:2px;">{len(actions)} priority actions recommended</div>
    </div>
  </div>

  {tools_html}
</div>
</div>
</section>

<div class="section-divider"></div>

<!-- ══════════════════════════════════════════════════════════════ SUMMARY -->
<section class="page-section alt" id="summary">
<div class="container">
  <div class="section-label">Executive Summary</div>
  <h2 class="page-title">AI Analysis Overview</h2>
  <p class="page-desc">Helios cross-correlated all scan outputs to produce this unified security intelligence summary.</p>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Helios Summary</div><span class="badge badge-helios">AI Generated</span></div>
      <div class="card-body">
        <p style="font-size:13px;color:var(--text2);line-height:1.8;">{_escape(summary)}</p>
      </div>
    </div>
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Severity Distribution</div></div>
      <div class="card-body">
        {sev_breakdown_html}
      </div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:20px;">
    <div class="cfg-item"><div class="cfg-key">Critical</div><div class="cfg-val" style="color:var(--red)">{n_critical}</div></div>
    <div class="cfg-item"><div class="cfg-key">High</div><div class="cfg-val" style="color:var(--orange)">{n_high}</div></div>
    <div class="cfg-item"><div class="cfg-key">Medium</div><div class="cfg-val" style="color:var(--yellow)">{n_medium}</div></div>
    <div class="cfg-item"><div class="cfg-key">Low</div><div class="cfg-val" style="color:var(--green)">{n_low}</div></div>
    <div class="cfg-item"><div class="cfg-key">Info</div><div class="cfg-val" style="color:var(--blue)">{n_info}</div></div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
    <div class="cfg-item"><div class="cfg-key">AI Model</div><div class="cfg-val">{_escape(model)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Scan Tools</div><div class="cfg-val">{len(scan_tools)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Priority Actions</div><div class="cfg-val">{len(actions)}</div></div>
  </div>
</div>
</section>

<div class="section-divider"></div>

<!-- ══════════════════════════════════════════════════════════════ PRIORITY ACTIONS -->
<section class="page-section white" id="actions">
<div class="container">
  <div class="section-label red">Priority Actions</div>
  <h2 class="page-title">Recommended Remediation</h2>
  <p class="page-desc">Ordered list of actions generated by Helios based on risk score, cross-analysis, and severity weighting. Address in sequence.</p>
  {priority_actions_html}
</div>
</section>

<div class="section-divider"></div>

<!-- ══════════════════════════════════════════════════════════════ ISSUES -->
<section class="page-section alt" id="issues">
<div class="container">
  <div class="section-label">Helios Issues</div>
  <h2 class="page-title">Issue Intelligence</h2>
  <p class="page-desc">Per-issue AI analysis including developer-friendly explanations, attack test cases, remediation steps, and cross-analysis context.</p>

  <div class="filter-tabs no-print">
    <button class="filter-tab active" data-sev="all" onclick="filterIssues('all')">ALL ({n_issues})</button>
    <button class="filter-tab" data-sev="critical" onclick="filterIssues('critical')">CRITICAL ({n_critical})</button>
    <button class="filter-tab" data-sev="high" onclick="filterIssues('high')">HIGH ({n_high})</button>
    <button class="filter-tab" data-sev="medium" onclick="filterIssues('medium')">MEDIUM ({n_medium})</button>
    <button class="filter-tab" data-sev="low" onclick="filterIssues('low')">LOW ({n_low})</button>
    <button class="filter-tab" data-sev="info" onclick="filterIssues('info')">INFO ({n_info})</button>
  </div>

  {issues_html}
</div>
</section>

<div class="section-divider"></div>

<!-- ══════════════════════════════════════════════════════════════ COVERAGE -->
<section class="page-section white" id="coverage">
<div class="container">
  <div class="section-label green">Coverage Intelligence</div>
  <h2 class="page-title">Test Coverage Analysis</h2>
  <p class="page-desc">Coverage gaps correlated with vulnerability data and code hotspots. Uncovered critical files represent compounded security risk.</p>
  {coverage_html}
</div>
</section>

<div class="section-divider"></div>

<!-- ══════════════════════════════════════════════════════════════ HOTSPOTS -->
<section class="page-section alt" id="hotspots">
<div class="container">
  <div class="section-label purple">CodeScene Intelligence</div>
  <h2 class="page-title">Code Hotspot Analysis</h2>
  <p class="page-desc">High-complexity, frequently-changed files correlated with vulnerabilities and coverage gaps. Files flagged across all three dimensions require immediate attention.</p>
  {hotspot_html}
</div>
</section>

<div class="section-divider"></div>

<!-- ══════════════════════════════════════════════════════════════ CROSS ANALYSIS -->
<section class="page-section white" id="cross">
<div class="container">
  <div class="section-label">Cross-Correlation Matrix</div>
  <h2 class="page-title">Helios Cross-Analysis</h2>
  <p class="page-desc">Files appearing across multiple risk dimensions (vulnerability, coverage gap, hotspot) receive elevated priority. Intersection of all three factors = critical.</p>
  {cross_html}
</div>
</section>

<div class="section-divider"></div>

<!-- ══════════════════════════════════════════════════════════════ RAW VULNS -->
<section class="page-section alt" id="raw">
<div class="container">
  <div class="section-label blue">Raw Scan Data</div>
  <h2 class="page-title">Input Vulnerabilities</h2>
  <p class="page-desc">Original structured vulnerability signals from all integrated scan tools, as passed into Helios for analysis.</p>
  {vuln_raw_html}
</div>
</section>

<div class="section-divider"></div>

<!-- ══════════════════════════════════════════════════════════════ SCORE + LOG -->
<section class="page-section white" id="log">
<div class="container">
  <div class="section-label">Analysis Ledger</div>
  <h2 class="page-title">Full Metrics &amp; Log</h2>
  <p class="page-desc">Complete risk metrics and Helios engine output log for this analysis run.</p>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Risk Metrics</div></div>
      <div class="card-body">
        <table class="metrics-table">
          <tr><td>Risk Score</td><td style="color:{risk_color}">{risk_score} / 10</td></tr>
          <tr><td>Risk Level</td><td style="color:{risk_color}">{risk_level}</td></tr>
          <tr><td>Total Issues</td><td>{n_issues}</td></tr>
          <tr><td>Critical Issues</td><td style="color:var(--red)">{n_critical}</td></tr>
          <tr><td>High Issues</td><td style="color:var(--orange)">{n_high}</td></tr>
          <tr><td>Medium Issues</td><td style="color:var(--yellow)">{n_medium}</td></tr>
          <tr><td>Low Issues</td><td style="color:var(--green)">{n_low}</td></tr>
          <tr><td>Info Issues</td><td style="color:var(--blue)">{n_info}</td></tr>
        </table>
      </div>
    </div>
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Input Signal Metrics</div></div>
      <div class="card-body">
        <table class="metrics-table">
          <tr><td>Raw Vulnerabilities</td><td>{n_vulns}</td></tr>
          <tr><td>CodeScene Hotspots</td><td>{n_hotspots}</td></tr>
          <tr><td>Coverage Percentage</td><td style="color:{cov_color}">{coverage_pct}%</td></tr>
          <tr><td>Uncovered Files</td><td style="color:var(--red)">{uncovered_count}</td></tr>
          <tr><td>Priority Actions</td><td>{len(actions)}</td></tr>
          <tr><td>Scan Tools Used</td><td>{len(scan_tools)}</td></tr>
          <tr><td>AI Model</td><td style="color:var(--helios)">{_escape(model)}</td></div></tr>
          <tr><td>Run ID</td><td>{_escape(run_id)}</td></tr>
        </table>
      </div>
    </div>
  </div>

  {helios_log_html}

  <div class="score-index-wrap">
    <div class="score-index-label">Helios Risk Score</div>
    <div class="score-index-num" style="color:{risk_color}">{risk_score}<span class="score-index-denom">/10</span></div>
    <div style="font-family:var(--mono);font-size:11px;color:var(--text4);margin-top:8px;">{risk_level} RISK — {n_issues} issues — {n_critical} critical</div>
  </div>
</div>
</section>

<footer class="report-footer">
  Confidential Security Intelligence Report &nbsp;·&nbsp; Internal Use Only &nbsp;·&nbsp;
  BugAudit Helios AI Engine &nbsp;·&nbsp; {_escape(model)} &nbsp;·&nbsp;
  Run ID: {_escape(run_id)} &nbsp;·&nbsp; {gen_time}
</footer>

<script>{js}</script>
</body>
</html>"""

    with open(html_path, "w", encoding="utf-8") as fh:
        fh.write(html)

    return html_path


# ─── Demo ─────────────────────────────────────────────────────────────────────
