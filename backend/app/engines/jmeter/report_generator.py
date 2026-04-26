"""
BugAudit Performance Testing HTML Report Generator
Generates a self-contained HTML report from JMeter performance test metrics.
Supports: test profiles, auth, multi-endpoint, assertions, spike, think time.
"""

import os
import json
from datetime import datetime


# ─── Color constants (kept for reference / future chart use) ─────────────────
PRIMARY      = "#2C3E50"
SECONDARY    = "#34495E"
ACCENT_BLUE  = "#2980B9"
ACCENT_GREEN = "#27AE60"
ACCENT_RED   = "#E74C3C"
ACCENT_ORANGE= "#F39C12"
ACCENT_PURPLE= "#8E44AD"
LIGHT_BG     = "#F4F6F7"
BORDER       = "#BDC3C7"
WHITE        = "#FFFFFF"


# ─── SVG Logos ───────────────────────────────────────────────────────────────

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

BUGAUDIT_LOGO_SMALL_SVG = """<svg width="18" height="18" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none">
  <circle cx="100" cy="100" r="38" stroke="#0D2040" stroke-width="8" fill="white"/>
  <line x1="100" y1="72" x2="100" y2="92" stroke="#0D2040" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="100" cy="92" r="3" fill="#0D2040"/>
  <polyline points="78,95 90,95 90,100 82,100" stroke="#0D2040" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <circle cx="78" cy="95" r="3" fill="#0D2040"/>
  <circle cx="100" cy="108" r="3" fill="#0D2040"/>
  <path d="M82,28 Q100,20 118,28" stroke="#0D2040" stroke-width="8" stroke-linecap="round" fill="none"/>
  <path d="M148,52 Q162,68 158,88" stroke="#0D2040" stroke-width="8" stroke-linecap="round" fill="none"/>
  <path d="M158,112 Q162,132 148,148" stroke="#0D2040" stroke-width="8" stroke-linecap="round" fill="none"/>
  <path d="M118,172 Q100,180 82,172" stroke="#0D2040" stroke-width="8" stroke-linecap="round" fill="none"/>
  <path d="M52,148 Q38,132 42,112" stroke="#0D2040" stroke-width="8" stroke-linecap="round" fill="none"/>
  <path d="M42,88 Q38,68 52,52" stroke="#0D2040" stroke-width="8" stroke-linecap="round" fill="none"/>
  <circle cx="100" cy="22" r="13" fill="#0D2040"/>
  <circle cx="100" cy="22" r="9" fill="url(#blueGlow2)"/>
  <circle cx="159" cy="57" r="13" fill="#0D2040"/>
  <circle cx="159" cy="57" r="9" fill="url(#blueGlow2)"/>
  <circle cx="159" cy="143" r="13" fill="#0D2040"/>
  <circle cx="159" cy="143" r="9" fill="url(#blueGlow2)"/>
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


# ─── CSS ─────────────────────────────────────────────────────────────────────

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
  --green:    #127a3d;
  --green-bg: #edfaf4;
  --green-bdr:#a3e5c0;
  --purple:   #6d29e0;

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
  --shadow-xl:  0 20px 48px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.06);

  --max-w: 1080px;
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
.nav-dot.active { background: var(--blue); transform: scale(1.2); }

/* ── SECTIONS ── */
.page-section { padding: 52px 0; }
.page-section.alt { background: var(--surface2); }
.page-section.white { background: var(--surface); }

/* ── TYPOGRAPHY ── */
.section-label {
  font-family: var(--mono); font-size: 9.5px; font-weight: 700;
  letter-spacing: 0.18em; color: var(--blue); text-transform: uppercase;
  margin-bottom: 8px; display: flex; align-items: center; gap: 8px;
}
.section-label::before { content: ''; width: 16px; height: 2px; background: var(--blue); border-radius: 2px; }
.page-title { font-family: var(--sans); font-size: 24px; font-weight: 800; letter-spacing: -0.025em; color: var(--text1); margin-bottom: 5px; }
.page-desc { font-size: 13px; color: var(--text3); margin-bottom: 28px; max-width: 520px; line-height: 1.65; }

/* ── CARDS ── */
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm); transition: box-shadow 0.2s; }
.card:hover { box-shadow: var(--shadow); }
.card-header { padding: 14px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: var(--surface2); }
.card-title { font-family: var(--sans); font-size: 12px; font-weight: 700; color: var(--text1); letter-spacing: 0.01em; }
.card-body { padding: 20px; }

/* ── COVER ── */
.cover { padding: 52px 0 44px; position: relative; overflow: hidden; }
.cover::before { content: ''; position: absolute; top: -80px; right: -120px; width: 420px; height: 420px; background: radial-gradient(circle, rgba(29,86,216,0.06) 0%, transparent 70%); pointer-events: none; }
.cover::after  { content: ''; position: absolute; bottom: -40px; left: -60px; width: 300px; height: 300px; background: radial-gradient(circle, rgba(10,133,160,0.04) 0%, transparent 70%); pointer-events: none; }
.cover-kicker { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.18em; color: var(--text4); text-transform: uppercase; margin-bottom: 14px; display: flex; align-items: center; gap: 8px; }
.cover-kicker::before { content: ''; width: 14px; height: 1px; background: var(--text4); }
.cover-title { font-family: var(--sans); font-size: 40px; font-weight: 800; line-height: 1.08; letter-spacing: -0.03em; color: var(--text1); margin-bottom: 5px; }
.cover-title span { color: var(--blue); }
.cover-sub { font-size: 13.5px; color: var(--text3); margin-bottom: 28px; max-width: 480px; line-height: 1.65; }

/* ── COVER META ── */
.cover-meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; margin-bottom: 28px; max-width: 700px; box-shadow: var(--shadow-sm); }
.cover-meta-item { background: var(--surface); padding: 14px 18px; }
.cmi-label { font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em; color: var(--text4); text-transform: uppercase; margin-bottom: 5px; font-weight: 600; }
.cmi-val { font-family: var(--mono); font-size: 11.5px; color: var(--text1); font-weight: 700; word-break: break-all; }

/* ── SCORE SECTION ── */
.score-section { display: flex; align-items: center; gap: 24px; margin-bottom: 28px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px 24px; max-width: 420px; box-shadow: var(--shadow-sm); }
.ring-wrap { position: relative; width: 90px; height: 90px; flex-shrink: 0; }
.ring-wrap canvas { position: absolute; top: 0; left: 0; }
.ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ring-num { font-family: var(--sans); font-size: 22px; font-weight: 800; color: var(--text1); line-height: 1; }
.ring-label { font-family: var(--mono); font-size: 7.5px; color: var(--text4); letter-spacing: 0.12em; margin-top: 2px; font-weight: 600; }
.score-info-title { font-family: var(--mono); font-size: 10px; font-weight: 600; color: var(--text3); margin-bottom: 3px; letter-spacing: 0.04em; }
.score-big { font-family: var(--sans); font-size: 22px; font-weight: 800; color: var(--text1); margin-bottom: 8px; }
.sla-badge { display: inline-flex; align-items: center; gap: 6px; border-radius: 99px; padding: 4px 11px; font-family: var(--mono); font-size: 9.5px; font-weight: 700; letter-spacing: 0.05em; }
.sla-pass { background: var(--green-bg); border: 1px solid var(--green-bdr); color: var(--green); }
.sla-fail { background: var(--red-bg); border: 1px solid var(--red-bdr); color: var(--red); }
.pulse { width: 6px; height: 6px; border-radius: 50%; animation: pulse 2s infinite; flex-shrink: 0; }
.pulse-red { background: var(--red); }
.pulse-green { background: var(--green); }
@keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .4; transform: scale(1.5); } }

/* ── STAT ROW ── */
.stat-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
.stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 16px 18px 14px; position: relative; overflow: hidden; box-shadow: var(--shadow-sm); transition: box-shadow 0.2s, transform 0.15s; }
.stat-card:hover { box-shadow: var(--shadow); transform: translateY(-1px); }
.stat-card::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2.5px; background: var(--accent, var(--blue)); border-radius: 0 0 var(--radius-lg) var(--radius-lg); }
.stat-card[data-accent=red]::after    { --accent: var(--red); }
.stat-card[data-accent=orange]::after { --accent: var(--orange); }
.stat-card[data-accent=blue]::after   { --accent: var(--blue); }
.stat-card[data-accent=green]::after  { --accent: var(--green); }
.stat-card[data-accent=purple]::after { --accent: var(--purple); }
.sc-label { font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em; color: var(--text4); text-transform: uppercase; margin-bottom: 8px; font-weight: 600; }
.sc-num { font-family: var(--sans); font-size: 30px; font-weight: 800; color: var(--text1); line-height: 1; margin-bottom: 3px; }
.sc-tag { font-family: var(--mono); font-size: 9.5px; font-weight: 600; }

/* ── SLA BANNER ── */
.sla-banner { border-radius: var(--radius-lg); padding: 16px 22px; display: flex; align-items: center; justify-content: space-between; max-width: 700px; box-shadow: var(--shadow-sm); margin-bottom: 24px; }
.sla-banner.pass { background: var(--green-bg); border: 1px solid var(--green-bdr); }
.sla-banner.fail { background: var(--red-bg); border: 1px solid var(--red-bdr); }
.sla-banner-level { font-family: var(--sans); font-size: 20px; font-weight: 800; }

/* ── QG BANNER ── */
.qg-banner { border-radius: var(--radius-lg); padding: 16px 22px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; box-shadow: var(--shadow-sm); }
.qg-fail { background: var(--red-bg); border: 1px solid var(--red-bdr); }
.qg-pass { background: var(--green-bg); border: 1px solid var(--green-bdr); }
.qg-label { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.12em; color: var(--text4); text-transform: uppercase; margin-bottom: 3px; font-weight: 600; }
.qg-status { font-family: var(--sans); font-size: 18px; font-weight: 800; }

/* ── METRICS TABLE ── */
.metrics-table { width: 100%; border-collapse: collapse; }
.metrics-table tr { border-bottom: 1px solid var(--border); }
.metrics-table tr:last-child { border-bottom: none; }
.metrics-table td { padding: 10px 0; font-size: 12.5px; }
.metrics-table td:first-child { color: var(--text3); width: 60%; }
.metrics-table td:last-child { font-family: var(--mono); font-weight: 700; color: var(--text1); text-align: right; }

/* ── SEV BREAKDOWN ── */
.sev-row { display: grid; grid-template-columns: 82px 1fr 44px; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
.sev-row:last-child { border-bottom: none; }
.sev-chip { font-family: var(--mono); font-size: 8.5px; font-weight: 700; padding: 4px 9px; border-radius: var(--radius-sm); text-align: center; letter-spacing: 0.07em; }
.sev-bar-track { height: 5px; background: var(--bg); border-radius: 3px; overflow: hidden; }
.sev-bar-fill  { height: 5px; border-radius: 3px; transition: width 0.6s ease; }
.sev-count { font-family: var(--mono); font-size: 12px; font-weight: 700; text-align: right; }

/* ── BADGES ── */
.badge { font-family: var(--mono); font-size: 8.5px; font-weight: 700; padding: 3px 8px; border-radius: var(--radius-xs); letter-spacing: 0.05em; }
.badge-pass { background: var(--green-bg); color: var(--green); border: 1px solid var(--green-bdr); }
.badge-fail { background: var(--red-bg);   color: var(--red);   border: 1px solid var(--red-bdr); }
.badge-warn { background: var(--orange-bg);color: var(--orange);border: 1px solid var(--orange-bdr); }

/* ── DIST BAR ── */
.dist-grid { display: grid; grid-template-columns: 140px 1fr 60px; gap: 10px; align-items: center; margin-bottom: 10px; }
.dist-label { font-family: var(--mono); font-size: 9.5px; color: var(--text3); font-weight: 600; }
.dist-track { height: 6px; background: var(--bg); border-radius: 4px; overflow: hidden; }
.dist-fill  { height: 6px; border-radius: 4px; transition: width 0.6s ease; }
.dist-count { font-family: var(--mono); font-size: 9.5px; color: var(--text4); text-align: right; font-weight: 600; }

/* ── CONFIG TABLE ── */
.cfg-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
.cfg-item { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 14px 16px; box-shadow: var(--shadow-xs); }
.cfg-key { font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em; color: var(--text4); text-transform: uppercase; margin-bottom: 6px; font-weight: 600; }
.cfg-val { font-family: var(--mono); font-size: 12.5px; color: var(--text1); font-weight: 700; }

/* ── ENDPOINT TABLE ── */
.ep-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
.ep-table th { background: var(--text1); color: white; font-family: var(--mono); font-size: 8.5px; font-weight: 700; padding: 9px 12px; text-align: left; letter-spacing: 0.08em; }
.ep-table td { padding: 9px 12px; font-size: 11.5px; border-bottom: 1px solid var(--border); }
.ep-table tr:last-child td { border-bottom: none; }
.ep-table tr:nth-child(even) td { background: var(--surface2); }
.ep-table td:first-child { font-family: var(--mono); font-weight: 700; color: var(--blue); }
.ep-table td:nth-child(3) { font-family: var(--mono); font-size: 10px; }

/* ── FEED BOX ── */
.feed-box { background: #0d1117; border: 1px solid rgba(255,255,255,0.07); border-radius: var(--radius-lg); padding: 18px 20px; font-family: var(--mono); font-size: 11px; line-height: 1.95; box-shadow: var(--shadow); }
.feed-top { font-size: 8.5px; letter-spacing: 0.2em; color: rgba(255,255,255,0.3); text-transform: uppercase; margin-bottom: 12px; font-weight: 600; }
.f-ok   { color: #4ade80; font-weight: 700; }
.f-info { color: #60a5fa; font-weight: 700; }
.f-warn { color: #facc15; font-weight: 700; }
.f-err  { color: #f87171; font-weight: 700; }
.f-txt  { color: rgba(255,255,255,0.55); }
.feed-cursor { display: inline-block; width: 6px; height: 12px; background: #60a5fa; animation: blink 1.1s step-end infinite; vertical-align: middle; }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

/* ── SCORE INDEX ── */
.score-index-wrap { text-align: center; padding: 40px 0 16px; }
.score-index-label { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.18em; color: var(--text4); text-transform: uppercase; margin-bottom: 8px; font-weight: 700; }
.score-index-num { font-family: var(--sans); font-size: 60px; font-weight: 900; color: var(--text1); line-height: 1; }
.score-index-denom { font-size: 22px; color: var(--text4); }

/* ── FOOTER ── */
.report-footer { background: var(--surface); border-top: 1px solid var(--border); padding: 22px 0; text-align: center; font-family: var(--mono); font-size: 8.5px; letter-spacing: 0.14em; color: var(--text4); text-transform: uppercase; font-weight: 600; }
.section-divider { height: 1px; background: var(--border); margin: 0; }

/* ── FADE-IN ── */
.fade-in { opacity: 0; transform: translateY(10px); transition: opacity 0.45s ease, transform 0.45s ease; }
.fade-in.visible { opacity: 1; transform: none; }

::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--text4); }
"""

JS = """
/* ── SCORE RING ── */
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
drawRing('scoreRing', {score_val}, '{score_color}');

/* ── NAV DOTS ── */
const dots = document.querySelectorAll('.nav-dot');
window.addEventListener('scroll', () => {{
  let cur = 0;
  ['cover','summary','config','metrics'].forEach((id, i) => {{
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 200) cur = i;
  }});
  dots.forEach((d, i) => d.classList.toggle('active', i === cur));
}});
function scrollTo(id) {{ document.getElementById(id).scrollIntoView({{ behavior: 'smooth' }}); }}

/* ── FADE-IN OBSERVER ── */
const obs = new IntersectionObserver(entries => {{
  entries.forEach(e => {{ if (e.isIntersecting) e.target.classList.add('visible'); }});
}}, {{ threshold: 0.06 }});
document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));
"""


# ─── Summary Text ─────────────────────────────────────────────────────────────

def _build_summary_text(metrics: dict, config: dict) -> str:
    total = metrics.get('total_requests', 0)
    avg_rt = metrics.get('avg_response_time_ms', 0)
    err_rate = metrics.get('error_rate', 0.0)
    throughput = metrics.get('throughput_req_per_sec', 0)
    profile = config.get('test_profile') or 'custom'

    if err_rate == 0:
        health = "excellent — zero errors recorded"
    elif err_rate < 1:
        health = "good — error rate below 1%"
    elif err_rate < 5:
        health = "moderate — error rate warrants investigation"
    else:
        health = "poor — high error rate detected"

    if avg_rt < 100:
        perf = "fast response times"
    elif avg_rt < 500:
        perf = "acceptable response times"
    else:
        perf = "slow response times that may impact user experience"

    summary = (
        f"This <strong>{profile}</strong> test processed <strong>{total:,}</strong> total requests "
        f"with an average response time of <strong>{avg_rt} ms</strong>, indicating {perf}. "
        f"System health was <strong>{health}</strong>. "
        f"The platform sustained a throughput of <strong>{throughput} req/s</strong> under configured load."
    )

    if config.get('think_time_ms') and config['think_time_ms'] > 0:
        summary += f" A think time of <strong>{config['think_time_ms']}ms</strong> was applied to simulate realistic user pacing."

    if config.get('auth'):
        auth_type = config['auth'].get('type', 'unknown')
        summary += f" Requests were authenticated using <strong>{auth_type}</strong> authentication."

    endpoints = config.get('endpoints')
    if endpoints:
        summary += f" The test covered <strong>{len(endpoints)}</strong> endpoints in sequence per virtual user."

    return summary


# ─── Main Generator ───────────────────────────────────────────────────────────

def generate_pdf_report(run_id: str, config: dict, metrics: dict, workspace: dict) -> str:
    """
    Generates an HTML performance report styled like the BugAudit security report.
    Accepts the same arguments as before:
      run_id    - unique test run identifier
      config    - test configuration dict
      metrics   - performance metrics dict
      workspace - must contain 'report_dir'
    Returns the path to the generated HTML file.
    """

    report_dir = workspace.get("report_dir")
    if not report_dir:
        raise ValueError("workspace dictionary must contain 'report_dir'")

    os.makedirs(report_dir, exist_ok=True)
    html_path = os.path.join(report_dir, "performance_report.html")

    # ── Derived values ──────────────────────────────────────────────────────
    gen_time  = datetime.now().strftime("%d %b %Y %H:%M")
    profile   = (config.get('test_profile') or 'Custom').upper()

    total_req  = metrics.get('total_requests', 0)
    success    = metrics.get('success_requests', 0)
    failed     = metrics.get('failed_requests', 0)
    avg_rt     = metrics.get('avg_response_time_ms', 0)
    min_rt     = metrics.get('min_response_time_ms', 0)
    max_rt     = metrics.get('max_response_time_ms', 0)
    p90        = metrics.get('p90_latency_ms', 0)
    p95        = metrics.get('p95_latency_ms', 0)
    err_rate   = metrics.get('error_rate', 0.0)
    throughput = metrics.get('throughput_req_per_sec', 0)

    # SLA check: pass if error rate < 1% and avg RT < 500ms
    sla_pass      = err_rate < 1 and avg_rt < 500
    sla_status    = "PASS" if sla_pass else "FAIL"
    sla_cls       = "pass" if sla_pass else "fail"
    sla_color     = "var(--green)" if sla_pass else "var(--red)"
    sla_badge_cls = "sla-pass" if sla_pass else "sla-fail"
    pulse_cls     = "pulse-green" if sla_pass else "pulse-red"

    # Score ring: invert error rate to get a "health score" 0-100
    score_val   = max(0, min(100, int(100 - err_rate * 10 - (max(0, avg_rt - 200) / 20))))
    score_color = "#127a3d" if score_val >= 70 else ("#c4620a" if score_val >= 40 else "#c8231f")

    # Response time classification bars (relative to max_rt)
    max_for_bar = max_rt or 1
    avg_pct  = f"{int(avg_rt  / max_for_bar * 100)}%"
    min_pct  = f"{int(min_rt  / max_for_bar * 100)}%"
    p90_pct  = f"{int(p90     / max_for_bar * 100)}%"
    p95_pct  = f"{int(p95     / max_for_bar * 100)}%"
    max_pct  = "100%"

    # Success ratio bars
    total_for_bar = total_req or 1
    succ_pct = f"{int(success / total_for_bar * 100)}%"
    fail_pct = f"{int(failed  / total_for_bar * 100)}%"

    # JS with substituted values
    js_rendered = JS.format(
        score_val=score_val,
        score_color=score_color,
    )

    # ── Build HTML ──────────────────────────────────────────────────────────
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>BugAudit Performance Report — {run_id}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@400;600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>

<!-- ── TOPBAR ── -->
<header class="topbar no-print">
  <div class="logo">
    <div class="logo-mark">{BUGAUDIT_LOGO_SVG}</div>
    BugAudit
  </div>
  <div class="topbar-right">
    <div class="nav-dots">
      <button class="nav-dot active" onclick="scrollTo('cover')"></button>
      <button class="nav-dot" onclick="scrollTo('summary')"></button>
      <button class="nav-dot" onclick="scrollTo('config')"></button>
      <button class="nav-dot" onclick="scrollTo('metrics')"></button>
    </div>
    <button class="btn btn-ghost" onclick="window.print()">&#x2193; Export PDF</button>
  </div>
</header>

<!-- ── COVER ── -->
<section class="page-section white" id="cover">
<div class="container">
<div class="cover">
  <div class="cover-kicker">BugAudit · Performance Testing Report · {gen_time}</div>
  <h1 class="cover-title">Performance<br><span>Test Report</span></h1>
  <p class="cover-sub">Apache JMeter load test results for <strong>{config.get('target_url', 'N/A')}</strong> — {profile} profile.</p>

  <div class="cover-meta-grid">
    <div class="cover-meta-item"><div class="cmi-label">Run ID</div><div class="cmi-val">{run_id}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Profile</div><div class="cmi-val">{profile}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Method</div><div class="cmi-val">{config.get('method', 'GET').upper()}</div></div>
    <div class="cover-meta-item"><div class="cmi-label">Generated</div><div class="cmi-val">{gen_time}</div></div>
  </div>

  <div class="score-section">
    <div class="ring-wrap">
      <canvas id="scoreRing" width="90" height="90"></canvas>
      <div class="ring-center">
        <div class="ring-num">{score_val}</div>
        <div class="ring-label">HEALTH</div>
      </div>
    </div>
    <div>
      <div class="score-info-title">Performance Health Score</div>
      <div class="score-big">{score_val} / 100</div>
      <div class="sla-badge {sla_badge_cls}"><div class="pulse {pulse_cls}"></div>SLA: {sla_status}</div>
    </div>
  </div>

  <div class="stat-row">
    <div class="stat-card" data-accent="blue">
      <div class="sc-label">Total Requests</div>
      <div class="sc-num" style="color:var(--blue)">{total_req:,}</div>
      <div class="sc-tag" style="color:var(--text4)">All requests</div>
    </div>
    <div class="stat-card" data-accent="green">
      <div class="sc-label">Success</div>
      <div class="sc-num" style="color:var(--green)">{success:,}</div>
      <div class="sc-tag" style="color:var(--green)">&#9679; {succ_pct} rate</div>
    </div>
    <div class="stat-card" data-accent="red">
      <div class="sc-label">Failed</div>
      <div class="sc-num" style="color:var(--red)">{failed:,}</div>
      <div class="sc-tag" style="color:var(--text4)">{fail_pct} of total</div>
    </div>
    <div class="stat-card" data-accent="purple">
      <div class="sc-label">Throughput</div>
      <div class="sc-num" style="color:var(--purple)">{throughput}</div>
      <div class="sc-tag" style="color:var(--text4)">req / sec</div>
    </div>
  </div>

  <div class="sla-banner {sla_cls}">
    <div>
      <div style="font-family:var(--mono);font-size:8.5px;letter-spacing:0.14em;color:{sla_color};text-transform:uppercase;margin-bottom:3px;font-weight:700;">SLA Status</div>
      <div class="sla-banner-level" style="color:{sla_color}">{sla_status}</div>
    </div>
    <div style="text-align:right;font-family:var(--mono);font-size:10.5px;color:{sla_color};font-weight:600;line-height:1.85;">
      <div>Error Rate: {"OK" if err_rate < 1 else "FAIL"} ({err_rate}%)</div>
      <div>Avg Response Time: {"OK" if avg_rt < 500 else "FAIL"} ({avg_rt} ms)</div>
      <div style="color:var(--text3);font-size:9.5px;margin-top:2px;">{"All thresholds met" if sla_pass else "Thresholds exceeded — review required"}</div>
    </div>
  </div>
</div>
</div>
</section>

<div class="section-divider"></div>

<!-- ── SUMMARY ── -->
<section class="page-section alt" id="summary">
<div class="container">
  <div class="section-label">Executive Summary</div>
  <h2 class="page-title">Test Overview</h2>
  <p class="page-desc">Performance summary and key health indicators from the completed JMeter load test run.</p>

  <div class="qg-banner {'qg-pass' if sla_pass else 'qg-fail'} fade-in">
    <div>
      <div class="qg-label">SLA Gate</div>
      <div class="qg-status" style="color:{sla_color}">{sla_status}</div>
    </div>
    <div style="font-family:var(--mono);font-size:10px;color:var(--text3);text-align:right;line-height:2;font-weight:600;">
      <div>Error Rate: {err_rate}%</div>
      <div>Avg RT: {avg_rt} ms</div>
      <div>Throughput: {throughput} req/s</div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Response Time Breakdown</div></div>
      <div class="card-body">
        <div class="dist-grid">
          <div class="dist-label">Avg ({avg_rt} ms)</div>
          <div class="dist-track"><div class="dist-fill" style="width:{avg_pct};background:var(--blue)"></div></div>
          <div class="dist-count">{avg_rt} ms</div>
        </div>
        <div class="dist-grid">
          <div class="dist-label">Min ({min_rt} ms)</div>
          <div class="dist-track"><div class="dist-fill" style="width:{min_pct};background:var(--green)"></div></div>
          <div class="dist-count">{min_rt} ms</div>
        </div>
        <div class="dist-grid">
          <div class="dist-label">Max ({max_rt} ms)</div>
          <div class="dist-track"><div class="dist-fill" style="width:{max_pct};background:var(--red)"></div></div>
          <div class="dist-count">{max_rt} ms</div>
        </div>
        <div class="dist-grid">
          <div class="dist-label">P90 ({p90} ms)</div>
          <div class="dist-track"><div class="dist-fill" style="width:{p90_pct};background:var(--orange)"></div></div>
          <div class="dist-count">{p90} ms</div>
        </div>
        <div class="dist-grid">
          <div class="dist-label">P95 ({p95} ms)</div>
          <div class="dist-track"><div class="dist-fill" style="width:{p95_pct};background:var(--purple)"></div></div>
          <div class="dist-count">{p95} ms</div>
        </div>
      </div>
    </div>
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Request Distribution</div></div>
      <div class="card-body">
        <div class="sev-row">
          <div class="sev-chip badge-pass">SUCCESS</div>
          <div class="sev-bar-track"><div class="sev-bar-fill" style="width:{succ_pct};background:var(--green)"></div></div>
          <div class="sev-count" style="color:var(--green)">{success:,}</div>
        </div>
        <div class="sev-row">
          <div class="sev-chip badge-fail">FAILED</div>
          <div class="sev-bar-track"><div class="sev-bar-fill" style="width:{fail_pct};background:var(--red)"></div></div>
          <div class="sev-count" style="color:var(--red)">{failed:,}</div>
        </div>
        <div style="margin-top:18px;">
          <table class="metrics-table">
            <tr><td>Total Requests</td><td>{total_req:,}</td></tr>
            <tr><td>Error Rate</td><td style="color:{'var(--green)' if err_rate < 1 else 'var(--red)'}">{err_rate}%</td></tr>
            <tr><td>Throughput</td><td>{throughput} req/s</td></tr>
          </table>
        </div>
      </div>
    </div>
  </div>

  <div class="card fade-in" style="margin-bottom:20px;">
    <div class="card-header"><div class="card-title">Performance Analysis</div></div>
    <div class="card-body">
      <p style="font-size:13px;color:var(--text2);line-height:1.75;">{_build_summary_text(metrics, config)}</p>
    </div>
  </div>

  <div class="feed-box fade-in">
    <div class="feed-top">JMeter Engine Output</div>
    <div><span class="f-ok">[OK]</span> <span class="f-txt">Test run initialised — Run ID: {run_id}</span></div>
    <div><span class="f-info">[INFO]</span> <span class="f-txt">Target: {config.get('target_url', 'N/A')} [{config.get('method', 'GET').upper()}]</span></div>
    <div><span class="f-info">[INFO]</span> <span class="f-txt">Profile: {profile} — Threads: {config.get('threads', 0)}, Ramp-up: {config.get('ramp_up', 0)}s</span></div>
    <div><span class="f-info">[INFO]</span> <span class="f-txt">Total requests dispatched: {total_req:,}</span></div>
    <div><span class="f-ok">[OK]</span> <span class="f-txt">Successful responses: {success:,}</span></div>
    {"<div><span class='f-err'>[FAIL]</span> <span class='f-txt'>Failed responses: " + str(failed) + " — error rate " + str(err_rate) + "%</span></div>" if failed > 0 else "<div><span class='f-ok'>[OK]</span> <span class='f-txt'>Zero failures recorded — error rate 0%</span></div>"}
    <div><span class="f-info">[INFO]</span> <span class="f-txt">Avg response time: {avg_rt} ms | P90: {p90} ms | P95: {p95} ms</span></div>
    <div><span class="f-{'ok' if sla_pass else 'err'}">[{'PASS' if sla_pass else 'FAIL'}]</span> <span class="f-txt">SLA gate: {sla_status} — Report generated <span class="feed-cursor"></span></span></div>
  </div>
</div>
</section>

<div class="section-divider"></div>

<!-- ── CONFIG ── -->
<section class="page-section white" id="config">
<div class="container">
  <div class="section-label">Test Configuration</div>
  <h2 class="page-title">Load Parameters</h2>
  <p class="page-desc">Full configuration applied to this test run including threads, ramp-up, duration, and optional features.</p>

  <div class="cfg-grid fade-in">
    <div class="cfg-item"><div class="cfg-key">Threads (VUs)</div><div class="cfg-val">{config.get('threads', 0)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Ramp-up (s)</div><div class="cfg-val">{config.get('ramp_up', 0)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Duration (s)</div><div class="cfg-val">{config.get('duration', 0)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Loops</div><div class="cfg-val">{config.get('loops', 0)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Think Time (ms)</div><div class="cfg-val">{config.get('think_time_ms', 0)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Authentication</div><div class="cfg-val">{config.get('auth', {}).get('type', 'None').upper() if config.get('auth') else 'None'}</div></div>
  </div>

  {_build_spike_section(config)}

  {_build_endpoints_section(config)}

  {_build_assertions_section(config)}

</div>
</section>

<div class="section-divider"></div>

<!-- ── METRICS ── -->
<section class="page-section alt" id="metrics">
<div class="container">
  <div class="section-label">Performance Metrics</div>
  <h2 class="page-title">Full Metrics Ledger</h2>
  <p class="page-desc">Complete performance data captured during the test run.</p>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Request Metrics</div></div>
      <div class="card-body">
        <table class="metrics-table">
          <tr><td>Total Requests</td><td>{total_req:,}</td></tr>
          <tr><td>Success Requests</td><td style="color:var(--green)">{success:,}</td></tr>
          <tr><td>Failed Requests</td><td style="color:var(--red)">{failed:,}</td></tr>
          <tr><td>Error Rate</td><td style="color:{'var(--green)' if err_rate < 1 else 'var(--red)'}">{err_rate}%</td></tr>
          <tr><td>Throughput</td><td>{throughput} req/s</td></tr>
        </table>
      </div>
    </div>
    <div class="card fade-in">
      <div class="card-header"><div class="card-title">Latency Metrics</div></div>
      <div class="card-body">
        <table class="metrics-table">
          <tr><td>Avg Response Time</td><td>{avg_rt} ms</td></tr>
          <tr><td>Min Response Time</td><td style="color:var(--green)">{min_rt} ms</td></tr>
          <tr><td>Max Response Time</td><td style="color:var(--red)">{max_rt} ms</td></tr>
          <tr><td>P90 Latency</td><td style="color:var(--orange)">{p90} ms</td></tr>
          <tr><td>P95 Latency</td><td style="color:var(--orange)">{p95} ms</td></tr>
        </table>
      </div>
    </div>
  </div>

  <div class="score-index-wrap">
    <div class="score-index-label">Performance Health Score</div>
    <div class="score-index-num">{score_val}<span class="score-index-denom">/100</span></div>
  </div>
</div>
</section>

<footer class="report-footer">
  Confidential Performance Report &nbsp;·&nbsp; Internal Use Only &nbsp;·&nbsp; BugAudit Performance Engine &nbsp;·&nbsp; Powered by Apache JMeter &nbsp;·&nbsp; {gen_time}
</footer>

<script>{js_rendered}</script>
</body>
</html>"""

    with open(html_path, "w", encoding="utf-8") as fh:
        fh.write(html)

    return html_path


# ─── Config Section Helpers ───────────────────────────────────────────────────

def _build_spike_section(config: dict) -> str:
    sc = config.get('spike_config')
    if not sc:
        return ""
    return f"""
  <div class="section-label" style="margin-top:28px;">Spike Configuration</div>
  <div class="cfg-grid fade-in" style="margin-bottom:20px;">
    <div class="cfg-item"><div class="cfg-key">Spike Users</div><div class="cfg-val" style="color:var(--orange)">{sc.get('spike_users', 0)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Spike Duration (s)</div><div class="cfg-val">{sc.get('spike_duration_seconds', 0)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Recovery Users</div><div class="cfg-val">{sc.get('recovery_users', 0)}</div></div>
    <div class="cfg-item"><div class="cfg-key">Recovery Duration (s)</div><div class="cfg-val">{sc.get('recovery_duration_seconds', 0)}</div></div>
  </div>"""


def _build_endpoints_section(config: dict) -> str:
    endpoints = config.get('endpoints')
    if not endpoints:
        return ""
    rows = ""
    for i, ep in enumerate(endpoints, 1):
        rows += f"""<tr>
          <td>{i}</td>
          <td style="word-break:break-all;">{ep.get('url', 'N/A')}</td>
          <td><span class="badge badge-pass">{ep.get('method', 'GET')}</span></td>
          <td>{ep.get('expected_status', 200)}</td>
        </tr>"""
    return f"""
  <div class="section-label" style="margin-top:28px;">Endpoints Under Test</div>
  <div class="card fade-in" style="margin-bottom:20px;">
    <div class="card-body" style="padding:0;">
      <table class="ep-table">
        <tr><th>#</th><th>URL</th><th>Method</th><th>Expected Status</th></tr>
        {rows}
      </table>
    </div>
  </div>"""


def _build_assertions_section(config: dict) -> str:
    a = config.get('assertions')
    if not a:
        return ""
    rows = ""
    if a.get('response_contains'):
        rows += f"<tr><td>Body Contains</td><td>{a['response_contains']}</td></tr>"
    if a.get('response_not_contains'):
        rows += f"<tr><td>Body NOT Contains</td><td>{a['response_not_contains']}</td></tr>"
    if a.get('response_size_bytes'):
        rows += f"<tr><td>Max Response Size</td><td>{a['response_size_bytes']} bytes</td></tr>"
    if a.get('header_name'):
        val = f"{a['header_name']}: {a.get('header_value', '(exists)')}"
        rows += f"<tr><td>Header Check</td><td>{val}</td></tr>"
    if not rows:
        return ""
    return f"""
  <div class="section-label" style="margin-top:28px;">Assertion Rules</div>
  <div class="card fade-in" style="margin-bottom:20px;">
    <div class="card-body" style="padding:0;">
      <table class="ep-table">
        <tr><th>Assertion Type</th><th>Value</th></tr>
        {rows}
      </table>
    </div>
  </div>"""
