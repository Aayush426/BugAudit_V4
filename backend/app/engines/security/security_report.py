"""
app/engines/security/security_report.py
========================================
BugAudit Security Report Generator — Snyk + OSV.dev
====================================================
Generates a self-contained HTML report from SnykScanner and OSVScanner results.

Usage
-----
from app.engines.security.snyk_scanner import SnykScanner
from app.engines.security.osv_scanner  import OSVScanner
from app.engines.security.security_report import generate_security_report

snyk = SnykScanner()
osv  = OSVScanner()

snyk_result = snyk.scan_project("/path/to/project")
osv_result  = osv.scan_project("/path/to/project")

html_path = generate_security_report(
    run_id       = "scan-20240101-abcd",
    project_path = "/path/to/project",
    snyk_result  = snyk_result,
    osv_result   = osv_result,
    workspace    = {"report_dir": "/tmp/bugaudit/reports"},
)
"""

from __future__ import annotations

import os
from collections import Counter
from datetime import datetime
from typing import Any

# ─── SVG Logos ────────────────────────────────────────────────────────────────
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

# ─── CSS ──────────────────────────────────────────────────────────────────────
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
  --cyan:     #0a85a0;
  --cyan-bg:  #e8fafc;
  --red:      #c8231f;
  --red-bg:   #fff0f0;
  --red-bdr:  #ffc8c8;
  --orange:   #c4620a;
  --orange-bg:#fff7ee;
  --orange-bdr:#ffd4a0;
  --yellow:   #a87800;
  --yellow-bg:#fffaeb;
  --yellow-bdr:#ffe080;
  --green:    #127a3d;
  --green-bg: #edfaf4;
  --green-bdr:#a3e5c0;
  --purple:   #6d29e0;
  --purple-bg:#f3eeff;
  --purple-bdr:#c9a8f8;
  --snyk:     #4a1fd0;
  --snyk-bg:  #f0ebff;
  --snyk-bdr: #c4a8ff;
  --osv:      #0a7c4e;
  --osv-bg:   #e8faf4;
  --osv-bdr:  #8fd9bc;
  --mono:  'JetBrains Mono', monospace;
  --sans:  'Syne', sans-serif;
  --body:  'Manrope', sans-serif;
  --radius-xs: 5px; --radius-sm: 7px; --radius: 10px;
  --radius-lg: 14px; --radius-xl: 18px;
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-sm: 0 1px 4px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow:    0 3px 10px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.04);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.09), 0 2px 6px rgba(0,0,0,0.05);
  --max-w: 1100px;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body { background: var(--bg); color: var(--text1); font-family: var(--body);
  font-size: 13.5px; line-height: 1.6; -webkit-font-smoothing: antialiased; }
@media print { .no-print { display: none !important; } body { background: #fff; }
  .card { box-shadow: none !important; border: 1px solid #e2e5ea !important; } }

.container { max-width: var(--max-w); margin: 0 auto; padding: 0 28px; }

/* TOPBAR */
.topbar { position: sticky; top: 0; z-index: 100; background: rgba(255,255,255,0.95);
  backdrop-filter: blur(14px); border-bottom: 1px solid var(--border); padding: 11px 28px;
  display: flex; align-items: center; justify-content: space-between; box-shadow: var(--shadow-xs); }
.logo { display: flex; align-items: center; gap: 9px; font-family: var(--sans);
  font-weight: 800; font-size: 15px; letter-spacing: -0.02em; color: var(--text1); }
.logo-mark { width: 32px; height: 32px; border-radius: 8px; background: var(--surface);
  border: 1px solid var(--border); display: flex; align-items: center; justify-content: center;
  padding: 2px; box-shadow: var(--shadow-xs); }
.topbar-right { display: flex; align-items: center; gap: 8px; }
.btn { padding: 6px 14px; border-radius: var(--radius-sm); font-size: 11px; font-family: var(--mono);
  font-weight: 600; cursor: pointer; letter-spacing: 0.04em; border: none; transition: all 0.15s; }
.btn-ghost { background: transparent; border: 1px solid var(--border2); color: var(--text3); }
.btn-ghost:hover { background: var(--surface2); }
.nav-dots { display: flex; gap: 5px; }
.nav-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--border2);
  border: none; cursor: pointer; transition: background 0.2s, transform 0.2s; }
.nav-dot.active { background: var(--blue); transform: scale(1.2); }

/* SECTIONS */
.page-section { padding: 52px 0; }
.page-section.alt { background: var(--surface2); }
.page-section.white { background: var(--surface); }
.section-divider { height: 1px; background: var(--border); margin: 0; }

/* TYPOGRAPHY */
.section-label { font-family: var(--mono); font-size: 9.5px; font-weight: 700;
  letter-spacing: 0.18em; color: var(--blue); text-transform: uppercase; margin-bottom: 8px;
  display: flex; align-items: center; gap: 8px; }
.section-label::before { content: ''; width: 16px; height: 2px; background: var(--blue); border-radius: 2px; }
.page-title { font-family: var(--sans); font-size: 24px; font-weight: 800;
  letter-spacing: -0.025em; color: var(--text1); margin-bottom: 5px; }
.page-desc { font-size: 13px; color: var(--text3); margin-bottom: 28px;
  max-width: 580px; line-height: 1.65; }

/* CARDS */
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
  overflow: hidden; box-shadow: var(--shadow-sm); transition: box-shadow 0.2s; }
.card:hover { box-shadow: var(--shadow); }
.card-header { padding: 14px 20px; border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between; background: var(--surface2); }
.card-title { font-family: var(--sans); font-size: 12px; font-weight: 700;
  color: var(--text1); letter-spacing: 0.01em; }
.card-body { padding: 20px; }

/* COVER */
.cover { padding: 52px 0 44px; position: relative; overflow: hidden; }
.cover::before { content: ''; position: absolute; top: -80px; right: -120px; width: 420px;
  height: 420px; background: radial-gradient(circle, rgba(29,86,216,0.06) 0%, transparent 70%);
  pointer-events: none; }
.cover::after { content: ''; position: absolute; bottom: -40px; left: -60px; width: 300px;
  height: 300px; background: radial-gradient(circle, rgba(10,133,160,0.04) 0%, transparent 70%);
  pointer-events: none; }
.cover-kicker { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.18em;
  color: var(--text4); text-transform: uppercase; margin-bottom: 14px;
  display: flex; align-items: center; gap: 8px; }
.cover-kicker::before { content: ''; width: 14px; height: 1px; background: var(--text4); }
.cover-title { font-family: var(--sans); font-size: 40px; font-weight: 800; line-height: 1.08;
  letter-spacing: -0.03em; color: var(--text1); margin-bottom: 5px; }
.cover-title span { color: var(--blue); }
.cover-sub { font-size: 13.5px; color: var(--text3); margin-bottom: 28px;
  max-width: 480px; line-height: 1.65; }

/* COVER META */
.cover-meta-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1px;
  background: var(--border); border: 1px solid var(--border); border-radius: var(--radius-lg);
  overflow: hidden; margin-bottom: 28px; max-width: 800px; box-shadow: var(--shadow-sm); }
.cover-meta-item { background: var(--surface); padding: 14px 18px; }
.cmi-label { font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em;
  color: var(--text4); text-transform: uppercase; margin-bottom: 5px; font-weight: 600; }
.cmi-val { font-family: var(--mono); font-size: 11.5px; color: var(--text1); font-weight: 700; word-break: break-all; }

/* SCORE */
.score-section { display: flex; align-items: center; gap: 24px; margin-bottom: 28px;
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 20px 24px; max-width: 420px; box-shadow: var(--shadow-sm); }
.ring-wrap { position: relative; width: 90px; height: 90px; flex-shrink: 0; }
.ring-wrap canvas { position: absolute; top: 0; left: 0; }
.ring-center { position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; }
.ring-num { font-family: var(--sans); font-size: 22px; font-weight: 800; color: var(--text1); line-height: 1; }
.ring-label { font-family: var(--mono); font-size: 7.5px; color: var(--text4);
  letter-spacing: 0.12em; margin-top: 2px; font-weight: 600; }
.score-info-title { font-family: var(--mono); font-size: 10px; font-weight: 600;
  color: var(--text3); margin-bottom: 3px; letter-spacing: 0.04em; }
.score-big { font-family: var(--sans); font-size: 22px; font-weight: 800; color: var(--text1); margin-bottom: 8px; }
.sla-badge { display: inline-flex; align-items: center; gap: 6px; border-radius: 99px;
  padding: 4px 11px; font-family: var(--mono); font-size: 9.5px; font-weight: 700; letter-spacing: 0.05em; }
.sla-pass { background: var(--green-bg); border: 1px solid var(--green-bdr); color: var(--green); }
.sla-fail { background: var(--red-bg); border: 1px solid var(--red-bdr); color: var(--red); }
.pulse { width: 6px; height: 6px; border-radius: 50%; animation: pulse 2s infinite; flex-shrink: 0; }
.pulse-red { background: var(--red); }
.pulse-green { background: var(--green); }
@keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .4; transform: scale(1.5); } }

/* STAT ROW */
.stat-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
.stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 16px 18px 14px; position: relative; overflow: hidden; box-shadow: var(--shadow-sm);
  transition: box-shadow 0.2s, transform 0.15s; }
.stat-card:hover { box-shadow: var(--shadow); transform: translateY(-1px); }
.stat-card::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2.5px;
  background: var(--accent, var(--blue)); border-radius: 0 0 var(--radius-lg) var(--radius-lg); }
.stat-card[data-accent=red]::after    { --accent: var(--red); }
.stat-card[data-accent=orange]::after { --accent: var(--orange); }
.stat-card[data-accent=blue]::after   { --accent: var(--blue); }
.stat-card[data-accent=green]::after  { --accent: var(--green); }
.stat-card[data-accent=purple]::after { --accent: var(--purple); }
.stat-card[data-accent=yellow]::after { --accent: var(--yellow); }
.stat-card[data-accent=snyk]::after   { --accent: var(--snyk); }
.stat-card[data-accent=osv]::after    { --accent: var(--osv); }
.sc-label { font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em;
  color: var(--text4); text-transform: uppercase; margin-bottom: 8px; font-weight: 600; }
.sc-num { font-family: var(--sans); font-size: 30px; font-weight: 800; color: var(--text1);
  line-height: 1; margin-bottom: 3px; }
.sc-tag { font-family: var(--mono); font-size: 9.5px; font-weight: 600; }

/* QG BANNER */
.qg-banner { border-radius: var(--radius-lg); padding: 16px 22px; display: flex;
  align-items: center; justify-content: space-between; margin-bottom: 20px; box-shadow: var(--shadow-sm); }
.qg-fail { background: var(--red-bg); border: 1px solid var(--red-bdr); }
.qg-pass { background: var(--green-bg); border: 1px solid var(--green-bdr); }
.qg-label { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.12em;
  color: var(--text4); text-transform: uppercase; margin-bottom: 3px; font-weight: 600; }
.qg-status { font-family: var(--sans); font-size: 18px; font-weight: 800; }

/* SEVERITY BADGES */
.sev-chip { font-family: var(--mono); font-size: 8.5px; font-weight: 700; padding: 4px 9px;
  border-radius: var(--radius-sm); text-align: center; letter-spacing: 0.07em; }
.sev-critical { background: var(--red-bg);    color: var(--red);    border: 1px solid var(--red-bdr); }
.sev-high     { background: var(--orange-bg); color: var(--orange); border: 1px solid var(--orange-bdr); }
.sev-medium   { background: var(--yellow-bg); color: var(--yellow); border: 1px solid var(--yellow-bdr); }
.sev-low      { background: var(--blue-bg);   color: var(--blue);   border: 1px solid var(--blue-bdr); }
.sev-unknown  { background: var(--surface2);  color: var(--text4);  border: 1px solid var(--border2); }

.badge { font-family: var(--mono); font-size: 8.5px; font-weight: 700; padding: 3px 8px;
  border-radius: var(--radius-xs); letter-spacing: 0.05em; }
.badge-pass   { background: var(--green-bg);  color: var(--green);  border: 1px solid var(--green-bdr); }
.badge-fail   { background: var(--red-bg);    color: var(--red);    border: 1px solid var(--red-bdr); }
.badge-skip   { background: var(--surface2);  color: var(--text4);  border: 1px solid var(--border2); }
.badge-blue   { background: var(--blue-bg);   color: var(--blue);   border: 1px solid var(--blue-bdr); }
.badge-purple { background: var(--purple-bg); color: var(--purple); border: 1px solid var(--purple-bdr); }
.badge-snyk   { background: var(--snyk-bg);   color: var(--snyk);   border: 1px solid var(--snyk-bdr); }
.badge-osv    { background: var(--osv-bg);    color: var(--osv);    border: 1px solid var(--osv-bdr); }

/* SEV BREAKDOWN */
.sev-row { display: grid; grid-template-columns: 86px 1fr 44px; align-items: center;
  gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
.sev-row:last-child { border-bottom: none; }
.sev-bar-track { height: 5px; background: var(--bg); border-radius: 3px; overflow: hidden; }
.sev-bar-fill  { height: 5px; border-radius: 3px; transition: width 0.6s ease; }
.sev-count { font-family: var(--mono); font-size: 12px; font-weight: 700; text-align: right; }

/* DIST BARS */
.dist-grid { display: grid; grid-template-columns: 140px 1fr 60px; gap: 10px; align-items: center; margin-bottom: 10px; }
.dist-label { font-family: var(--mono); font-size: 9.5px; color: var(--text3); font-weight: 600; }
.dist-track { height: 6px; background: var(--bg); border-radius: 4px; overflow: hidden; }
.dist-fill  { height: 6px; border-radius: 4px; transition: width 0.6s ease; }
.dist-count { font-family: var(--mono); font-size: 9.5px; color: var(--text4); text-align: right; font-weight: 600; }

/* METRICS TABLE */
.metrics-table { width: 100%; border-collapse: collapse; }
.metrics-table tr { border-bottom: 1px solid var(--border); }
.metrics-table tr:last-child { border-bottom: none; }
.metrics-table td { padding: 10px 0; font-size: 12.5px; }
.metrics-table td:first-child { color: var(--text3); width: 55%; }
.metrics-table td:last-child { font-family: var(--mono); font-weight: 700; color: var(--text1); text-align: right; }

/* ISSUES TABLE */
.issues-table { width: 100%; border-collapse: collapse; }
.issues-table th { background: var(--text1); color: white; font-family: var(--mono);
  font-size: 8.5px; font-weight: 700; padding: 9px 12px; text-align: left;
  letter-spacing: 0.08em; white-space: nowrap; }
.issues-table td { padding: 9px 12px; font-size: 11.5px; border-bottom: 1px solid var(--border); vertical-align: top; }
.issues-table tr:last-child td { border-bottom: none; }
.issues-table tr:nth-child(even) td { background: var(--surface2); }
.issues-table td.mono { font-family: var(--mono); font-size: 10px; color: var(--blue); word-break: break-all; }
.issues-table td.msg  { font-size: 11px; color: var(--text2); line-height: 1.5; max-width: 280px; }
.issues-table td.file { font-family: var(--mono); font-size: 9.5px; color: var(--text3); word-break: break-all; max-width: 180px; }
.issues-table td.ver  { font-family: var(--mono); font-size: 10px; }

/* EXPLOIT BADGE */
.exploit-badge { font-family: var(--mono); font-size: 8px; font-weight: 700; padding: 2px 6px;
  border-radius: var(--radius-xs); letter-spacing: 0.04em; background: var(--red-bg);
  color: var(--red); border: 1px solid var(--red-bdr); }
.exploit-badge.low { background: var(--yellow-bg); color: var(--yellow); border-color: var(--yellow-bdr); }
.exploit-badge.no  { background: var(--surface2); color: var(--text4); border-color: var(--border2); }

/* FEED BOX */
.feed-box { background: #0d1117; border: 1px solid rgba(255,255,255,0.07); border-radius: var(--radius-lg);
  padding: 18px 20px; font-family: var(--mono); font-size: 11px; line-height: 1.95; box-shadow: var(--shadow); }
.feed-top { font-size: 8.5px; letter-spacing: 0.2em; color: rgba(255,255,255,0.3);
  text-transform: uppercase; margin-bottom: 12px; font-weight: 600; }
.f-ok   { color: #4ade80; font-weight: 700; }
.f-info { color: #60a5fa; font-weight: 700; }
.f-warn { color: #facc15; font-weight: 700; }
.f-err  { color: #f87171; font-weight: 700; }
.f-txt  { color: rgba(255,255,255,0.55); }
.feed-cursor { display: inline-block; width: 6px; height: 12px; background: #60a5fa;
  animation: blink 1.1s step-end infinite; vertical-align: middle; }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

/* SCORE INDEX */
.score-index-wrap { text-align: center; padding: 40px 0 16px; }
.score-index-label { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.18em;
  color: var(--text4); text-transform: uppercase; margin-bottom: 8px; font-weight: 700; }
.score-index-num { font-family: var(--sans); font-size: 60px; font-weight: 900; color: var(--text1); line-height: 1; }
.score-index-denom { font-size: 22px; color: var(--text4); }

/* TOOL PILL */
.tool-pill { display: inline-flex; align-items: center; gap: 6px; border-radius: 99px;
  padding: 3px 10px; font-family: var(--mono); font-size: 9px; font-weight: 700; letter-spacing: 0.06em; }
.tool-pill-ok   { background: var(--green-bg);  border: 1px solid var(--green-bdr);  color: var(--green); }
.tool-pill-err  { background: var(--red-bg);    border: 1px solid var(--red-bdr);    color: var(--red); }
.tool-pill-skip { background: var(--surface2);  border: 1px solid var(--border2);    color: var(--text4); }

/* UPGRADE PILL */
.up-yes { color: var(--green); font-family: var(--mono); font-size: 9.5px; font-weight: 700; }
.up-no  { color: var(--text4); font-family: var(--mono); font-size: 9.5px; }

/* CVSS GAUGE */
.cvss-bar { display: inline-flex; align-items: center; gap: 5px; }
.cvss-track { width: 42px; height: 4px; background: var(--bg); border-radius: 3px; overflow: hidden; border: 1px solid var(--border); }
.cvss-fill  { height: 4px; border-radius: 3px; }

/* INSIGHT BOXES */
.insight-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 20px; }
.insight-box { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 16px 18px; box-shadow: var(--shadow-sm); }
.insight-label { font-family: var(--mono); font-size: 8px; letter-spacing: 0.16em; color: var(--text4);
  text-transform: uppercase; margin-bottom: 6px; font-weight: 700; }
.insight-val { font-family: var(--sans); font-size: 22px; font-weight: 800; color: var(--text1); }
.insight-sub { font-family: var(--mono); font-size: 9px; color: var(--text3); margin-top: 2px; }

/* FADE-IN */
.fade-in { opacity: 0; transform: translateY(10px); transition: opacity 0.45s ease, transform 0.45s ease; }
.fade-in.visible { opacity: 1; transform: none; }

/* FOOTER */
.report-footer { background: var(--surface); border-top: 1px solid var(--border); padding: 22px 0;
  text-align: center; font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em;
  color: var(--text4); text-transform: uppercase; font-weight: 600; }

::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--text4); }
"""

JS = """
function drawRing(id, score, color) {{
  const c = document.getElementById(id);
  if (!c) return;
  const ctx = c.getContext('2d'), cx = 45, cy = 45, r = 36, lw = 6;
  ctx.clearRect(0, 0, 90, 90);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#e2e5ea'; ctx.lineWidth = lw; ctx.stroke();
  if (score > 0) {{
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (score / 100));
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
  }}
}}
drawRing('scoreRing', {score_val}, '{score_color}');

const sections = ['cover','summary','snyk','osv','comparison','findings'];
const dots = document.querySelectorAll('.nav-dot');
window.addEventListener('scroll', () => {{
  let cur = 0;
  sections.forEach((id, i) => {{
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 200) cur = i;
  }});
  dots.forEach((d, i) => d.classList.toggle('active', i === cur));
}});
function goTo(id) {{ const el = document.getElementById(id); if(el) el.scrollIntoView({{ behavior: 'smooth' }}); }}

const obs = new IntersectionObserver(entries => {{
  entries.forEach(e => {{ if (e.isIntersecting) e.target.classList.add('visible'); }});
}}, {{ threshold: 0.06 }});
document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));
"""

# ─── Severity helpers ─────────────────────────────────────────────────────────
_SEV_ORDER = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "UNKNOWN": 4}
_SEV_COLOR = {
    "CRITICAL": "var(--red)",
    "HIGH":     "var(--orange)",
    "MEDIUM":   "var(--yellow)",
    "LOW":      "var(--blue)",
    "UNKNOWN":  "var(--text4)",
}
_SEV_CSS = {
    "CRITICAL": "sev-critical",
    "HIGH":     "sev-high",
    "MEDIUM":   "sev-medium",
    "LOW":      "sev-low",
    "UNKNOWN":  "sev-unknown",
}


def _sev_sort(issue: dict) -> int:
    return _SEV_ORDER.get((issue.get("severity") or "UNKNOWN").upper(), 4)


def _sev_chip(severity: str) -> str:
    css = _SEV_CSS.get(severity.upper(), "sev-unknown")
    return f'<span class="sev-chip {css}">{severity.upper()}</span>'


def _count_by_severity(issues: list[dict]) -> dict[str, int]:
    counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0, "UNKNOWN": 0}
    for iss in issues:
        sev = (iss.get("severity") or "UNKNOWN").upper()
        counts[sev] = counts.get(sev, 0) + 1
    return counts


def _compute_score(issues: list[dict]) -> int:
    score = 100
    weights = {"CRITICAL": 15, "HIGH": 8, "MEDIUM": 3, "LOW": 1}
    for iss in issues:
        sev = (iss.get("severity") or "UNKNOWN").upper()
        score -= weights.get(sev, 0)
    return max(0, min(100, score))


def _tool_status_pill(status: str) -> str:
    if status in ("completed",):
        return '<span class="tool-pill tool-pill-ok">&#10003; COMPLETED</span>'
    if status == "skipped":
        return '<span class="tool-pill tool-pill-skip">&#8212; SKIPPED</span>'
    return '<span class="tool-pill tool-pill-err">&#10005; FAILED</span>'


def _exploit_badge(maturity: str | None) -> str:
    if not maturity or maturity.lower() in ("no-data", "not-defined", "none", ""):
        return '<span class="exploit-badge no">NO DATA</span>'
    m = maturity.lower()
    if any(x in m for x in ("proof-of-concept", "poc")):
        return '<span class="exploit-badge low">PoC</span>'
    if any(x in m for x in ("functional", "mature", "high")):
        return '<span class="exploit-badge">ACTIVE</span>'
    return f'<span class="exploit-badge no">{maturity.upper()[:10]}</span>'


def _cvss_gauge(score: float | None) -> str:
    if score is None:
        return '<span class="f-txt" style="font-family:var(--mono);font-size:9px;">N/A</span>'
    pct = min(100, int(float(score) / 10 * 100))
    color = "var(--red)" if score >= 9 else ("var(--orange)" if score >= 7 else ("var(--yellow)" if score >= 4 else "var(--blue)"))
    return f'''<div class="cvss-bar">
      <div class="cvss-track"><div class="cvss-fill" style="width:{pct}%;background:{color}"></div></div>
      <span style="font-family:var(--mono);font-size:9.5px;font-weight:700;color:{color}">{score}</span>
    </div>'''


def _upgrade_badge(is_upgradeable: bool) -> str:
    if is_upgradeable:
        return '<span class="up-yes">&#10003; Yes</span>'
    return '<span class="up-no">&#8212; No</span>'


# ─── Severity breakdown bar ───────────────────────────────────────────────────
def _build_severity_breakdown(issues: list[dict]) -> str:
    counts = _count_by_severity(issues)
    total = len(issues) or 1
    rows = ""
    for sev in ("CRITICAL", "HIGH", "MEDIUM", "LOW"):
        count = counts[sev]
        pct = int(count / total * 100)
        color = _SEV_COLOR[sev]
        css = _SEV_CSS[sev]
        rows += f"""
        <div class="sev-row">
          <span class="sev-chip {css}">{sev}</span>
          <div class="sev-bar-track"><div class="sev-bar-fill" style="width:{pct}%;background:{color}"></div></div>
          <div class="sev-count" style="color:{color}">{count}</div>
        </div>"""
    return rows


def _build_tool_dist(snyk_issues: list[dict], osv_issues: list[dict]) -> str:
    total = len(snyk_issues) + len(osv_issues) or 1
    s_pct = int(len(snyk_issues) / total * 100)
    o_pct = int(len(osv_issues) / total * 100)
    return f"""
    <div class="dist-grid">
      <div class="dist-label">Snyk (CLI)</div>
      <div class="dist-track"><div class="dist-fill" style="width:{s_pct}%;background:var(--snyk)"></div></div>
      <div class="dist-count">{len(snyk_issues)}</div>
    </div>
    <div class="dist-grid">
      <div class="dist-label">OSV.dev (API)</div>
      <div class="dist-track"><div class="dist-fill" style="width:{o_pct}%;background:var(--osv)"></div></div>
      <div class="dist-count">{len(osv_issues)}</div>
    </div>"""


# ─── Insights ─────────────────────────────────────────────────────────────────
def _build_insights(all_issues: list[dict], snyk_issues: list[dict], osv_issues: list[dict]) -> str:
    upgradeable   = sum(1 for i in all_issues if i.get("is_upgradeable"))
    with_cve      = sum(1 for i in all_issues if i.get("cve"))
    active_exploit = sum(
        1 for i in snyk_issues
        if i.get("exploit_maturity") and
        i.get("exploit_maturity", "").lower() not in ("no-data", "not-defined", "none", "")
    )
    unique_pkgs   = len({i.get("package", "") for i in all_issues if i.get("package")})
    avg_cvss_raw  = [i.get("cvss_score") for i in snyk_issues if i.get("cvss_score") is not None]
    avg_cvss      = f"{sum(avg_cvss_raw)/len(avg_cvss_raw):.1f}" if avg_cvss_raw else "N/A"

    return f"""
    <div class="insight-grid fade-in">
      <div class="insight-box">
        <div class="insight-label">Packages Affected</div>
        <div class="insight-val">{unique_pkgs}</div>
        <div class="insight-sub">Unique vulnerable packages</div>
      </div>
      <div class="insight-box">
        <div class="insight-label">Upgradeable</div>
        <div class="insight-val" style="color:var(--green)">{upgradeable}</div>
        <div class="insight-sub">Issues with a fix available</div>
      </div>
      <div class="insight-box">
        <div class="insight-label">CVE-Tagged</div>
        <div class="insight-val" style="color:var(--blue)">{with_cve}</div>
        <div class="insight-sub">Issues with CVE identifier</div>
      </div>
      <div class="insight-box">
        <div class="insight-label">Active Exploits</div>
        <div class="insight-val" style="color:var(--red)">{active_exploit}</div>
        <div class="insight-sub">Known exploit maturity (Snyk)</div>
      </div>
      <div class="insight-box">
        <div class="insight-label">Avg CVSS Score</div>
        <div class="insight-val" style="color:var(--orange)">{avg_cvss}</div>
        <div class="insight-sub">Mean score across Snyk findings</div>
      </div>
      <div class="insight-box">
        <div class="insight-label">OSV Findings</div>
        <div class="insight-val" style="color:var(--osv)">{len(osv_issues)}</div>
        <div class="insight-sub">Cross-validated by OSV.dev</div>
      </div>
    </div>"""


# ─── Snyk section ─────────────────────────────────────────────────────────────
def _build_snyk_section(snyk_result: dict[str, Any]) -> str:
    issues = snyk_result.get("issues") or []
    status = snyk_result.get("status", "failed")
    error  = snyk_result.get("error") or ""
    counts = _count_by_severity(issues)
    summary = snyk_result.get("summary") or {}

    if status == "failed":
        return f"""
<section class="page-section white" id="snyk">
<div class="container">
  <div class="section-label">Snyk — CLI Dependency Scan</div>
  <h2 class="page-title">Snyk Vulnerability Report</h2>
  <div class="qg-banner qg-fail fade-in">
    <div><div class="qg-label">Snyk Status</div>
    <div class="qg-status" style="color:var(--red)">FAILED</div></div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--text3);">{error}</div>
  </div>
</div></section>"""

    if status == "skipped":
        return f"""
<section class="page-section white" id="snyk">
<div class="container">
  <div class="section-label">Snyk — CLI Dependency Scan</div>
  <h2 class="page-title">Snyk Vulnerability Report</h2>
  <div class="qg-banner" style="background:var(--surface2);border:1px solid var(--border2);" class="fade-in">
    <div><div class="qg-label">Snyk Status</div>
    <div class="qg-status" style="color:var(--text3)">SKIPPED</div></div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--text4);">{error}</div>
  </div>
</div></section>"""

    manifests = summary.get("manifests_found") or []
    manifest_pills = " ".join(
        f'<span class="badge badge-blue">{m}</span>' for m in manifests
    ) or '<span class="badge badge-skip">None detected</span>'

    stat_cards = f"""
  <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin-bottom:20px;" class="fade-in">
    <div class="stat-card" data-accent="red">
      <div class="sc-label">Critical</div>
      <div class="sc-num" style="color:var(--red)">{counts['CRITICAL']}</div>
    </div>
    <div class="stat-card" data-accent="orange">
      <div class="sc-label">High</div>
      <div class="sc-num" style="color:var(--orange)">{counts['HIGH']}</div>
    </div>
    <div class="stat-card" data-accent="yellow">
      <div class="sc-label">Medium</div>
      <div class="sc-num" style="color:var(--yellow)">{counts['MEDIUM']}</div>
    </div>
    <div class="stat-card" data-accent="blue">
      <div class="sc-label">Low</div>
      <div class="sc-num" style="color:var(--blue)">{counts['LOW']}</div>
    </div>
    <div class="stat-card" data-accent="snyk">
      <div class="sc-label">Total CVEs</div>
      <div class="sc-num" style="color:var(--snyk)">{len(issues)}</div>
    </div>
    <div class="stat-card" data-accent="green">
      <div class="sc-label">Fixable</div>
      <div class="sc-num" style="color:var(--green)">{sum(1 for i in issues if i.get('is_upgradeable'))}</div>
    </div>
  </div>"""

    if not issues:
        table_html = """
  <div class="qg-banner qg-pass fade-in">
    <div><div class="qg-label">Result</div>
    <div class="qg-status" style="color:var(--green)">CLEAN</div></div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--green);font-weight:600;">
      No dependency vulnerabilities found by Snyk.</div>
  </div>"""
    else:
        rows = ""
        for iss in issues:
            cve       = iss.get("cve") or "—"
            pkg       = iss.get("package") or "unknown"
            inst      = iss.get("installed_version") or "?"
            fixed     = ", ".join(iss.get("fixed_versions") or []) or "—"
            sev       = (iss.get("severity") or "UNKNOWN").upper()
            title     = (iss.get("title") or "")[:60]
            cvss      = iss.get("cvss_score")
            exploit   = iss.get("exploit_maturity")
            upgradeable = iss.get("is_upgradeable", False)
            file_path = iss.get("file") or ""
            refs      = iss.get("references") or []
            ref_link  = f'<a href="{refs[0]}" style="color:var(--blue);font-size:9px;" target="_blank">&#10132;</a>' if refs else ""
            snyk_id   = iss.get("snyk_id") or ""
            snyk_link = (
                f'<a href="https://snyk.io/vuln/{snyk_id}" style="color:var(--snyk);font-size:9px;" target="_blank">Snyk &#10132;</a>'
                if snyk_id else ""
            )
            rows += f"""<tr>
              <td class="mono" style="color:var(--blue)">{cve}</td>
              <td><strong style="font-size:11px">{pkg}</strong><br>
                <span style="font-family:var(--mono);font-size:9px;color:var(--text4)">{title}</span></td>
              <td class="ver" style="color:var(--red)">{inst}</td>
              <td class="ver" style="color:var(--green)">{fixed}</td>
              <td>{_sev_chip(sev)}</td>
              <td>{_cvss_gauge(cvss)}</td>
              <td>{_exploit_badge(exploit)}</td>
              <td>{_upgrade_badge(upgradeable)}</td>
              <td class="file">{file_path}</td>
              <td>{snyk_link} {ref_link}</td>
            </tr>"""
        table_html = f"""
  <div class="card fade-in" style="margin-bottom:20px;">
    <div class="card-header">
      <div class="card-title">Snyk Findings ({len(issues)} total)</div>
      <div style="display:flex;align-items:center;gap:8px;">
        <div style="font-family:var(--mono);font-size:9px;color:var(--text4);">Manifests: {manifest_pills}</div>
        {_tool_status_pill(status)}
      </div>
    </div>
    <div class="card-body" style="padding:0;overflow-x:auto;">
      <table class="issues-table">
        <tr>
          <th>CVE ID</th><th>Package / Title</th><th>Installed</th>
          <th>Fixed In</th><th>Severity</th><th>CVSS</th>
          <th>Exploit</th><th>Fixable</th><th>File</th><th>Refs</th>
        </tr>
        {rows}
      </table>
    </div>
  </div>"""

    return f"""
<section class="page-section white" id="snyk">
<div class="container">
  <div class="section-label">Snyk — CLI Dependency Scan</div>
  <h2 class="page-title">Snyk Vulnerability Report</h2>
  <p class="page-desc">CVEs, CVSS scores, exploit maturity, and fix guidance from Snyk's vulnerability database.</p>
  {stat_cards}
  {table_html}
</div>
</section>"""


# ─── OSV section ──────────────────────────────────────────────────────────────
def _build_osv_section(osv_result: dict[str, Any]) -> str:
    issues  = osv_result.get("issues") or []
    status  = osv_result.get("status", "failed")
    error   = osv_result.get("error") or ""
    summary = osv_result.get("summary") or {}
    counts  = _count_by_severity(issues)

    if status == "skipped":
        return f"""
<section class="page-section alt" id="osv">
<div class="container">
  <div class="section-label">OSV.dev — API Vulnerability Scan</div>
  <h2 class="page-title">OSV.dev Cross-Reference</h2>
  <div class="qg-banner" style="background:var(--surface2);border:1px solid var(--border2);" class="fade-in">
    <div><div class="qg-label">OSV Status</div>
    <div class="qg-status" style="color:var(--text3)">SKIPPED</div></div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--text4);">{error}</div>
  </div>
</div></section>"""

    if status == "failed":
        return f"""
<section class="page-section alt" id="osv">
<div class="container">
  <div class="section-label">OSV.dev — API Vulnerability Scan</div>
  <h2 class="page-title">OSV.dev Cross-Reference</h2>
  <div class="qg-banner qg-fail fade-in">
    <div><div class="qg-label">OSV Status</div>
    <div class="qg-status" style="color:var(--red)">FAILED</div></div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--text3);">{error}</div>
  </div>
</div></section>"""

    deps_scanned = summary.get("deps_scanned", 0)

    stat_cards = f"""
  <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin-bottom:20px;" class="fade-in">
    <div class="stat-card" data-accent="red">
      <div class="sc-label">Critical</div>
      <div class="sc-num" style="color:var(--red)">{counts['CRITICAL']}</div>
    </div>
    <div class="stat-card" data-accent="orange">
      <div class="sc-label">High</div>
      <div class="sc-num" style="color:var(--orange)">{counts['HIGH']}</div>
    </div>
    <div class="stat-card" data-accent="yellow">
      <div class="sc-label">Medium</div>
      <div class="sc-num" style="color:var(--yellow)">{counts['MEDIUM']}</div>
    </div>
    <div class="stat-card" data-accent="blue">
      <div class="sc-label">Low</div>
      <div class="sc-num" style="color:var(--blue)">{counts['LOW']}</div>
    </div>
    <div class="stat-card" data-accent="osv">
      <div class="sc-label">Total Vulns</div>
      <div class="sc-num" style="color:var(--osv)">{len(issues)}</div>
    </div>
    <div class="stat-card" data-accent="purple">
      <div class="sc-label">Deps Scanned</div>
      <div class="sc-num" style="color:var(--purple)">{deps_scanned}</div>
    </div>
  </div>"""

    if not issues:
        table_html = """
  <div class="qg-banner qg-pass fade-in">
    <div><div class="qg-label">Result</div>
    <div class="qg-status" style="color:var(--green)">CLEAN</div></div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--green);font-weight:600;">
      No known vulnerabilities found via OSV.dev.</div>
  </div>"""
    else:
        rows = ""
        for iss in issues:
            osv_id   = iss.get("osv_id") or "—"
            cve      = iss.get("cve") or "—"
            pkg      = iss.get("package") or "unknown"
            inst     = iss.get("installed_version") or "?"
            fixed    = ", ".join(iss.get("fixed_versions") or []) or "—"
            sev      = (iss.get("severity") or "UNKNOWN").upper()
            eco      = iss.get("ecosystem") or "?"
            title    = (iss.get("title") or "")[:70]
            published = (iss.get("published") or "")[:10]
            osv_url  = f"https://osv.dev/vulnerability/{osv_id}" if osv_id != "—" else "#"
            file_p   = iss.get("file") or ""
            eco_badge = (
                '<span class="badge badge-blue">PyPI</span>' if eco == "PyPI"
                else '<span class="badge badge-osv">npm</span>'
            )
            rows += f"""<tr>
              <td class="mono"><a href="{osv_url}" target="_blank" style="color:var(--osv)">{osv_id}</a></td>
              <td class="mono" style="color:var(--blue)">{cve}</td>
              <td><strong style="font-size:11px">{pkg}</strong> {eco_badge}</td>
              <td class="ver" style="color:var(--red)">{inst}</td>
              <td class="ver" style="color:var(--green)">{fixed}</td>
              <td>{_sev_chip(sev)}</td>
              <td class="msg">{title}</td>
              <td class="file">{file_p}</td>
              <td style="font-family:var(--mono);font-size:9px;color:var(--text4)">{published}</td>
            </tr>"""
        table_html = f"""
  <div class="card fade-in" style="margin-bottom:20px;">
    <div class="card-header">
      <div class="card-title">OSV.dev Findings ({len(issues)} total, {deps_scanned} deps scanned)</div>
      {_tool_status_pill(status)}
    </div>
    <div class="card-body" style="padding:0;overflow-x:auto;">
      <table class="issues-table">
        <tr>
          <th>OSV ID</th><th>CVE</th><th>Package</th><th>Installed</th>
          <th>Fixed In</th><th>Severity</th><th>Summary</th><th>File</th><th>Published</th>
        </tr>
        {rows}
      </table>
    </div>
  </div>"""

    return f"""
<section class="page-section alt" id="osv">
<div class="container">
  <div class="section-label">OSV.dev — API Vulnerability Scan</div>
  <h2 class="page-title">OSV.dev Cross-Reference</h2>
  <p class="page-desc">Open-source vulnerability database cross-reference covering PyPI and npm ecosystems.</p>
  {stat_cards}
  {table_html}
</div>
</section>"""


# ─── Comparison section ───────────────────────────────────────────────────────
def _build_comparison_section(snyk_issues: list[dict], osv_issues: list[dict]) -> str:
    """Show CVE overlap and unique findings per tool."""
    snyk_cves = {i.get("cve") for i in snyk_issues if i.get("cve")}
    osv_cves  = {i.get("cve") for i in osv_issues  if i.get("cve")}
    overlap   = snyk_cves & osv_cves
    snyk_only = snyk_cves - osv_cves
    osv_only  = osv_cves  - snyk_cves

    snyk_pkgs = Counter(i.get("package") for i in snyk_issues if i.get("package"))
    osv_pkgs  = Counter(i.get("package") for i in osv_issues  if i.get("package"))

    top_snyk = snyk_pkgs.most_common(5)
    top_osv  = osv_pkgs.most_common(5)

    top_snyk_rows = "".join(
        f'<tr><td style="font-family:var(--mono);font-size:10px;color:var(--text2)">{pkg}</td>'
        f'<td style="font-family:var(--mono);font-size:10px;font-weight:700;color:var(--snyk);text-align:right">{cnt}</td></tr>'
        for pkg, cnt in top_snyk
    ) or '<tr><td colspan="2" style="font-size:11px;color:var(--text4);padding:8px 0">No data</td></tr>'

    top_osv_rows = "".join(
        f'<tr><td style="font-family:var(--mono);font-size:10px;color:var(--text2)">{pkg}</td>'
        f'<td style="font-family:var(--mono);font-size:10px;font-weight:700;color:var(--osv);text-align:right">{cnt}</td></tr>'
        for pkg, cnt in top_osv
    ) or '<tr><td colspan="2" style="font-size:11px;color:var(--text4);padding:8px 0">No data</td></tr>'

    return f"""
<section class="page-section white" id="comparison">
<div class="container">
  <div class="section-label">Tool Comparison</div>
  <h2 class="page-title">Snyk vs OSV.dev Analysis</h2>
  <p class="page-desc">CVE overlap and unique findings across both scanning tools.</p>

  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:20px;" class="fade-in">
    <div class="stat-card" data-accent="purple">
      <div class="sc-label">CVE Overlap</div>
      <div class="sc-num" style="color:var(--purple)">{len(overlap)}</div>
      <div class="sc-tag" style="color:var(--text4)">Confirmed by both</div>
    </div>
    <div class="stat-card" data-accent="snyk">
      <div class="sc-label">Snyk Only</div>
      <div class="sc-num" style="color:var(--snyk)">{len(snyk_only)}</div>
      <div class="sc-tag" style="color:var(--text4)">Not in OSV.dev</div>
    </div>
    <div class="stat-card" data-accent="osv">
      <div class="sc-label">OSV Only</div>
      <div class="sc-num" style="color:var(--osv)">{len(osv_only)}</div>
      <div class="sc-tag" style="color:var(--text4)">Not in Snyk</div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;" class="fade-in">
    <div class="card">
      <div class="card-header">
        <div class="card-title">Top Vulnerable Packages (Snyk)</div>
        <span class="badge badge-snyk">SNYK</span>
      </div>
      <div class="card-body" style="padding:0 20px;">
        <table class="metrics-table">{top_snyk_rows}</table>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <div class="card-title">Top Vulnerable Packages (OSV)</div>
        <span class="badge badge-osv">OSV</span>
      </div>
      <div class="card-body" style="padding:0 20px;">
        <table class="metrics-table">{top_osv_rows}</table>
      </div>
    </div>
  </div>
</div>
</section>"""


# ─── All findings section ─────────────────────────────────────────────────────
def _build_all_findings_section(all_issues: list[dict]) -> str:
    if not all_issues:
        return ""

    rows = ""
    for iss in all_issues:
        tool  = (iss.get("tool") or "unknown").lower()
        sev   = (iss.get("severity") or "UNKNOWN").upper()
        msg   = (iss.get("title") or iss.get("message") or "")[:100]
        if len(iss.get("title") or iss.get("message") or "") > 100:
            msg += "…"
        pkg   = iss.get("package") or "—"
        inst  = iss.get("installed_version") or "—"
        fixed = (iss.get("fixed_versions") or ["—"])[0]
        cve   = iss.get("cve") or "—"
        fpath = iss.get("file") or "—"

        tool_badge = (
            '<span class="badge badge-snyk">SNYK</span>' if tool == "snyk"
            else '<span class="badge badge-osv">OSV</span>'
        )
        rows += f"""<tr>
          <td>{tool_badge}</td>
          <td>{_sev_chip(sev)}</td>
          <td class="mono" style="color:var(--blue)">{cve}</td>
          <td><strong style="font-size:11px">{pkg}</strong></td>
          <td class="ver" style="color:var(--red)">{inst}</td>
          <td class="ver" style="color:var(--green)">{fixed}</td>
          <td class="msg">{msg}</td>
          <td class="file">{fpath}</td>
        </tr>"""

    return f"""
<section class="page-section alt" id="findings">
<div class="container">
  <div class="section-label">Consolidated Ledger</div>
  <h2 class="page-title">All Findings</h2>
  <p class="page-desc">Unified view of all issues from Snyk and OSV.dev, sorted by severity.</p>

  <div class="card fade-in">
    <div class="card-header">
      <div class="card-title">All Issues ({len(all_issues)} total)</div>
    </div>
    <div class="card-body" style="padding:0;overflow-x:auto;">
      <table class="issues-table">
        <tr>
          <th>Tool</th><th>Severity</th><th>CVE</th><th>Package</th>
          <th>Installed</th><th>Fixed</th><th>Description</th><th>File</th>
        </tr>
        {rows}
      </table>
    </div>
  </div>
</div>
</section>"""


# ─── Summary text ─────────────────────────────────────────────────────────────
def _build_summary_text(
    snyk_result: dict, osv_result: dict, all_issues: list[dict], project_path: str
) -> str:
    total  = len(all_issues)
    counts = _count_by_severity(all_issues)
    s_st   = snyk_result.get("status", "failed")
    o_st   = osv_result.get("status",  "failed")
    s_cnt  = len(snyk_result.get("issues") or [])
    o_cnt  = len(osv_result.get("issues")  or [])

    if total == 0:
        posture = "excellent — no vulnerabilities detected"
    elif counts["CRITICAL"] > 0:
        posture = f"critical — {counts['CRITICAL']} critical issue(s) require immediate attention"
    elif counts["HIGH"] > 0:
        posture = f"elevated — {counts['HIGH']} high-severity vulnerability(ies) detected"
    elif counts["MEDIUM"] > 0:
        posture = "moderate — medium-severity issues present"
    else:
        posture = "low risk — only informational findings"

    parts = [
        f"Dependency vulnerability scan of <strong>{project_path}</strong> completed. "
        f"<strong>{total} total issue(s)</strong> detected. Overall security posture: <strong>{posture}</strong>."
    ]
    if s_st == "completed":
        parts.append(
            f"Snyk CLI scan identified <strong>{s_cnt} CVE(s)</strong> with full CVSS scoring, "
            f"exploit maturity data, and upgrade path analysis."
        )
    elif s_st == "failed":
        parts.append(f"Snyk scan failed: {snyk_result.get('error', 'unknown error')}.")
    else:
        parts.append("Snyk scan was skipped — no supported manifest files found.")

    if o_st == "completed":
        deps = (osv_result.get("summary") or {}).get("deps_scanned", 0)
        parts.append(
            f"OSV.dev API cross-referenced <strong>{deps} dependencies</strong> against the open-source "
            f"vulnerability database, surfacing <strong>{o_cnt} additional finding(s)</strong>."
        )
    elif o_st == "failed":
        parts.append("OSV.dev scan failed.")
    else:
        parts.append("OSV.dev scan skipped.")

    if counts["CRITICAL"] > 0 or counts["HIGH"] > 0:
        parts.append(
            f"<strong>Immediate action required</strong> for "
            f"{counts['CRITICAL']} CRITICAL and {counts['HIGH']} HIGH severity findings."
        )
    return " ".join(parts)


# ─── Main generator ───────────────────────────────────────────────────────────
def generate_security_report(
    run_id: str,
    project_path: str,
    snyk_result: dict[str, Any],
    osv_result: dict[str, Any],
    workspace: dict[str, Any],
) -> str:
    """
    Generate a self-contained HTML security report from Snyk + OSV results.

    Args:
        run_id       : Unique scan identifier.
        project_path : Scanned project path (displayed in report).
        snyk_result  : Output of SnykScanner.scan_project().
        osv_result   : Output of OSVScanner.scan_project().
        workspace    : Dict with key "report_dir".

    Returns:
        Absolute path to generated HTML file.
    """
    report_dir = workspace.get("report_dir")
    if not report_dir:
        raise ValueError("workspace must contain 'report_dir'")
    os.makedirs(report_dir, exist_ok=True)
    html_path = os.path.join(report_dir, "security_report.html")

    gen_time = datetime.now().strftime("%d %b %Y %H:%M")

    snyk_issues = snyk_result.get("issues") or []
    osv_issues  = osv_result.get("issues")  or []
    all_issues  = sorted(snyk_issues + osv_issues, key=_sev_sort)

    total  = len(all_issues)
    counts = _count_by_severity(all_issues)
    score  = _compute_score(all_issues)

    gate_pass    = counts["CRITICAL"] == 0 and counts["HIGH"] == 0
    gate_status  = "PASS" if gate_pass else "FAIL"
    gate_cls     = "qg-pass" if gate_pass else "qg-fail"
    gate_color   = "var(--green)" if gate_pass else "var(--red)"
    sla_badge_cls = "sla-pass" if gate_pass else "sla-fail"
    pulse_cls     = "pulse-green" if gate_pass else "pulse-red"
    score_color   = "#127a3d" if score >= 70 else ("#c4620a" if score >= 40 else "#c8231f")

    snyk_status = snyk_result.get("status", "failed")
    osv_status  = osv_result.get("status",  "failed")

    js = JS.format(score_val=score, score_color=score_color)

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>BugAudit Security Report — {run_id}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@400;600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>

<!-- TOPBAR -->
<header class="topbar no-print">
  <div class="logo">
    <div class="logo-mark">{BUGAUDIT_LOGO_SVG}</div>
    BugAudit
  </div>
  <div class="topbar-right">
    <div class="nav-dots">
      <button class="nav-dot active" onclick="goTo('cover')"></button>
      <button class="nav-dot" onclick="goTo('summary')"></button>
      <button class="nav-dot" onclick="goTo('snyk')"></button>
      <button class="nav-dot" onclick="goTo('osv')"></button>
      <button class="nav-dot" onclick="goTo('comparison')"></button>
      <button class="nav-dot" onclick="goTo('findings')"></button>
    </div>
    <button class="btn btn-ghost" onclick="window.print()">&#x2193; Export PDF</button>
  </div>
</header>

<!-- COVER -->
<section class="page-section white" id="cover">
<div class="container">
<div class="cover">
  <div class="cover-kicker">BugAudit · Dependency Security Report · {gen_time}</div>
  <h1 class="cover-title">Dependency<br><span>Security Audit</span></h1>
  <p class="cover-sub">Snyk CLI + OSV.dev API dual-engine vulnerability scan for
    <strong>{project_path}</strong>.</p>

  <div class="cover-meta-grid">
    <div class="cover-meta-item"><div class="cmi-label">Run ID</div><div class="cmi-val">{run_id}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Snyk</div>
      <div class="cmi-val" style="color:{'var(--green)' if snyk_status=='completed' else 'var(--red)'}">{snyk_status.upper()}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">OSV.dev</div>
      <div class="cmi-val" style="color:{'var(--green)' if osv_status=='completed' else 'var(--orange)' if osv_status=='skipped' else 'var(--red)'}">{osv_status.upper()}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Total Issues</div>
      <div class="cmi-val" style="color:{'var(--red)' if total>0 else 'var(--green)'}">{total}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Generated</div><div class="cmi-val">{gen_time}</div></div>
  </div>

  <div class="score-section">
    <div class="ring-wrap">
      <canvas id="scoreRing" width="90" height="90"></canvas>
      <div class="ring-center">
        <div class="ring-num">{score}</div>
        <div class="ring-label">SCORE</div>
      </div>
    </div>
    <div>
      <div class="score-info-title">Security Risk Score</div>
      <div class="score-big">{score} / 100</div>
      <div class="sla-badge {sla_badge_cls}">
        <div class="pulse {pulse_cls}"></div>Risk Gate: {gate_status}
      </div>
    </div>
  </div>

  <div class="stat-row">
    <div class="stat-card" data-accent="red">
      <div class="sc-label">Critical</div>
      <div class="sc-num" style="color:var(--red)">{counts['CRITICAL']}</div>
      <div class="sc-tag" style="color:var(--text4)">Immediate action</div>
    </div>
    <div class="stat-card" data-accent="orange">
      <div class="sc-label">High</div>
      <div class="sc-num" style="color:var(--orange)">{counts['HIGH']}</div>
      <div class="sc-tag" style="color:var(--text4)">Remediate soon</div>
    </div>
    <div class="stat-card" data-accent="yellow">
      <div class="sc-label">Medium</div>
      <div class="sc-num" style="color:var(--yellow)">{counts['MEDIUM']}</div>
      <div class="sc-tag" style="color:var(--text4)">Plan remediation</div>
    </div>
    <div class="stat-card" data-accent="blue">
      <div class="sc-label">Low</div>
      <div class="sc-num" style="color:var(--blue)">{counts['LOW']}</div>
      <div class="sc-tag" style="color:var(--text4)">Monitor</div>
    </div>
  </div>

  <div style="background:{'var(--green-bg)' if gate_pass else 'var(--red-bg)'};
    border:1px solid {'var(--green-bdr)' if gate_pass else 'var(--red-bdr)'};
    border-radius:var(--radius-lg);padding:16px 22px;display:flex;align-items:center;
    justify-content:space-between;box-shadow:var(--shadow-sm);max-width:720px;margin-bottom:24px;">
    <div>
      <div style="font-family:var(--mono);font-size:8.5px;letter-spacing:0.14em;color:{gate_color};
        text-transform:uppercase;margin-bottom:3px;font-weight:700;">Risk Gate</div>
      <div style="font-family:var(--sans);font-size:20px;font-weight:800;color:{gate_color}">{gate_status}</div>
    </div>
    <div style="text-align:right;font-family:var(--mono);font-size:10.5px;color:{gate_color};font-weight:600;line-height:1.85;">
      <div>Critical: {"OK" if counts['CRITICAL']==0 else "FAIL"} ({counts['CRITICAL']})</div>
      <div>High: {"OK" if counts['HIGH']==0 else "FAIL"} ({counts['HIGH']})</div>
      <div style="color:var(--text3);font-size:9.5px;margin-top:2px;">
        {"No critical or high vulnerabilities detected" if gate_pass else "Critical/High vulnerabilities must be resolved before deployment"}
      </div>
    </div>
  </div>
</div>
</div>
</section>

<div class="section-divider"></div>

<!-- SUMMARY -->
<section class="page-section alt" id="summary">
<div class="container">
  <div class="section-label">Executive Summary</div>
  <h2 class="page-title">Scan Overview</h2>
  <p class="page-desc">Consolidated findings from Snyk CLI and OSV.dev API scanners.</p>

  <div class="qg-banner {gate_cls} fade-in">
    <div>
      <div class="qg-label">Risk Gate</div>
      <div class="qg-status" style="color:{gate_color}">{gate_status}</div>
    </div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--text3);text-align:right;line-height:2;font-weight:600;">
      <div>Total Issues: {total}</div>
      <div>Snyk (CLI): {len(snyk_issues)}</div>
      <div>OSV.dev (API): {len(osv_issues)}</div>
    </div>
  </div>

  {_build_insights(all_issues, snyk_issues, osv_issues)}

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Severity Breakdown</div></div>
      <div class="card-body">{_build_severity_breakdown(all_issues)}</div>
    </div>
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Tool Distribution</div></div>
      <div class="card-body">
        {_build_tool_dist(snyk_issues, osv_issues)}
        <div style="margin-top:18px;">
          <table class="metrics-table">
            <tr><td>Snyk Status</td><td>{_tool_status_pill(snyk_status)}</td></tr>
            <tr><td>OSV.dev Status</td><td>{_tool_status_pill(osv_status)}</td></tr>
            <tr><td>Total Vulnerabilities</td><td>{total}</td></tr>
            <tr><td>Security Score</td><td style="color:{score_color}">{score} / 100</td></tr>
          </table>
        </div>
      </div>
    </div>
  </div>

  <div class="card fade-in" style="margin-bottom:20px;">
    <div class="card-header"><div class="card-title">Security Analysis</div></div>
    <div class="card-body">
      <p style="font-size:13px;color:var(--text2);line-height:1.75;">
        {_build_summary_text(snyk_result, osv_result, all_issues, project_path)}
      </p>
    </div>
  </div>

  <div class="feed-box fade-in">
    <div class="feed-top">BugAudit Dual-Engine Output</div>
    <div><span class="f-info">[INIT]</span> <span class="f-txt">Security scan started — Run ID: {run_id}</span></div>
    <div><span class="f-info">[INFO]</span> <span class="f-txt">Target: {project_path}</span></div>
    <div><span class="{'f-ok' if snyk_status=='completed' else 'f-err'}">[{'OK' if snyk_status=='completed' else 'FAIL'}]</span> <span class="f-txt">Snyk CLI: {snyk_status.upper()} — {len(snyk_issues)} CVE(s) with CVSS + exploit data</span></div>
    <div><span class="{'f-ok' if osv_status=='completed' else 'f-warn' if osv_status=='skipped' else 'f-err'}">[{'OK' if osv_status=='completed' else 'SKIP' if osv_status=='skipped' else 'FAIL'}]</span> <span class="f-txt">OSV.dev API: {osv_status.upper()} — {len(osv_issues)} vuln(s) cross-referenced</span></div>
    <div><span class="f-info">[SUMS]</span> <span class="f-txt">CRITICAL:{counts['CRITICAL']} HIGH:{counts['HIGH']} MEDIUM:{counts['MEDIUM']} LOW:{counts['LOW']}</span></div>
    <div><span class="{'f-ok' if gate_pass else 'f-err'}">[{'PASS' if gate_pass else 'FAIL'}]</span> <span class="f-txt">Risk gate: {gate_status} — Score: {score}/100 — Report ready <span class="feed-cursor"></span></span></div>
  </div>
</div>
</section>

<div class="section-divider"></div>

{_build_snyk_section(snyk_result)}

<div class="section-divider"></div>

{_build_osv_section(osv_result)}

<div class="section-divider"></div>

{_build_comparison_section(snyk_issues, osv_issues)}

<div class="section-divider"></div>

{_build_all_findings_section(all_issues)}

<div class="section-divider"></div>

<!-- SCORE FOOTER -->
<section class="page-section white">
<div class="container">
  <div class="score-index-wrap">
    <div class="score-index-label">Security Risk Score</div>
    <div class="score-index-num">{score}<span class="score-index-denom">/100</span></div>
  </div>
</div>
</section>

<footer class="report-footer">
  Confidential Security Report &nbsp;·&nbsp; Internal Use Only &nbsp;·&nbsp;
  BugAudit &nbsp;·&nbsp; Snyk CLI + OSV.dev API &nbsp;·&nbsp; {gen_time}
</footer>

<script>{js}</script>
</body>
</html>"""

    with open(html_path, "w", encoding="utf-8") as fh:
        fh.write(html)

    return html_path