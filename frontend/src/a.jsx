import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Shield, Terminal, Database, Bell,
  Settings, BarChart2, GitBranch, Cpu, Box, Zap, Play,
  ChevronRight, X, AlertTriangle, FileText,
  TrendingUp, TrendingDown, CheckCircle, Clock, Users,
  ArrowRight, LayoutDashboard, RefreshCw, Upload, Link,
  Download, Eye, Loader, Wifi, WifiOff, Plus, ChevronDown,
  FolderOpen, ExternalLink, Search, Filter, MoreHorizontal,
  Calendar, ChevronLeft, Bug, Layers, Zap as ZapIcon, ArrowLeft, Home,
  CreditCard, Star, Sparkles, Receipt, Crown, Package, Sliders,
  Lock, PieChart, ScanLine, FlaskConical, Shuffle, Target,
  BarChart, Lightbulb, Code2
} from "lucide-react";
import PricingModal from "./PricingModal";

// ── BugAudit Logo ─────────────────────────────────────────────────────────────
function BugAuditLogo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none">
      <circle cx="100" cy="100" r="38" stroke="#0D2040" strokeWidth="8" fill="white"/>
      <line x1="100" y1="72" x2="100" y2="92" stroke="#0D2040" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="100" cy="92" r="3" fill="#0D2040"/>
      <polyline points="78,95 90,95 90,100 82,100" stroke="#0D2040" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <circle cx="78" cy="95" r="3" fill="#0D2040"/>
      <polyline points="122,108 110,108 110,103 118,103" stroke="#0D2040" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <circle cx="122" cy="108" r="3" fill="#0D2040"/>
      <line x1="100" y1="128" x2="100" y2="108" stroke="#0D2040" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="100" cy="108" r="3" fill="#0D2040"/>
      <path d="M82,28 Q100,20 118,28" stroke="#0D2040" strokeWidth="11" strokeLinecap="round" fill="none"/>
      <path d="M148,52 Q162,68 158,88" stroke="#0D2040" strokeWidth="11" strokeLinecap="round" fill="none"/>
      <path d="M158,112 Q162,132 148,148" stroke="#0D2040" strokeWidth="11" strokeLinecap="round" fill="none"/>
      <path d="M118,172 Q100,180 82,172" stroke="#0D2040" strokeWidth="11" strokeLinecap="round" fill="none"/>
      <path d="M52,148 Q38,132 42,112" stroke="#0D2040" strokeWidth="11" strokeLinecap="round" fill="none"/>
      <path d="M42,88 Q38,68 52,52" stroke="#0D2040" strokeWidth="11" strokeLinecap="round" fill="none"/>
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
          <stop offset="0%" stopColor="#5DDFFF"/>
          <stop offset="100%" stopColor="#1E8FFF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

// ── API ───────────────────────────────────────────────────────────────────────
const BASE_URL = "http://localhost:8000";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseApiResponse(response) {
  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!response.ok) {
    let message = typeof data === "string" ? data : data?.detail ?? data?.error ?? response.statusText ?? "Request failed";
    if (response.status === 403 && /not enough credits/i.test(message)) message = "Insufficient credits";
    else if (response.status >= 500 && /scan failed/i.test(message)) message = "Something went wrong";
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

function getScanErrorMessage(error) {
  if (!error) return "Something went wrong";
  if (error.status === 403) return "Insufficient credits";
  if (error.status >= 500) return "Something went wrong";
  const message = error.message ?? "";
  if (/not enough credits/i.test(message)) return "Insufficient credits";
  if (/scan failed/i.test(message)) return "Something went wrong";
  return message || "Something went wrong";
}

const api = {
  get: (path) => fetch(`${BASE_URL}${path}`, { headers: getAuthHeaders() }).then(parseApiResponse),
  post: (path, body) => fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(body),
  }).then(parseApiResponse),
  uploadScanZip: (file, onProgress) => new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    xhr.open("POST", `${BASE_URL}/scan/zip`);
    Object.entries(getAuthHeaders()).forEach(([key, value]) => xhr.setRequestHeader(key, value));
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === "function")
        onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onerror = () => reject(new Error("Network request failed"));
    xhr.onload = async () => {
      try {
        const mockResponse = { ok: xhr.status >= 200 && xhr.status < 300, status: xhr.status, statusText: xhr.statusText, text: async () => xhr.responseText };
        resolve(await parseApiResponse(mockResponse));
      } catch (error) { reject(error); }
    };
    xhr.send(formData);
  }),
  downloadUrl: (path) => `${BASE_URL}${path}`,
};

function useFetch(path, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    if (!path) return;
    setLoading(true); setError(null);
    api.get(path).then(setData).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [path, ...deps]);
  useEffect(() => { load(); }, [load]);
  return { data, loading, error, refetch: load };
}

// ── Helper: extract report data from scan detail ──────────────────────────────
// Backend returns: scan.result = { status, issues: {...sonarData}, report: "<html>" }
function extractReportData(scan) {
  const result = scan?.result ?? {};
  const htmlReport = typeof result.report === "string" && result.report.length > 100 ? result.report : null;
  const sonarData = result.issues ?? {}; // this is the full sonar analysis object
  const summary = sonarData?.summary ?? {};
  const score = sonarData?.score ?? summary?.score ?? null;
  const riskLevel = (summary?.risk_level ?? "").toUpperCase();
  const totalIssues = summary?.issues_total ?? sonarData?.issues?.length ?? 0;
  const criticalIssues = summary?.critical_issues ?? 0;
  const majorIssues = summary?.major_issues ?? 0;
  const issuesList = Array.isArray(sonarData?.issues) ? sonarData.issues : [];
  return { htmlReport, score, riskLevel, totalIssues, criticalIssues, majorIssues, issuesList, sonarData };
}

// ── Plan config ───────────────────────────────────────────────────────────────
const PLAN_META = {
  starter:    { name: "Starter",    color: "#6b7280", bg: "#f9fafb", credits: 500,    icon: Package },
  pro:        { name: "Pro",        color: "#2563eb", bg: "#eff6ff", credits: 2000,   icon: Zap },
  team:       { name: "Team",       color: "#0891b2", bg: "#ecfeff", credits: 10000,  icon: Users },
  enterprise: { name: "Enterprise", color: "#7c3aed", bg: "#f5f3ff", credits: 999999, icon: Crown },
};

const CREDIT_PACK_META = {
  micro:    { name: "Micro",    credits: 500 },
  standard: { name: "Standard", credits: 2000 },
  growth:   { name: "Growth",   credits: 6000 },
  scale:    { name: "Scale",    credits: 15000 },
};

const CREDIT_TYPES = [
  { id: "performance", label: "Performance Credits", description: "JMeter load & stress tests", icon: Activity, color: "#d97706", bg: "#fffbeb", border: "#fde68a", gradient: "linear-gradient(135deg, #f59e0b, #d97706)", available: true },
  { id: "codescan",   label: "Code Scan Credits",   description: "SonarQube vulnerability scans", icon: Shield,   color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe", gradient: "linear-gradient(135deg, #3b82f6, #2563eb)", available: true },
  { id: "security",   label: "Security Audit Credits", description: "Container & image security", icon: ScanLine, color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", gradient: "linear-gradient(135deg, #22c55e, #16a34a)", available: true },
  { id: "ai",         label: "AI Analysis Credits", description: "Intelligent fix suggestions",   icon: Sparkles, color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", gradient: "linear-gradient(135deg, #8b5cf6, #7c3aed)", soon: true },
  { id: "compliance", label: "Compliance Credits",  description: "Policy & regulatory checks",    icon: FlaskConical, color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc", gradient: "linear-gradient(135deg, #06b6d4, #0891b2)", soon: true },
];

// ── Spinner ───────────────────────────────────────────────────────────────────
function Spinner({ size = 16, color = "#2563eb" }) {
  return (
    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
      style={{ width: size, height: size, border: `2px solid ${color}20`, borderTop: `2px solid ${color}`, borderRadius: "50%", flexShrink: 0 }} />
  );
}

// ── Status / Badge pills ──────────────────────────────────────────────────────
function StatusPill({ status }) {
  const s = (status ?? "").toLowerCase();
  const cfg = {
    completed: { bg: "#dcfce7", color: "#16a34a", dot: "#16a34a", label: "Completed" },
    failed:    { bg: "#fee2e2", color: "#dc2626", dot: "#dc2626", label: "Failed" },
    running:   { bg: "#fef9c3", color: "#ca8a04", dot: "#ca8a04", label: "Running" },
    error:     { bg: "#fee2e2", color: "#dc2626", dot: "#dc2626", label: "Error" },
    pending:   { bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", label: "Pending" },
  }[s] ?? { bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", label: status ?? "—" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: cfg.bg, color: cfg.color }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
}

function PaymentStatusPill({ status }) {
  const s = (status ?? "").toLowerCase();
  const cfg = {
    paid:    { bg: "#dcfce7", color: "#16a34a", dot: "#16a34a", label: "Paid" },
    pending: { bg: "#fef9c3", color: "#ca8a04", dot: "#ca8a04", label: "Pending" },
    failed:  { bg: "#fee2e2", color: "#dc2626", dot: "#dc2626", label: "Failed" },
  }[s] ?? { bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", label: status ?? "—" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: cfg.bg, color: cfg.color }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
}

function ProfileBadge({ profile }) {
  const colors = { smoke: "#16a34a", load: "#2563eb", stress: "#dc2626", soak: "#7c3aed", spike: "#d97706", custom: "#6b7280" };
  const c = colors[(profile ?? "custom").toLowerCase()] ?? "#6b7280";
  return <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: `${c}15`, color: c, border: `1px solid ${c}25` }}>{profile ?? "custom"}</span>;
}

// ── Scan Toast ────────────────────────────────────────────────────────────────
function ScanToast({ message, type = "success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 5000); return () => clearTimeout(t); }, [onClose]);
  const cfg = {
    success: { bg: "#f0fdf4", border: "#bbf7d0", color: "#15803d", icon: CheckCircle },
    error:   { bg: "#fef2f2", border: "#fecaca", color: "#dc2626", icon: AlertTriangle },
    running: { bg: "#fef9c3", border: "#fde68a", color: "#a16207", icon: Clock },
  }[type] ?? { bg: "#eff6ff", border: "#bfdbfe", color: "#2563eb", icon: Shield };
  const Icon = cfg.icon;
  return (
    <motion.div initial={{ opacity: 0, y: 60, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      style={{ position: "fixed", bottom: 28, right: 28, zIndex: 9998, background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 8px 32px rgba(0,0,0,0.12)", minWidth: 300, maxWidth: 420 }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: "white", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
        {type === "running" ? <Spinner size={16} color={cfg.color} /> : <Icon size={16} color={cfg.color} />}
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color: cfg.color, flex: 1 }}>{message}</span>
      <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 2 }}><X size={13} /></button>
    </motion.div>
  );
}

// ── Payment Success Toast ─────────────────────────────────────────────────────
function PaymentSuccessToast({ payment, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 8000); return () => clearTimeout(t); }, [onClose]);
  const isCredits = payment?.item_type === "credits";
  const credits = isCredits ? CREDIT_PACK_META[payment?.item_id]?.credits : null;
  const planMeta = !isCredits ? PLAN_META[payment?.item_id] : null;
  return (
    <motion.div initial={{ opacity: 0, y: 80, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", zIndex: 9999, width: 440, background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06)" }}>
      <div style={{ height: 3, background: "linear-gradient(90deg, #2563eb, #0891b2, #16a34a, #2563eb)", backgroundSize: "200% 100%", animation: "shimmer 2s linear infinite" }} />
      <div style={{ padding: "20px 22px 22px", display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div style={{ width: 52, height: 52, borderRadius: 16, flexShrink: 0, background: isCredits ? "rgba(22,163,74,0.15)" : "rgba(37,99,235,0.15)", border: `1px solid ${isCredits ? "rgba(22,163,74,0.3)" : "rgba(37,99,235,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 26 }}>{isCredits ? "⚡" : "✦"}</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: "white", fontFamily: "'Sora', sans-serif", marginBottom: 4 }}>Payment Successful</div>
          {isCredits && credits ? (
            <>
              <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.55, marginBottom: 10 }}>Your account has been topped up with scan credits.</div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(22,163,74,0.12)", border: "1px solid rgba(22,163,74,0.25)", borderRadius: 10, padding: "8px 14px" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a", boxShadow: "0 0 6px #16a34a" }} />
                <span style={{ fontSize: 22, fontWeight: 800, color: "#4ade80", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>+{credits.toLocaleString()}</span>
                <span style={{ fontSize: 12, color: "#86efac", fontWeight: 600 }}>scan credits added</span>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.55, marginBottom: 10 }}>Your plan has been activated successfully.</div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(37,99,235,0.12)", border: "1px solid rgba(37,99,235,0.25)", borderRadius: 10, padding: "8px 14px" }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#93c5fd", fontFamily: "'Sora', sans-serif" }}>{planMeta?.name ?? "Plan"} activated</span>
              </div>
            </>
          )}
        </div>
        <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", flexShrink: 0 }}><X size={13} /></button>
      </div>
      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </motion.div>
  );
}

// ── Credits Widget ────────────────────────────────────────────────────────────
function CreditsWidget({ credits, loading, activePlan }) {
  const planMeta = activePlan ? PLAN_META[activePlan] : null;
  const max = planMeta?.credits ?? 2000;
  const pct = max === 999999 ? 100 : Math.min((credits / max) * 100, 100);
  const color = credits > (max * 0.25) ? "#16a34a" : credits > (max * 0.1) ? "#d97706" : "#dc2626";
  return (
    <div style={{ margin: "0 14px 12px", background: "linear-gradient(135deg, #f0fdf4, #dcfce7)", border: "1px solid #bbf7d0", borderRadius: 14, padding: "12px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <div style={{ width: 26, height: 26, borderRadius: 8, background: "rgba(22,163,74,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ZapIcon size={13} color="#16a34a" />
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#15803d" }}>Scan Credits</span>
        </div>
        <span style={{ fontSize: 14, fontWeight: 800, color: loading ? "#9ca3af" : color, fontFamily: "'Sora', sans-serif" }}>
          {loading ? "—" : credits?.toLocaleString() ?? "0"}
        </span>
      </div>
      <div style={{ height: 5, background: "rgba(22,163,74,0.15)", borderRadius: 4, overflow: "hidden" }}>
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease: "easeOut" }}
          style={{ height: "100%", background: color, borderRadius: 4 }} />
      </div>
      <div style={{ fontSize: 10, color: "#6b7280", marginTop: 5, fontWeight: 500 }}>
        {loading ? "Loading…" : `${credits?.toLocaleString() ?? 0} remaining`}
      </div>
      {activePlan && planMeta && (
        <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6, background: `${planMeta.color}12`, border: `1px solid ${planMeta.color}30`, borderRadius: 8, padding: "5px 9px" }}>
          <planMeta.icon size={10} color={planMeta.color} />
          <span style={{ fontSize: 10, fontWeight: 700, color: planMeta.color }}>{planMeta.name} Plan</span>
        </div>
      )}
    </div>
  );
}

// ── Generic UI primitives ─────────────────────────────────────────────────────
function Card({ children, style = {} }) {
  return (
    <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", ...style }}>
      {children}
    </div>
  );
}

function CardHeader({ title, sub, right }) {
  return (
    <div style={{ padding: "16px 22px", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{title}</div>
        {sub && <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2, fontFamily: "monospace" }}>{sub}</div>}
      </div>
      {right && <div style={{ display: "flex", gap: 8, alignItems: "center" }}>{right}</div>}
    </div>
  );
}

function StatCard({ label, value, sub, trendPct, trendUp, sparkData, color = "#2563eb", loading, icon: Icon }) {
  return (
    <motion.div whileHover={{ y: -3, boxShadow: `0 14px 40px ${color}12, 0 2px 8px rgba(0,0,0,0.06)` }}
      style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "20px 22px", position: "relative", cursor: "default", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", overflow: "hidden", transition: "box-shadow 0.2s, transform 0.2s" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, ${color}88)`, borderRadius: "18px 18px 0 0" }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", marginBottom: 8, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</div>
          {loading
            ? <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Spinner size={18} /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading…</span></div>
            : <div style={{ fontSize: 28, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1, letterSpacing: "-0.03em" }}>{value ?? "—"}</div>
          }
        </div>
        {Icon && (
          <div style={{ width: 42, height: 42, borderRadius: 13, background: `${color}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon size={19} color={color} strokeWidth={2} />
          </div>
        )}
      </div>
      {sub && !loading && (
        <div style={{ fontSize: 12, color: "#9ca3af", display: "flex", alignItems: "center", gap: 5 }}>
          {trendPct !== undefined && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 11, fontWeight: 700, color: trendUp ? "#16a34a" : "#dc2626", background: trendUp ? "#dcfce7" : "#fee2e2", padding: "2px 7px", borderRadius: 6 }}>
              {trendUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />} {trendPct}%
            </span>
          )}
          <span>{sub}</span>
        </div>
      )}
    </motion.div>
  );
}

function ActionBtn({ children, onClick, variant = "ghost", icon: Icon, size: btnSize = "sm" }) {
  const styles = {
    primary: { background: "#111827", color: "white", border: "none", boxShadow: "0 2px 8px rgba(17,24,39,0.18)" },
    blue:    { background: "linear-gradient(135deg, #2563eb, #0891b2)", color: "white", border: "none", boxShadow: "0 2px 8px rgba(37,99,235,0.22)" },
    ghost:   { background: "white", color: "#374151", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" },
    danger:  { background: "#fee2e2", color: "#dc2626", border: "none" },
    success: { background: "#dcfce7", color: "#16a34a", border: "none" },
    indigo:  { background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "white", border: "none", boxShadow: "0 2px 8px rgba(99,102,241,0.3)" },
  };
  const pad = btnSize === "xs" ? "5px 12px" : btnSize === "sm" ? "8px 16px" : "10px 20px";
  const fs  = btnSize === "xs" ? 11 : btnSize === "sm" ? 12 : 13;
  return (
    <motion.button onClick={onClick} whileHover={{ opacity: 0.9, y: -1 }} whileTap={{ scale: 0.97 }}
      style={{ display: "flex", alignItems: "center", gap: 6, padding: pad, borderRadius: 10, fontSize: fs, fontWeight: 600, cursor: "pointer", fontFamily: "'Manrope', sans-serif", ...styles[variant] }}>
      {Icon && <Icon size={fs - 1} />}
      {children}
    </motion.button>
  );
}

function DataTable({ cols, rows, loading, emptyTitle = "No data yet", emptySubtitle }) {
  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 48, gap: 10 }}>
      <Spinner /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading…</span>
    </div>
  );
  if (!rows?.length) return (
    <div style={{ padding: "48px 24px", textAlign: "center" }}>
      <div style={{ width: 52, height: 52, borderRadius: 14, background: "#f9fafb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", border: "1px solid #f0f0f0" }}>
        <Database size={20} color="#d1d5db" />
      </div>
      <div style={{ fontSize: 14, color: "#374151", fontWeight: 600, marginBottom: 4 }}>{emptyTitle}</div>
      <div style={{ fontSize: 12, color: "#9ca3af" }}>{emptySubtitle ?? "Data will appear here once available."}</div>
    </div>
  );
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead>
        <tr style={{ background: "#fafafa" }}>
          {cols.map(c => (
            <th key={c} style={{ textAlign: "left", padding: "10px 20px", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", fontWeight: 700, borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <motion.tr key={i} whileHover={{ background: "#fafafa" }} style={{ cursor: "default", transition: "background 0.1s" }}>
            {row.map((cell, j) => (
              <td key={j} style={{ padding: "12px 20px", borderBottom: i < rows.length - 1 ? "1px solid #f5f5f5" : "none", color: "#374151", verticalAlign: "middle" }}>{cell}</td>
            ))}
          </motion.tr>
        ))}
      </tbody>
    </table>
  );
}

// ── Donut chart ───────────────────────────────────────────────────────────────
function Donut({ segments, size = 84 }) {
  const r = 30, cx = size / 2, cy = size / 2, circ = 2 * Math.PI * r;
  let offset = 0;
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  return (
    <svg width={size} height={size}>
      {segments.map((seg, i) => {
        const dash = (seg.value / total) * circ;
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={seg.color} strokeWidth="11"
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={-offset} strokeLinecap="butt"
            style={{ transform: "rotate(-90deg)", transformOrigin: `${cx}px ${cy}px` }} />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
}

// ── Calendar ──────────────────────────────────────────────────────────────────
function CalendarWidget() {
  const today = new Date();
  const [cur, setCur] = useState(today);
  const year = cur.getFullYear(), month = cur.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);
  const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{monthNames[month]} {year}</span>
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => setCur(new Date(year, month - 1, 1))} style={{ width: 24, height: 24, border: "1px solid #e5e7eb", borderRadius: 6, background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><ChevronLeft size={12} /></button>
          <button onClick={() => setCur(new Date(year, month + 1, 1))} style={{ width: 24, height: 24, border: "1px solid #e5e7eb", borderRadius: 6, background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><ChevronRight size={12} /></button>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, marginBottom: 6 }}>
        {["S","M","T","W","T","F","S"].map((d, i) => (
          <div key={i} style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textAlign: "center", padding: "2px 0" }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
        {days.map((d, i) => (
          <div key={i} style={{ fontSize: 11, textAlign: "center", padding: "5px 2px", borderRadius: 6, background: isToday(d) ? "#111827" : "transparent", color: isToday(d) ? "white" : d ? "#374151" : "transparent", fontWeight: isToday(d) ? 700 : 400 }}>{d ?? ""}</div>
        ))}
      </div>
    </div>
  );
}

// ── NEW SCAN MODAL ────────────────────────────────────────────────────────────
function NewScanModal({ onClose, onSuccess }) {
  const [tab, setTab] = useState("github");
  const [repoUrl, setRepoUrl] = useState("");
  const [zipFile, setZipFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const submit = async () => {
    setLoading(true); setError(null); setResult(null); setUploadProgress(0);
    try {
      let res;
      if (tab === "github") {
        if (!repoUrl.trim()) throw new Error("Repo URL is required");
        res = await api.post("/scan/github", { repo_url: repoUrl.trim() });
      } else {
        if (!zipFile) throw new Error("Please select a zip file");
        res = await api.uploadScanZip(zipFile, setUploadProgress);
        setUploadProgress(100);
      }
      if (res?.status === "failed" || res?.error) throw new Error(res.error ?? "Something went wrong");
      setResult(res);
      setTimeout(() => { onSuccess?.(res); }, 900);
    } catch (e) { setError(getScanErrorMessage(e)); } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{ background: "white", borderRadius: 22, width: "100%", maxWidth: 500, overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        <div style={{ padding: "20px 26px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "linear-gradient(135deg, #eff6ff, #dbeafe)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={17} color="#2563eb" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>New Code Scan</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>SonarQube analysis — GitHub or ZIP</div>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><X size={14} /></button>
        </div>
        <div style={{ padding: 26 }}>
          <div style={{ display: "flex", background: "#f9fafb", borderRadius: 12, padding: 4, marginBottom: 22, border: "1px solid #e5e7eb" }}>
            {[["github", Link, "GitHub Repo"], ["zip", FolderOpen, "ZIP File"]].map(([t, Icon, label]) => (
              <button key={t} onClick={() => { setTab(t); setError(null); setResult(null); }}
                style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "9px 0", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500, background: tab === t ? "white" : "transparent", color: tab === t ? "#111827" : "#6b7280", boxShadow: tab === t ? "0 1px 6px rgba(0,0,0,0.08)" : "none", transition: "all 0.15s" }}>
                <Icon size={13} />{label}
              </button>
            ))}
          </div>
          {tab === "github" && (
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Repository URL</label>
              <div style={{ position: "relative" }}>
                <GitBranch size={14} color="#9ca3af" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                <input value={repoUrl} onChange={e => setRepoUrl(e.target.value)} placeholder="https://github.com/owner/repo"
                  style={{ width: "100%", border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "10px 14px 10px 34px", fontSize: 13, color: "#111827", outline: "none", boxSizing: "border-box", background: "#fafafa" }}
                  onKeyDown={e => e.key === "Enter" && submit()} />
              </div>
            </div>
          )}
          {tab === "zip" && (
            <div style={{ marginBottom: 20 }}>
              <div onClick={() => !loading && fileRef.current?.click()}
                style={{ border: `2px dashed ${zipFile ? "#2563eb" : "#e5e7eb"}`, borderRadius: 14, padding: "32px 16px", textAlign: "center", cursor: loading ? "default" : "pointer", background: zipFile ? "#eff6ff" : "#f9fafb", transition: "all 0.2s" }}>
                <input ref={fileRef} type="file" accept=".zip" style={{ display: "none" }} onChange={e => { setZipFile(e.target.files?.[0] ?? null); setError(null); }} />
                <Upload size={24} color={zipFile ? "#2563eb" : "#9ca3af"} style={{ margin: "0 auto 10px" }} />
                <div style={{ fontSize: 13, color: zipFile ? "#2563eb" : "#6b7280", fontWeight: 600, marginBottom: 3 }}>{zipFile ? zipFile.name : "Click to select a .zip file"}</div>
                {!zipFile && <div style={{ fontSize: 11, color: "#9ca3af" }}>Upload a project archive and we will scan it after extraction.</div>}
              </div>
              {loading && uploadProgress > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6b7280", marginBottom: 5 }}>
                    <span>Uploading...</span><span>{uploadProgress}%</span>
                  </div>
                  <div style={{ height: 5, background: "#e5e7eb", borderRadius: 4 }}>
                    <motion.div animate={{ width: `${uploadProgress}%` }} style={{ height: "100%", background: "linear-gradient(90deg, #2563eb, #0891b2)", borderRadius: 4 }} />
                  </div>
                </div>
              )}
            </div>
          )}
          {error && (
            <div style={{ display: "flex", gap: 8, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "10px 14px", marginBottom: 16 }}>
              <AlertTriangle size={13} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 13, color: "#dc2626" }}>{error}</span>
            </div>
          )}
          {result && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "14px 16px", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <CheckCircle size={15} color="#16a34a" />
                <span style={{ fontSize: 13, fontWeight: 700, color: "#15803d" }}>Scan completed — Run ID: {result.run_id}</span>
              </div>
            </motion.div>
          )}
          <button onClick={submit} disabled={loading}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "13px 0", borderRadius: 11, background: loading ? "#e5e7eb" : result ? "#16a34a" : "#111827", border: "none", color: loading ? "#9ca3af" : "white", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", transition: "background 0.3s" }}>
            {loading ? <><Spinner size={14} color="#9ca3af" /> {tab === "zip" ? "Uploading..." : "Scanning..."}</> : result ? <><CheckCircle size={14} /> Done!</> : <><Shield size={15} /> {tab === "github" ? "Scan GitHub Repo" : "Upload Project"}</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── SCAN DETAIL MODAL ─────────────────────────────────────────────────────────
// Correctly reads scan.result.report (HTML string) and scan.result.issues (sonar object)
function ScanDetailModal({ runId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReportPreview, setShowReportPreview] = useState(false);
  const pollRef = useRef(null);

  const fetchDetail = useCallback(async () => {
    if (pollRef.current) clearTimeout(pollRef.current);
    try {
      const res = await api.get(`/scan/${runId}`);
      setData(res);
      setError(null);
      setLoading(false);
      if ((res?.status ?? "").toLowerCase() === "running") {
        pollRef.current = setTimeout(fetchDetail, 4000);
      }
    } catch (e) {
      setError(getScanErrorMessage(e));
      setLoading(false);
    }
  }, [runId]);

  useEffect(() => {
    fetchDetail();
    return () => { if (pollRef.current) clearTimeout(pollRef.current); };
  }, [fetchDetail]);

  // ✅ FIXED: correctly extract from scan.result.report and scan.result.issues
  const { htmlReport, score, riskLevel, totalIssues, criticalIssues, majorIssues, issuesList } = extractReportData(data);

  const riskColor = { CRITICAL: "#dc2626", HIGH: "#ea580c", MEDIUM: "#d97706", LOW: "#16a34a" }[riskLevel] ?? "#6b7280";
  const scoreColor = score !== null ? (score >= 80 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626") : "#6b7280";
  const severityColor = { BLOCKER: "#dc2626", CRITICAL: "#dc2626", MAJOR: "#d97706", MINOR: "#2563eb", INFO: "#6b7280" };

  const openReportInNewTab = () => {
    if (!htmlReport) return;
    const win = window.open("", "_blank", "noopener,noreferrer");
    if (!win) return;
    win.document.open(); win.document.write(htmlReport); win.document.close();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        style={{ background: "white", borderRadius: 22, width: "100%", maxWidth: 960, maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        
        {/* Header */}
        <div style={{ padding: "20px 26px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "linear-gradient(135deg, #eff6ff, #dbeafe)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={17} color="#2563eb" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Scan Detail</div>
            <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "monospace", marginTop: 1 }}>{runId}</div>
          </div>
          {data?.status && <StatusPill status={data.status} />}
          {data?.status === "running" && <Spinner size={16} color="#ca8a04" />}
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><X size={14} /></button>
        </div>

        <div style={{ overflowY: "auto", flex: 1, padding: 26 }}>
          {loading && <div style={{ display: "flex", justifyContent: "center", padding: 56 }}><Spinner size={32} /></div>}
          {error && !loading && <div style={{ color: "#dc2626", fontSize: 13, padding: 24, display: "flex", alignItems: "center", gap: 8 }}><AlertTriangle size={14} />{error}</div>}
          
          {data && !loading && (
            <>
              {/* Meta grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1, background: "#f3f4f6", borderRadius: 14, overflow: "hidden", marginBottom: 22 }}>
                {[
                  { label: "Run ID", val: <span style={{ fontFamily: "monospace", fontSize: 11 }}>{data.run_id}</span> },
                  { label: "Type", val: <span style={{ fontSize: 12, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: data.type === "github" ? "#eff6ff" : "#f5f3ff", color: data.type === "github" ? "#2563eb" : "#7c3aed" }}>{data.type === "github" ? "GitHub" : "ZIP"}</span> },
                  { label: "Credits Used", val: data.credits_used != null ? <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 700, color: "#d97706" }}><ZapIcon size={12} />{data.credits_used}</span> : "—" },
                  { label: "Started", val: data.started_at ? new Date(data.started_at).toLocaleString() : "—" },
                ].map(item => (
                  <div key={item.label} style={{ background: "white", padding: "14px 18px" }}>
                    <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", marginBottom: 5, fontWeight: 600 }}>{item.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#111827" }}>{item.val}</div>
                  </div>
                ))}
              </div>

              {/* Running state */}
              {data.status === "running" && (
                <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#fef9c3", border: "1px solid #fde68a", borderRadius: 12, padding: "14px 18px", marginBottom: 20 }}>
                  <Spinner size={18} color="#ca8a04" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#92400e" }}>Scan in progress...</div>
                    <div style={{ fontSize: 11, color: "#a16207" }}>Results auto-refresh every 4 seconds.</div>
                  </div>
                </div>
              )}

              {/* Failed state */}
              {["failed", "error"].includes((data.status ?? "").toLowerCase()) && (
                <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: "16px 18px", marginBottom: 20 }}>
                  <AlertTriangle size={18} color="#dc2626" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#b91c1c" }}>Scan failed</div>
                    <div style={{ fontSize: 11, color: "#7f1d1d" }}>{data.error ?? "Something went wrong while running the scan."}</div>
                  </div>
                </div>
              )}

              {/* ✅ Score + risk summary - shown when scan completed */}
              {data.status === "completed" && (score !== null || riskLevel) && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 22 }}>
                  {score !== null && (
                    <div style={{ background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: 14, padding: "16px 18px", textAlign: "center" }}>
                      <div style={{ fontSize: 10, textTransform: "uppercase", color: "#9ca3af", marginBottom: 8, letterSpacing: "0.08em", fontWeight: 600 }}>Security Score</div>
                      <div style={{ fontSize: 32, fontWeight: 800, color: scoreColor, fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{score}</div>
                      <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>/ 100</div>
                    </div>
                  )}
                  <div style={{ background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: 14, padding: "16px 18px", textAlign: "center" }}>
                    <div style={{ fontSize: 10, textTransform: "uppercase", color: "#9ca3af", marginBottom: 8, letterSpacing: "0.08em", fontWeight: 600 }}>Risk Level</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: riskColor, fontFamily: "'Sora', sans-serif" }}>{riskLevel || "—"}</div>
                  </div>
                  <div style={{ background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: 14, padding: "16px 18px", textAlign: "center" }}>
                    <div style={{ fontSize: 10, textTransform: "uppercase", color: "#9ca3af", marginBottom: 8, letterSpacing: "0.08em", fontWeight: 600 }}>Issues Found</div>
                    <div style={{ fontSize: 32, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{totalIssues}</div>
                    {criticalIssues > 0 && <div style={{ fontSize: 11, color: "#dc2626", marginTop: 4, fontWeight: 600 }}>{criticalIssues} critical</div>}
                  </div>
                </div>
              )}

              {/* ✅ HTML Report section — properly shown when report exists */}
              {htmlReport && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ background: "linear-gradient(135deg, #0f172a, #1e293b)", borderRadius: 16, padding: "18px 20px", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #6366f1, #2563eb, #0891b2)" }} />
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <FileText size={16} color="#818cf8" />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "white", fontFamily: "'Sora', sans-serif", marginBottom: 2 }}>HTML Security Report</div>
                          <div style={{ fontSize: 11, color: "#64748b" }}>Self-contained BugAudit report ready to view</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <motion.button onClick={openReportInNewTab} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                          style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #4f46e5)", border: "none", color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer", boxShadow: "0 3px 12px rgba(99,102,241,0.35)" }}>
                          <ExternalLink size={12} /> Open Report
                        </motion.button>
                        <motion.button onClick={() => setShowReportPreview(v => !v)} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                          style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 10, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#e2e8f0", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                          <Eye size={12} /> {showReportPreview ? "Hide" : "Preview"}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                  {showReportPreview && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                      style={{ border: "1px solid #e5e7eb", borderRadius: 16, overflow: "hidden", marginTop: 10 }}>
                      <iframe title={`report-${runId}`} srcDoc={htmlReport} style={{ width: "100%", height: 480, border: "none", background: "white" }} />
                    </motion.div>
                  )}
                </div>
              )}

              {/* Issues list */}
              {issuesList.length > 0 && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                    <Bug size={14} color="#dc2626" />
                    Issues Found <span style={{ fontSize: 11, fontWeight: 600, background: "#fee2e2", color: "#dc2626", padding: "1px 8px", borderRadius: 10 }}>{issuesList.length}</span>
                  </div>
                  <div style={{ border: "1px solid #f3f4f6", borderRadius: 14, overflow: "hidden" }}>
                    {issuesList.slice(0, 20).map((issue, index) => {
                      const severity = (issue.severity ?? issue.type ?? "INFO").toUpperCase();
                      const color = severityColor[severity] ?? "#6b7280";
                      return (
                        <div key={index} style={{ padding: "12px 16px", borderBottom: index < Math.min(issuesList.length, 20) - 1 ? "1px solid #f9fafb" : "none", display: "flex", gap: 12, alignItems: "flex-start" }}>
                          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 5, background: `${color}15`, color, flexShrink: 0, marginTop: 2 }}>{severity}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, color: "#111827", fontWeight: 500, marginBottom: 2 }}>{issue.message ?? issue.description ?? "No description"}</div>
                            {(issue.component || issue.line) && (
                              <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {issue.component ?? "unknown"}{issue.line ? `:${issue.line}` : ""}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {issuesList.length > 20 && (
                      <div style={{ padding: "10px 16px", background: "#fafafa", fontSize: 12, color: "#9ca3af", textAlign: "center" }}>
                        +{issuesList.length - 20} more issues — open the full report to see all
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Clean scan */}
              {issuesList.length === 0 && data.status === "completed" && !htmlReport && (
                <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "16px 18px" }}>
                  <CheckCircle size={20} color="#16a34a" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#15803d" }}>No issues found</div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>This scan completed without any reported issues.</div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── SCAN HISTORY PAGE ─────────────────────────────────────────────────────────
function ScanHistoryPage({ onNewScan, onRefreshCredits }) {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedScan, setSelectedScan] = useState(null);
  const pollRef = useRef(null);

  const fetchHistory = useCallback(async () => {
    if (pollRef.current) clearTimeout(pollRef.current);
    try {
      const res = await api.get("/scan/history");
      const list = Array.isArray(res) ? res : (res?.scans ?? res?.history ?? []);
      setScans(list);
      setError(null);
      setLoading(false);
      const hasRunning = list.some(s => (s.status ?? "").toLowerCase() === "running");
      if (hasRunning) pollRef.current = setTimeout(fetchHistory, 4000);
    } catch (e) {
      setError(getScanErrorMessage(e));
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); return () => { if (pollRef.current) clearTimeout(pollRef.current); }; }, [fetchHistory]);
  useEffect(() => {
    const hasFinished = scans.some(s => ["completed","failed","error"].includes((s.status ?? "").toLowerCase()));
    if (hasFinished) onRefreshCredits?.();
  }, [scans]);

  const total = scans.length, completed = scans.filter(s => s.status?.toLowerCase() === "completed").length;
  const failed = scans.filter(s => ["failed","error"].includes(s.status?.toLowerCase())).length;
  const running = scans.filter(s => s.status?.toLowerCase() === "running").length;
  const totalCredits = scans.reduce((sum, s) => sum + (s.credits_used ?? 0), 0);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {selectedScan && <ScanDetailModal runId={selectedScan} onClose={() => setSelectedScan(null)} />}
      </AnimatePresence>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0 }}>Code Scans</h1>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: "5px 0 0" }}>SonarQube-powered security analysis history</p>
        </div>
        <ActionBtn onClick={onNewScan} icon={Plus} variant="primary" size="md">New Scan</ActionBtn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Scans" value={loading ? null : total} loading={loading} icon={Shield} color="#2563eb" sub="All time" />
        <StatCard label="Completed" value={loading ? null : completed} loading={loading} icon={CheckCircle} color="#16a34a" trendPct={4} trendUp sub="vs last period" />
        <StatCard label="Failed" value={loading ? null : failed} loading={loading} icon={AlertTriangle} color="#dc2626" sub="Needs attention" />
        <StatCard label="Credits Spent" value={loading ? null : totalCredits.toLocaleString()} loading={loading} icon={ZapIcon} color="#d97706" sub="Across all scans" />
      </div>

      <Card>
        <CardHeader title="Scan History" sub="GET /scan/history"
          right={<>
            {running > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#fef9c3", border: "1px solid #fde68a", borderRadius: 8, padding: "5px 12px" }}>
                <Spinner size={12} color="#ca8a04" />
                <span style={{ fontSize: 11, color: "#a16207", fontWeight: 600 }}>{running} active scan{running > 1 ? "s" : ""}</span>
              </div>
            )}
            <ActionBtn onClick={fetchHistory} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
            <ActionBtn onClick={onNewScan} icon={Plus} variant="primary">New Scan</ActionBtn>
          </>} />

        {error && <div style={{ color: "#dc2626", fontSize: 13, padding: 24, display: "flex", gap: 8 }}><AlertTriangle size={14} />{error}</div>}
        {!error && (
          <DataTable
            cols={["Run ID", "Type", "Status", "Credits", "Started", "Finished", "Report", "Actions"]}
            loading={loading}
            emptyTitle="No scans yet"
            emptySubtitle="Run your first scan to see results here."
            rows={scans.map(scan => {
              // ✅ FIXED: check scan.result.report (not scan.result.result.report)
              const hasReport = typeof scan?.result?.report === "string" && scan.result.report.length > 100;
              return [
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "#9ca3af" }}>{scan.run_id}</span>,
                <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: scan.type === "github" ? "#eff6ff" : "#f5f3ff", color: scan.type === "github" ? "#2563eb" : "#7c3aed" }}>
                  {scan.type === "github" ? "GitHub" : "ZIP"}
                </span>,
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <StatusPill status={scan.status} />
                  {scan.status?.toLowerCase() === "running" && <Spinner size={12} color="#ca8a04" />}
                </div>,
                scan.credits_used != null ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "#d97706" }}><ZapIcon size={11} />{scan.credits_used}</span> : "—",
                scan.started_at ? new Date(scan.started_at).toLocaleString() : "—",
                scan.finished_at ? new Date(scan.finished_at).toLocaleString() : scan.status === "running" ? <span style={{ fontSize: 11, color: "#ca8a04" }}>In progress...</span> : "—",
                hasReport ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: "#6366f1", background: "#f0f0ff", padding: "3px 8px", borderRadius: 6 }}>
                    <FileText size={10} /> Ready
                  </span>
                ) : <span style={{ fontSize: 11, color: "#d1d5db" }}>—</span>,
                <ActionBtn onClick={() => setSelectedScan(scan.run_id)} icon={Eye} variant="success" size="xs">View</ActionBtn>,
              ];
            })}
          />
        )}
      </Card>
    </motion.div>
  );
}

// ── REPORTS PAGE ──────────────────────────────────────────────────────────────
// ✅ COMPLETELY REWRITTEN to correctly read scan.result.report and scan.result.issues
function ReportsPage({ onNewScan }) {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedScan, setSelectedScan] = useState(null);
  const [filter, setFilter] = useState("all");
  const pollRef = useRef(null);

  const fetchScans = useCallback(async () => {
    if (pollRef.current) clearTimeout(pollRef.current);
    try {
      const res = await api.get("/scan/history");
      const list = Array.isArray(res) ? res : (res?.scans ?? res?.history ?? []);
      setScans(list);
      setError(null);
      setLoading(false);
      const hasRunning = list.some(s => (s.status ?? "").toLowerCase() === "running");
      if (hasRunning) pollRef.current = setTimeout(fetchScans, 4000);
    } catch (e) {
      setError(getScanErrorMessage(e));
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchScans(); return () => { if (pollRef.current) clearTimeout(pollRef.current); }; }, [fetchScans]);

  const completedScans = scans.filter(s => s.status?.toLowerCase() === "completed");
  // ✅ FIXED: check scan.result.report (the HTML string from run_full_scan)
  const scansWithReport = completedScans.filter(s => typeof s?.result?.report === "string" && s.result.report.length > 100);
  const scansWithCritical = completedScans.filter(s => {
    const { criticalIssues, riskLevel } = extractReportData(s);
    return criticalIssues > 0 || riskLevel === "CRITICAL" || riskLevel === "HIGH";
  });

  const filteredScans = (() => {
    if (filter === "with_report") return scansWithReport;
    if (filter === "critical") return scansWithCritical;
    return [...scans].sort((a, b) => new Date(b.started_at ?? 0) - new Date(a.started_at ?? 0));
  })();

  // Aggregate stats from correctly-parsed data
  const scores = completedScans.map(s => extractReportData(s).score).filter(s => s !== null);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const totalIssuesAll = completedScans.reduce((sum, s) => sum + extractReportData(s).totalIssues, 0);
  const totalCriticalAll = completedScans.reduce((sum, s) => sum + extractReportData(s).criticalIssues, 0);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {selectedScan && <ScanDetailModal runId={selectedScan} onClose={() => setSelectedScan(null)} />}
      </AnimatePresence>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg, #4f46e5, #6366f1)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(99,102,241,0.3)" }}>
              <FileText size={17} color="white" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0 }}>Security Reports</h1>
          </div>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: 0 }}>Generated HTML reports from BugAudit code scans. Open, review, and share directly.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <ActionBtn onClick={fetchScans} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
          <ActionBtn onClick={onNewScan} icon={Plus} variant="primary">New Scan</ActionBtn>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Reports Available" value={loading ? null : scansWithReport.length} loading={loading} icon={FileText} color="#4f46e5" sub="HTML reports ready" />
        <StatCard label="Avg Security Score" value={loading ? null : avgScore !== null ? `${avgScore}/100` : "—"} loading={loading} icon={Shield} color="#16a34a" sub="Across completed scans" />
        <StatCard label="Total Issues Found" value={loading ? null : totalIssuesAll} loading={loading} icon={Bug} color="#d97706" sub="All severity levels" />
        <StatCard label="Critical Issues" value={loading ? null : totalCriticalAll} loading={loading} icon={AlertTriangle} color="#dc2626" sub="Immediate attention" />
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {[
          { id: "all", label: "All Scans", count: scans.length },
          { id: "with_report", label: "With Reports", count: scansWithReport.length },
          { id: "critical", label: "High Risk", count: scansWithCritical.length },
        ].map(tab => (
          <motion.button key={tab.id} onClick={() => setFilter(tab.id)} whileTap={{ scale: 0.97 }}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 10, border: filter === tab.id ? "none" : "1px solid #e5e7eb", background: filter === tab.id ? "#111827" : "white", color: filter === tab.id ? "white" : "#374151", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            {tab.label}
            <span style={{ fontSize: 11, padding: "1px 7px", borderRadius: 10, background: filter === tab.id ? "rgba(255,255,255,0.2)" : "#f3f4f6", color: filter === tab.id ? "white" : "#6b7280" }}>{tab.count}</span>
          </motion.button>
        ))}
      </div>

      {/* Report list */}
      <Card>
        <div style={{ padding: "14px 22px", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4f46e5" }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>
            {filteredScans.length} {filter === "with_report" ? "report" : "scan"}{filteredScans.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 56, gap: 12 }}>
            <Spinner size={20} /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading scan reports…</span>
          </div>
        ) : error ? (
          <div style={{ padding: 24, color: "#dc2626", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={14} />{error}
          </div>
        ) : filteredScans.length === 0 ? (
          <div style={{ padding: "56px 24px", textAlign: "center" }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: "linear-gradient(135deg, #f5f3ff, #ede9fe)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "1px solid #ddd6fe" }}>
              <FileText size={24} color="#7c3aed" />
            </div>
            <div style={{ fontSize: 15, color: "#111827", fontWeight: 700, marginBottom: 6 }}>No reports yet</div>
            <div style={{ fontSize: 13, color: "#9ca3af", marginBottom: 18 }}>
              {filter === "with_report" ? "Run a code scan — the HTML report will appear here automatically." : "No scans match this filter."}
            </div>
            {filter === "with_report" && <ActionBtn onClick={onNewScan} icon={Plus} variant="primary" size="sm">Run New Scan</ActionBtn>}
          </div>
        ) : (
          filteredScans.map((scan, idx) => {
            // ✅ FIXED: use extractReportData which reads from scan.result.report & scan.result.issues
            const { htmlReport, score, riskLevel, totalIssues, criticalIssues, majorIssues } = extractReportData(scan);
            const riskColor = { CRITICAL: "#dc2626", HIGH: "#ea580c", MEDIUM: "#d97706", LOW: "#16a34a" }[riskLevel] ?? "#6b7280";
            const scoreColor = score !== null ? (score >= 80 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626") : "#9ca3af";

            const openReport = () => {
              if (!htmlReport) return;
              const win = window.open("", "_blank", "noopener,noreferrer");
              if (!win) return;
              win.document.open(); win.document.write(htmlReport); win.document.close();
            };

            return (
              <motion.div key={scan.run_id}
                whileHover={{ background: "#fafafa" }}
                style={{ padding: "18px 22px", borderBottom: idx < filteredScans.length - 1 ? "1px solid #f5f5f5" : "none", display: "flex", alignItems: "center", gap: 18, transition: "background 0.1s" }}>

                {/* Score ring */}
                <div style={{ flexShrink: 0, width: 56, height: 56 }}>
                  {score !== null ? (
                    <div style={{ position: "relative", width: 56, height: 56 }}>
                      <svg width={56} height={56}>
                        <circle cx={28} cy={28} r={22} fill="none" stroke="#f3f4f6" strokeWidth={5} />
                        <circle cx={28} cy={28} r={22} fill="none" stroke={scoreColor} strokeWidth={5}
                          strokeDasharray={`${(score / 100) * 138.2} 138.2`}
                          strokeLinecap="round"
                          style={{ transform: "rotate(-90deg)", transformOrigin: "28px 28px" }} />
                      </svg>
                      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: scoreColor, fontFamily: "'Sora', sans-serif" }}>{score}</div>
                    </div>
                  ) : (
                    <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Shield size={20} color="#d1d5db" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "monospace", fontSize: 11, color: "#6b7280", background: "#f3f4f6", padding: "2px 8px", borderRadius: 5 }}>{scan.run_id}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: scan.type === "github" ? "#eff6ff" : "#f5f3ff", color: scan.type === "github" ? "#2563eb" : "#7c3aed" }}>
                      {scan.type === "github" ? "GitHub" : "ZIP"}
                    </span>
                    <StatusPill status={scan.status} />
                    {riskLevel && (
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 20, background: `${riskColor}15`, color: riskColor, border: `1px solid ${riskColor}25` }}>
                        {riskLevel} RISK
                      </span>
                    )}
                    {htmlReport && (
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 20, background: "#f0f0ff", color: "#6366f1", border: "1px solid #e0e0ff" }}>
                        REPORT READY
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
                    {totalIssues > 0 && <span style={{ fontSize: 12, color: "#374151" }}><span style={{ fontWeight: 700, color: "#111827" }}>{totalIssues}</span> issues</span>}
                    {criticalIssues > 0 && <span style={{ fontSize: 12, color: "#dc2626", fontWeight: 700 }}>● {criticalIssues} critical</span>}
                    {majorIssues > 0 && <span style={{ fontSize: 12, color: "#d97706", fontWeight: 600 }}>● {majorIssues} major</span>}
                    <span style={{ fontSize: 11, color: "#9ca3af" }}>
                      {scan.started_at ? new Date(scan.started_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  {htmlReport ? (
                    <motion.button onClick={openReport} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, background: "linear-gradient(135deg, #6366f1, #4f46e5)", border: "none", color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer", boxShadow: "0 2px 8px rgba(99,102,241,0.25)" }}>
                      <ExternalLink size={11} /> Open Report
                    </motion.button>
                  ) : scan.status === "completed" ? (
                    <span style={{ fontSize: 11, color: "#9ca3af", fontStyle: "italic", alignSelf: "center" }}>No report</span>
                  ) : null}
                  <motion.button onClick={() => setSelectedScan(scan.run_id)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#16a34a", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                    <Eye size={11} /> Details
                  </motion.button>
                </div>
              </motion.div>
            );
          })
        )}
      </Card>

      {/* Info banner */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        style={{ marginTop: 16, padding: "14px 20px", background: "linear-gradient(135deg, #eff6ff, #ecfeff)", border: "1px solid #bfdbfe", borderRadius: 14, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", flexShrink: 0 }}>
          <Lightbulb size={16} color="#2563eb" />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1e40af", marginBottom: 2 }}>About BugAudit Reports</div>
          <div style={{ fontSize: 12, color: "#3b82f6", lineHeight: 1.6 }}>
            Reports are self-contained HTML files generated using SonarQube + Bandit + Semgrep + Pylint data. Each includes an issue ledger, security scores, remediation steps, and code snippets — no server required to view.
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── PERFORMANCE MODALS & PAGES ────────────────────────────────────────────────
const PROFILES = ["smoke", "load", "stress", "soak", "spike"];
const PROFILE_META = {
  smoke:  { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", label: "Quick sanity check", vu: "5",   ramp: "10s", dur: "30s" },
  load:   { color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe", label: "Normal traffic",    vu: "50",  ramp: "30s", dur: "5m"  },
  stress: { color: "#dc2626", bg: "#fef2f2", border: "#fecaca", label: "Breaking point",    vu: "200", ramp: "60s", dur: "5m"  },
  soak:   { color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", label: "Endurance test",    vu: "25",  ramp: "30s", dur: "30m" },
  spike:  { color: "#d97706", bg: "#fffbeb", border: "#fde68a", label: "Sudden burst",      vu: "500", ramp: "5s",  dur: "2m"  },
};

function NewPerfModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ test_profile: "load", target_url: "", method: "GET", threads: 50, ramp_up: 30, duration: 300, think_time_ms: 500, expected_status: 200 });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const selectProfile = (p) => {
    const pm = PROFILE_META[p];
    setForm(f => ({ ...f, test_profile: p, threads: Number(pm.vu), ramp_up: parseInt(pm.ramp), duration: pm.dur.includes("m") ? parseInt(pm.dur) * 60 : parseInt(pm.dur) }));
  };
  const submit = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      if (!form.target_url.trim()) throw new Error("Target URL is required");
      const res = await api.post("/performance/run", form);
      setResult(res); onSuccess?.();
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{ background: "white", borderRadius: 22, width: "100%", maxWidth: 560, maxHeight: "92vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        <div style={{ padding: "20px 26px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{ width: 42, height: 42, borderRadius: 13, background: "linear-gradient(135deg, #fef3c7, #fed7aa)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Activity size={18} color="#d97706" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>New Performance Test</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>JMeter engine</div>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><X size={15} /></button>
        </div>
        <div style={{ overflowY: "auto", flex: 1, padding: "20px 26px" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Test Profile</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8, marginBottom: 20 }}>
            {PROFILES.map(p => {
              const pm = PROFILE_META[p]; const active = form.test_profile === p;
              return (
                <motion.button key={p} onClick={() => selectProfile(p)} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
                  style={{ border: `2px solid ${active ? pm.color : "#e5e7eb"}`, borderRadius: 14, padding: "12px 6px 10px", cursor: "pointer", textAlign: "center", background: active ? pm.bg : "white", transition: "all 0.15s" }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: pm.color, marginBottom: 4, letterSpacing: "0.1em" }}>{p.toUpperCase()}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: pm.color, lineHeight: 1, marginBottom: 4 }}>{pm.vu}</div>
                  <div style={{ fontSize: 9, color: "#9ca3af" }}>VUs · {pm.dur}</div>
                </motion.button>
              );
            })}
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 7 }}>Target URL</label>
            <input value={form.target_url} onChange={e => set("target_url", e.target.value)} placeholder="https://api.yourapp.com/endpoint"
              style={{ width: "100%", border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "#111827", outline: "none", boxSizing: "border-box", background: "#fafafa" }} />
          </div>
          {error && <div style={{ display: "flex", gap: 8, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "10px 14px", marginBottom: 16 }}><AlertTriangle size={13} color="#dc2626" /><span style={{ fontSize: 13, color: "#dc2626" }}>{error}</span></div>}
          {result && <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "10px 14px", marginBottom: 16 }}><div style={{ fontSize: 12, fontWeight: 600, color: "#16a34a" }}>Test submitted — Run ID: {result.run_id}</div></div>}
        </div>
        <div style={{ padding: "16px 26px", borderTop: "1px solid #f3f4f6", flexShrink: 0 }}>
          <button onClick={submit} disabled={loading}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "13px 0", borderRadius: 11, background: loading ? "#e5e7eb" : "#111827", border: "none", color: loading ? "#9ca3af" : "white", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer" }}>
            {loading ? <><Spinner size={14} color="#9ca3af" /> Starting…</> : <><Play size={14} fill="currentColor" /> Start Performance Test</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function RunDetailModal({ runId, onClose }) {
  const { data, loading, error } = useFetch(runId ? `/performance/${runId}` : null, [runId]);
  const m = data?.metrics ?? {};
  const maxRT = m.max_response_time_ms || 2000;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{ background: "white", borderRadius: 22, width: "100%", maxWidth: 820, maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        <div style={{ padding: "20px 26px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}><Activity size={17} color="#2563eb" /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Run Details</div>
            <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "monospace", marginTop: 1 }}>{runId}</div>
          </div>
          {data?.status && <StatusPill status={data.status} />}
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><X size={14} /></button>
        </div>
        <div style={{ overflowY: "auto", flex: 1, padding: 26 }}>
          {loading && <div style={{ display: "flex", justifyContent: "center", padding: 56 }}><Spinner size={32} /></div>}
          {error && <div style={{ color: "#dc2626", fontSize: 13, padding: 24 }}>Error: {error}</div>}
          {data && !loading && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 1, background: "#f3f4f6", borderRadius: 14, overflow: "hidden", marginBottom: 24 }}>
                {[
                  { label: "Run ID", val: <span style={{ fontFamily: "monospace", fontSize: 12 }}>{data.run_id}</span> },
                  { label: "Status", val: <StatusPill status={data.status} /> },
                  { label: "Profile", val: <ProfileBadge profile={data.test_profile} /> },
                  { label: "Started", val: data.started_at ? new Date(data.started_at).toLocaleTimeString() : "—" },
                ].map(r => (
                  <div key={r.label} style={{ background: "white", padding: "14px 18px" }}>
                    <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", marginBottom: 5, fontWeight: 600 }}>{r.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#111827" }}>{r.val}</div>
                  </div>
                ))}
              </div>
              {Object.keys(m).length > 0 && (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 24 }}>
                    {[
                      { label: "Total Requests", value: m.total_requests?.toLocaleString(), color: "#2563eb" },
                      { label: "Success", value: m.success_requests?.toLocaleString(), color: "#16a34a" },
                      { label: "Failed", value: m.failed_requests?.toLocaleString(), color: "#dc2626" },
                      { label: "Error Rate", value: m.error_rate !== undefined ? `${m.error_rate}%` : "—", color: "#dc2626" },
                      { label: "Throughput", value: m.throughput_req_per_sec ? `${m.throughput_req_per_sec} req/s` : "—", color: "#0891b2" },
                      { label: "Avg Response", value: m.avg_response_time_ms ? `${m.avg_response_time_ms}ms` : "—", color: "#7c3aed" },
                    ].map(item => (
                      <div key={item.label} style={{ background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: 12, padding: "14px 16px" }}>
                        <div style={{ fontSize: 10, textTransform: "uppercase", color: "#9ca3af", marginBottom: 7, letterSpacing: "0.08em", fontWeight: 600 }}>{item.label}</div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: item.color, fontFamily: "'Sora', sans-serif" }}>{item.value ?? "—"}</div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>Latency Breakdown</div>
                    {[
                      { label: "Min", val: m.min_response_time_ms, color: "#16a34a" },
                      { label: "Avg", val: m.avg_response_time_ms, color: "#2563eb" },
                      { label: "P90", val: m.p90_latency_ms, color: "#d97706" },
                      { label: "P95", val: m.p95_latency_ms, color: "#d97706" },
                      { label: "Max", val: m.max_response_time_ms, color: "#dc2626" },
                    ].map(({ label, val, color }) => (
                      <div key={label} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                          <span style={{ color: "#6b7280", fontWeight: 500 }}>{label}</span>
                          <span style={{ color, fontWeight: 700, fontFamily: "monospace" }}>{val !== undefined ? `${val}ms` : "—"}</span>
                        </div>
                        <div style={{ height: 6, background: "#f3f4f6", borderRadius: 4 }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${val ? (val / maxRT) * 100 : 0}%` }}
                            style={{ height: "100%", background: color, borderRadius: 4 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <a href={api.downloadUrl(`/performance/report/pdf/${runId}`)} target="_blank" rel="noreferrer"
                  style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: 10, background: "#fee2e2", color: "#dc2626", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
                  <Download size={13} /> PDF
                </a>
                <a href={api.downloadUrl(`/performance/report/html/${runId}`)} target="_blank" rel="noreferrer"
                  style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: 10, background: "#eff6ff", color: "#2563eb", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
                  <ExternalLink size={13} /> HTML Report
                </a>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function PerfHistoryPage() {
  const { data, loading, error, refetch } = useFetch("/performance/history");
  const [selectedRun, setSelectedRun] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const runs = Array.isArray(data) ? data : (data?.runs ?? data?.history ?? []);
  const completed = runs.filter(r => r.status?.toLowerCase() === "completed").length;
  const passRate = runs.length ? Math.round((completed / runs.length) * 100) : null;
  const failed = runs.filter(r => ["failed","error"].includes(r.status?.toLowerCase())).length;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {selectedRun && <RunDetailModal runId={selectedRun} onClose={() => setSelectedRun(null)} />}
        {showModal && <NewPerfModal onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); refetch(); }} />}
      </AnimatePresence>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0 }}>Performance Tests</h1>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: "5px 0 0" }}>JMeter load testing history and metrics</p>
        </div>
        <ActionBtn onClick={() => setShowModal(true)} icon={Plus} variant="primary" size="md">New Test</ActionBtn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Runs" value={loading ? null : runs.length} loading={loading} icon={Activity} color="#2563eb" sub="All time" />
        <StatCard label="Completed" value={loading ? null : completed} loading={loading} icon={CheckCircle} color="#16a34a" trendPct={5} trendUp sub="vs last period" />
        <StatCard label="Pass Rate" value={loading || passRate === null ? null : `${passRate}%`} loading={loading} icon={TrendingUp} color="#0891b2" sub="Success ratio" />
        <StatCard label="Failed" value={loading ? null : failed} loading={loading} icon={AlertTriangle} color="#dc2626" sub="Needs attention" />
      </div>

      <Card>
        <CardHeader title="Performance Run History" sub="GET /performance/history"
          right={<>
            <ActionBtn onClick={refetch} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
            <ActionBtn onClick={() => setShowModal(true)} icon={Plus} variant="primary">New Test</ActionBtn>
          </>} />
        {error && <div style={{ color: "#dc2626", fontSize: 13, padding: 24 }}>Error: {error}</div>}
        {!error && (
          <DataTable cols={["Run ID", "Profile", "Status", "Started", "Finished", "Actions"]} loading={loading} emptyTitle="No performance runs yet"
            rows={runs.map(r => [
              <span style={{ fontFamily: "monospace", fontSize: 11, color: "#9ca3af" }}>{r.run_id}</span>,
              <ProfileBadge profile={r.test_profile ?? r.profile ?? "custom"} />,
              <StatusPill status={r.status} />,
              r.started_at ? new Date(r.started_at).toLocaleString() : "—",
              r.finished_at ? new Date(r.finished_at).toLocaleString() : "—",
              <div style={{ display: "flex", gap: 6 }}>
                <ActionBtn onClick={() => setSelectedRun(r.run_id)} icon={Eye} variant="success" size="xs">View</ActionBtn>
                <a href={api.downloadUrl(`/performance/report/pdf/${r.run_id}`)} target="_blank" rel="noreferrer"
                  style={{ display: "flex", alignItems: "center", gap: 5, background: "#fee2e2", borderRadius: 7, padding: "5px 11px", fontSize: 11, color: "#dc2626", fontWeight: 600, textDecoration: "none" }}>
                  <Download size={11} /> PDF
                </a>
              </div>,
            ])}
          />
        )}
      </Card>
    </motion.div>
  );
}

// ── BILLING PAGE ──────────────────────────────────────────────────────────────
function BillingPage({ credits, creditsData, creditsLoading, onRefreshCredits, onUpgrade }) {
  const { data: historyRaw, loading: histLoading, refetch } = useFetch("/payment/history");
  const payments = Array.isArray(historyRaw) ? historyRaw : [];
  const activePlan = creditsData?.active_plan;
  const activePlanName = creditsData?.active_plan_name;
  const activePlanBilling = creditsData?.active_plan_billing;
  const planMeta = activePlan ? PLAN_META[activePlan] : null;
  const totalSpent = payments.filter(p => p.status === "paid").reduce((sum, p) => sum + (p.amount ?? 0) / 100, 0);
  const creditPurchases = payments.filter(p => p.item_type === "credits" && p.status === "paid");
  const totalExtraCredits = creditPurchases.reduce((sum, p) => sum + (CREDIT_PACK_META[p.item_id]?.credits ?? 0), 0);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0 }}>Billing & Credits</h1>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: "5px 0 0" }}>Manage your plan, credits, and payment history.</p>
        </div>
        <ActionBtn onClick={onUpgrade} icon={Sparkles} variant="primary" size="md">Upgrade Plan</ActionBtn>
      </div>

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 }}>
        {/* Plan card */}
        <div style={{ background: "white", border: `2px solid ${planMeta?.color ?? "#e5e7eb"}`, borderRadius: 18, padding: "20px 22px", position: "relative", overflow: "hidden", boxShadow: planMeta ? `0 4px 20px ${planMeta.color}18` : "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: planMeta?.color ?? "#e5e7eb" }} />
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>Active Plan</div>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: planMeta ? `${planMeta.color}14` : "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {planMeta ? <planMeta.icon size={16} color={planMeta.color} /> : <Package size={16} color="#9ca3af" />}
            </div>
          </div>
          {creditsLoading ? <div style={{ fontSize: 13, color: "#9ca3af" }}>Loading…</div> : activePlan ? (
            <>
              <div style={{ fontSize: 26, fontWeight: 800, color: planMeta.color, fontFamily: "'Sora', sans-serif", lineHeight: 1, marginBottom: 6 }}>{activePlanName}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", background: "#f3f4f6", padding: "3px 9px", borderRadius: 6, textTransform: "capitalize" }}>{activePlanBilling}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#16a34a", background: "#dcfce7", padding: "3px 9px", borderRadius: 6 }}>Active</span>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#374151", fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>No Plan</div>
              <motion.button onClick={onUpgrade} whileTap={{ scale: 0.97 }} style={{ fontSize: 11, fontWeight: 700, color: "#2563eb", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 7, padding: "4px 12px", cursor: "pointer" }}>Choose a plan</motion.button>
            </>
          )}
        </div>

        {/* Credits card */}
        <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "20px 22px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #16a34a, #0891b2)" }} />
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>Total Credits</div>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center" }}><ZapIcon size={16} color="#16a34a" /></div>
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1, marginBottom: 6 }}>
            {creditsLoading ? "—" : credits?.toLocaleString() ?? "0"}
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af" }}>{totalExtraCredits > 0 ? `incl. ${totalExtraCredits.toLocaleString()} top-up` : "From your active plan"}</div>
        </div>

        {/* Spent card */}
        <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "20px 22px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #7c3aed, #2563eb)" }} />
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>Total Spent</div>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: "#f5f3ff", display: "flex", alignItems: "center", justifyContent: "center" }}><Receipt size={16} color="#7c3aed" /></div>
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1, marginBottom: 6 }}>
            ₹{totalSpent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af" }}>{payments.filter(p => p.status === "paid").length} successful payment{payments.filter(p => p.status === "paid").length !== 1 ? "s" : ""}</div>
        </div>
      </div>

      {/* Payment History */}
      <Card>
        <CardHeader title="Payment History" sub="GET /payment/history"
          right={<ActionBtn onClick={refetch} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>} />
        {histLoading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 56, gap: 10 }}><Spinner /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading payment history…</span></div>
        ) : payments.length === 0 ? (
          <div style={{ padding: "56px 24px", textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "#f9fafb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", border: "1px solid #f0f0f0" }}><Receipt size={22} color="#d1d5db" /></div>
            <div style={{ fontSize: 14, color: "#374151", fontWeight: 600, marginBottom: 4 }}>No payments yet</div>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 16 }}>Payment history will appear here once you make a purchase.</div>
            <ActionBtn onClick={onUpgrade} icon={Sparkles} variant="primary" size="sm">View Plans</ActionBtn>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#fafafa" }}>
                {["Date","Item","Type","Amount","Credits","Status"].map(col => (
                  <th key={col} style={{ textAlign: "left", padding: "10px 20px", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", fontWeight: 700, borderBottom: "1px solid #f3f4f6" }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p, i) => {
                const isPlan = p.item_type === "plan";
                const meta = isPlan ? PLAN_META[p.item_id] : null;
                const packMeta = !isPlan ? CREDIT_PACK_META[p.item_id] : null;
                const creditsFromThis = isPlan ? (meta?.credits ?? 0) : (packMeta?.credits ?? 0);
                const amount = (p.amount ?? 0) / 100;
                return (
                  <motion.tr key={p._id ?? i} whileHover={{ background: "#fafafa" }} style={{ cursor: "default" }}>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none", color: "#6b7280", fontSize: 12 }}>
                      {p.created_at ? new Date(p.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none", color: "#111827", fontWeight: 600 }}>
                      {isPlan ? `${meta?.name ?? p.item_id} Plan` : `${packMeta?.name ?? p.item_id} Credit Pack`}
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none" }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: isPlan ? "#eff6ff" : "#f0fdf4", color: isPlan ? "#2563eb" : "#16a34a" }}>{isPlan ? "Plan" : "Credits"}</span>
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none", color: "#111827", fontWeight: 700, fontFamily: "'Sora', sans-serif" }}>₹{amount.toLocaleString("en-IN")}</td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none" }}>
                      {creditsFromThis > 0 ? <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: "#16a34a" }}><ZapIcon size={11} />+{creditsFromThis.toLocaleString()}</span> : "—"}
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none" }}><PaymentStatusPill status={p.status} /></td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </motion.div>
  );
}

// ── OVERVIEW PAGE ─────────────────────────────────────────────────────────────
function OverviewPage({ setPage, health, healthLoading, setShowPricing, user, onNewScan }) {
  const { data: historyData, loading: histLoading, refetch } = useFetch("/performance/history");
  const { data: scanHistoryData, loading: scanHistLoading, refetch: refetchScans } = useFetch("/scan/history");
  const [showPerfModal, setShowPerfModal] = useState(false);
  const [scanToast, setScanToast] = useState(null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const name = user?.name?.split(" ")[0] ?? "there";

  const runs = Array.isArray(historyData) ? historyData : (historyData?.runs ?? historyData?.history ?? []);
  const scanList = Array.isArray(scanHistoryData) ? scanHistoryData : (scanHistoryData?.scans ?? scanHistoryData?.history ?? []);

  const recentScans = [...scanList].sort((a, b) => new Date(b.started_at ?? 0) - new Date(a.started_at ?? 0)).slice(0, 5);
  const recentRuns  = [...runs].sort((a, b) => new Date(b.started_at ?? 0) - new Date(a.started_at ?? 0)).slice(0, 5);

  const completed = runs.filter(r => r.status?.toLowerCase() === "completed").length;
  const passRate = runs.length ? Math.round((completed / runs.length) * 100) : null;
  const failed = runs.filter(r => ["failed","error"].includes(r.status?.toLowerCase())).length;

  // ✅ FIXED: latest completed scan with a report uses scan.result.report
  const latestWithReport = [...scanList]
    .filter(s => s.status?.toLowerCase() === "completed" && typeof s?.result?.report === "string" && s.result.report.length > 100)
    .sort((a, b) => new Date(b.started_at ?? 0) - new Date(a.started_at ?? 0))[0];

  const openLatestReport = () => {
    if (!latestWithReport?.result?.report) return;
    const win = window.open("", "_blank", "noopener,noreferrer");
    if (!win) return;
    win.document.open(); win.document.write(latestWithReport.result.report); win.document.close();
  };

  const profileCounts = {};
  runs.forEach(r => { const p = r.test_profile ?? "custom"; profileCounts[p] = (profileCounts[p] || 0) + 1; });
  const donutSegs = Object.entries(profileCounts).map(([p, c]) => ({ color: PROFILE_META[p]?.color ?? "#9ca3af", value: c, label: p }));

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {showPerfModal && <NewPerfModal onClose={() => setShowPerfModal(false)} onSuccess={() => { setShowPerfModal(false); refetch(); }} />}
        {scanToast && <ScanToast message={scanToast.message} type={scanToast.type} onClose={() => setScanToast(null)} />}
      </AnimatePresence>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <motion.div animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 2 }}
              style={{ width: 7, height: 7, borderRadius: "50%", background: "#16a34a" }} />
            <span style={{ fontSize: 10, fontWeight: 700, color: "#15803d", letterSpacing: "0.1em", textTransform: "uppercase" }}>Pipeline Live</span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0, letterSpacing: "-0.03em" }}>
            {greeting}, {name}.
          </h1>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: "6px 0 0" }}>Here's your audit pipeline overview.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <ActionBtn onClick={() => setShowPerfModal(true)} icon={Activity} variant="ghost" size="md">New Test</ActionBtn>
          <ActionBtn onClick={onNewScan} icon={Plus} variant="primary" size="md">New Scan</ActionBtn>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Runs" value={histLoading ? null : runs.length} loading={histLoading} icon={Activity} color="#2563eb" trendPct={5.4} trendUp sub="vs last month" />
        <StatCard label="Completed" value={histLoading ? null : completed} loading={histLoading} icon={CheckCircle} color="#16a34a" trendPct={3} trendUp sub="vs last month" />
        <StatCard label="Pass Rate" value={histLoading || passRate === null ? null : `${passRate}%`} loading={histLoading} icon={TrendingUp} color="#0891b2" sub="Performance tests" />
        <StatCard label="Code Scans" value={scanHistLoading ? null : scanList.length} loading={scanHistLoading} icon={Shield} color="#7c3aed" sub="All time" />
      </div>

      {/* Latest Report Banner — only shown when there's actually a report */}
      {latestWithReport && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          style={{ background: "linear-gradient(135deg, #0f172a, #1e293b)", borderRadius: 18, padding: "20px 24px", marginBottom: 20, position: "relative", overflow: "hidden", boxShadow: "0 8px 32px rgba(15,23,42,0.18)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #6366f1, #2563eb, #0891b2, #16a34a)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: "rgba(99,102,241,0.18)", border: "1px solid rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <FileText size={20} color="#818cf8" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: "white", fontFamily: "'Sora', sans-serif" }}>Latest Security Report</span>
                {(() => {
                  const { riskLevel, score } = extractReportData(latestWithReport);
                  const riskColor = { CRITICAL: "#dc2626", HIGH: "#ea580c", MEDIUM: "#d97706", LOW: "#16a34a" }[riskLevel] ?? "#6b7280";
                  return riskLevel ? <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 20, background: `${riskColor}22`, color: riskColor, border: `1px solid ${riskColor}40` }}>{riskLevel} RISK</span> : null;
                })()}
              </div>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>
                {latestWithReport.run_id} · {latestWithReport.started_at ? new Date(latestWithReport.started_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : ""}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <motion.button onClick={openLatestReport} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #4f46e5)", border: "none", color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                <ExternalLink size={12} /> Open Report
              </motion.button>
              <motion.button onClick={() => setPage("reports")} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 10, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#e2e8f0", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                <FileText size={12} /> All Reports
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Tool cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        {[
          { icon: Shield, title: "Code Security Scan", desc: "Scan any GitHub repo or ZIP for vulnerabilities using SonarQube, Bandit, and Semgrep.", color: "#2563eb", bg: "linear-gradient(135deg, #eff6ff, #dbeafe)", onClick: onNewScan, histPage: "scans", btnLabel: "Run Scan" },
          { icon: Activity, title: "Performance Test", desc: "Run JMeter load tests across smoke, load, stress, soak, and spike profiles.", color: "#d97706", bg: "linear-gradient(135deg, #fef3c7, #fed7aa)", onClick: () => setShowPerfModal(true), histPage: "performance", btnLabel: "Run Test" },
        ].map(tool => (
          <motion.div key={tool.title} whileHover={{ y: -3, boxShadow: `0 16px 40px ${tool.color}12` }}
            style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "22px 24px", position: "relative", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: tool.bg }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: tool.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <tool.icon size={20} color={tool.color} />
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#16a34a", background: "#dcfce7", padding: "3px 10px", borderRadius: 20, border: "1px solid #bbf7d0" }}>Live</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>{tool.title}</div>
            <div style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.6, marginBottom: 18 }}>{tool.desc}</div>
            <div style={{ display: "flex", gap: 8 }}>
              <ActionBtn onClick={tool.onClick} icon={Play} variant="primary" size="sm">{tool.btnLabel}</ActionBtn>
              <ActionBtn onClick={() => setPage(tool.histPage)} icon={ArrowRight} variant="ghost" size="sm">History</ActionBtn>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent tables */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <Card>
          <CardHeader title="Recent Code Scans" sub="Latest 5 scans"
            right={<ActionBtn onClick={() => setPage("scans")} icon={ArrowRight} variant="ghost" size="xs">All</ActionBtn>} />
          <DataTable cols={["Run ID", "Type", "Status", "Started"]} loading={scanHistLoading} emptyTitle="No scans yet"
            rows={recentScans.map(s => [
              <span style={{ fontFamily: "monospace", fontSize: 11, color: "#9ca3af" }}>{s.run_id}</span>,
              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 5, background: s.type === "github" ? "#eff6ff" : "#f5f3ff", color: s.type === "github" ? "#2563eb" : "#7c3aed" }}>{s.type === "github" ? "GitHub" : "ZIP"}</span>,
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}><StatusPill status={s.status} />{s.status === "running" && <Spinner size={11} color="#ca8a04" />}</div>,
              s.started_at ? new Date(s.started_at).toLocaleString() : "—",
            ])}
          />
        </Card>
        <Card>
          <CardHeader title="Recent Performance Runs" sub="Latest 5 runs"
            right={<ActionBtn onClick={() => setPage("performance")} icon={ArrowRight} variant="ghost" size="xs">All</ActionBtn>} />
          <DataTable cols={["Run ID", "Profile", "Status", "Started"]} loading={histLoading} emptyTitle="No runs yet"
            rows={recentRuns.map(r => [
              <span style={{ fontFamily: "monospace", fontSize: 11, color: "#9ca3af" }}>{r.run_id}</span>,
              <ProfileBadge profile={r.test_profile ?? r.profile ?? "custom"} />,
              <StatusPill status={r.status} />,
              r.started_at ? new Date(r.started_at).toLocaleString() : "—",
            ])}
          />
        </Card>
      </div>

      {/* Bottom widgets */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
        <div />
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {donutSegs.length > 0 && (
            <Card>
              <CardHeader title="Profile Distribution" sub="Test type breakdown" />
              <div style={{ padding: "18px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <Donut segments={donutSegs} size={84} />
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 14, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{runs.length}</span>
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    {donutSegs.map(seg => (
                      <div key={seg.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: seg.color }} />
                          <span style={{ fontSize: 12, color: "#374151", fontWeight: 500, textTransform: "capitalize" }}>{seg.label}</span>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "#111827" }}>{seg.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}
          <Card>
            <CardHeader title="Schedule" />
            <div style={{ padding: "16px 20px 20px" }}><CalendarWidget /></div>
          </Card>
          <Card>
            <CardHeader title="Coming Soon" />
            <div style={{ padding: "10px 16px 16px" }}>
              {[
                { name: "Pipeline",   icon: GitBranch, color: "#7c3aed", bg: "#f5f3ff" },
                { name: "AI Engine",  icon: Cpu,       color: "#d97706", bg: "#fffbeb" },
                { name: "Storage",    icon: Box,       color: "#16a34a", bg: "#f0fdf4" },
                { name: "Compliance", icon: FlaskConical, color: "#0891b2", bg: "#ecfeff" },
              ].map((m, i) => (
                <div key={m.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 3 ? "1px solid #f5f5f5" : "none" }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: m.bg, display: "flex", alignItems: "center", justifyContent: "center" }}><m.icon size={15} color={m.color} /></div>
                  <span style={{ fontSize: 13, color: "#374151", fontWeight: 600, flex: 1 }}>{m.name}</span>
                  <span style={{ fontSize: 9, fontWeight: 700, color: "#9ca3af", background: "#f3f4f6", padding: "3px 8px", borderRadius: 6, border: "1px solid #e5e7eb" }}>SOON</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}

// ── NAV ITEM ──────────────────────────────────────────────────────────────────
function NavItem({ icon: Icon, label, active, onClick, soon, badge, iconColor = "#6b7280", iconBg = "#f3f4f6" }) {
  return (
    <motion.button onClick={!soon ? onClick : undefined}
      whileHover={!soon ? { background: "#f8fafc" } : {}}
      style={{ display: "flex", alignItems: "center", gap: 11, padding: "7px 10px", borderRadius: 11, cursor: soon ? "not-allowed" : "pointer", fontSize: 13.5, color: active ? "#111827" : "#374151", background: active ? "#f1f5f9" : "transparent", border: "none", width: "100%", textAlign: "left", opacity: soon ? 0.55 : 1, fontWeight: active ? 700 : 500, transition: "background 0.15s", fontFamily: "'Manrope', sans-serif", marginBottom: 2 }}>
      <div style={{ width: 32, height: 32, borderRadius: 9, background: active ? "#111827" : iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.15s" }}>
        <Icon size={15} color={active ? "white" : iconColor} strokeWidth={2} />
      </div>
      <span style={{ flex: 1 }}>{label}</span>
      {badge && <span style={{ fontSize: 10, fontWeight: 700, background: "#ef4444", color: "white", padding: "2px 7px", borderRadius: 20 }}>{badge}</span>}
      {soon && <span style={{ fontSize: 9, fontWeight: 700, color: "#94a3b8", background: "#f1f5f9", padding: "2px 7px", borderRadius: 5, border: "1px solid #e2e8f0" }}>SOON</span>}
    </motion.button>
  );
}

// ── DASHBOARD ROOT ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState("overview");
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [showPricing, setShowPricing] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [globalScanToast, setGlobalScanToast] = useState(null);
  const [user, setUser] = useState(null);
  const [credits, setCredits] = useState(0);
  const [creditsData, setCreditsData] = useState(null);
  const [creditsLoading, setCreditsLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    const paymentStatus = searchParams.get("payment");
    if (!sessionId || paymentStatus !== "success") return;
    setSearchParams({}, { replace: true });
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`${BASE_URL}/payment/history`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(payments => {
        const match = Array.isArray(payments) ? payments.find(p => p.stripe_session_id === sessionId) : null;
        setPaymentSuccess(match ?? { item_type: "plan", item_id: "pro" });
        fetchCredits();
      })
      .catch(() => setPaymentSuccess({ item_type: "plan", item_id: "pro" }));
  }, []);

  const fetchCredits = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setCreditsLoading(true);
    try {
      const data = await api.get("/payment/credits");
      setCredits(data?.credits ?? data?.scan_credits ?? 0);
      setCreditsData(data ?? null);
    } catch (_) { setCredits(0); setCreditsData(null); } finally { setCreditsLoading(false); }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) { try { setUser(JSON.parse(storedUser)); } catch (e) {} }
    fetchCredits();
  }, [fetchCredits]);

  const checkHealth = useCallback(() => {
    setHealthLoading(true);
    fetch(`${BASE_URL}/health`, { headers: getAuthHeaders() })
      .then(() => setHealth(true)).catch(() => setHealth(false)).finally(() => setHealthLoading(false));
  }, []);

  useEffect(() => {
    checkHealth();
    const t = setInterval(checkHealth, 30000);
    return () => clearInterval(t);
  }, [checkHealth]);

  const activePlan = creditsData?.active_plan;
  const planMeta = activePlan ? PLAN_META[activePlan] : null;
  const pageLabel = { overview: "Dashboard", performance: "Performance", scans: "Code Scans", billing: "Billing & Credits", reports: "Reports" }[page] ?? page;

  const handleNewScan = () => setShowScanModal(true);
  const handleScanSuccess = (result) => {
    setShowScanModal(false);
    fetchCredits();
    if (result?.status === "completed") {
      setGlobalScanToast({ message: `Scan completed — ${result.credits_used ?? 0} credits used`, type: "success" });
    } else {
      setGlobalScanToast({ message: `Scan started — Run ID: ${result?.run_id}`, type: "running" });
    }
    setPage("scans");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
        body { background:#f5f6fa; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:#e2e8f0; border-radius:4px; }
        input, select, button { font-family:'Manrope', sans-serif; }
      `}</style>

      <AnimatePresence>
        {paymentSuccess && <PaymentSuccessToast payment={paymentSuccess} onClose={() => { setPaymentSuccess(null); fetchCredits(); }} />}
      </AnimatePresence>
      <AnimatePresence>
        {globalScanToast && <ScanToast message={globalScanToast.message} type={globalScanToast.type} onClose={() => setGlobalScanToast(null)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showScanModal && <NewScanModal onClose={() => setShowScanModal(false)} onSuccess={handleScanSuccess} />}
      </AnimatePresence>
      <AnimatePresence>
        {showPricing && <PricingModal open={showPricing} onClose={() => { setShowPricing(false); fetchCredits(); }} />}
      </AnimatePresence>

      <div style={{ display: "flex", height: "100vh", background: "#f5f6fa", fontFamily: "'Manrope', sans-serif", overflow: "hidden" }}>

        {/* ── SIDEBAR ── */}
        <nav style={{ width: 252, background: "white", borderRight: "1px solid #f0f0f0", display: "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto", boxShadow: "2px 0 16px rgba(0,0,0,0.04)" }}>
          {/* Logo */}
          <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid #f5f5f5" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: "white", border: "1.5px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", padding: 3, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                <BugAuditLogo size={32} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", letterSpacing: "-0.02em" }}>BugAudit</div>
                <div style={{ fontSize: 9, color: "#9ca3af", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, marginTop: 1 }}>Engine · v3.0</div>
              </div>
            </div>
          </div>

          {/* Search */}
          <div style={{ padding: "12px 14px", borderBottom: "1px solid #f9fafb" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 10, padding: "8px 12px", cursor: "pointer" }}>
              <Search size={13} color="#94a3b8" />
              <span style={{ fontSize: 12.5, color: "#94a3b8", fontWeight: 500, flex: 1 }}>Search anything…</span>
              <span style={{ fontSize: 10, color: "#cbd5e1", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 5, padding: "1px 6px", fontFamily: "monospace" }}>K</span>
            </div>
          </div>

          {/* Back to home */}
          <div style={{ padding: "10px 14px 2px" }}>
            <motion.button onClick={() => navigate('/')} whileHover={{ background: "#eff6ff" }}
              style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 12px", borderRadius: 10, cursor: "pointer", fontSize: 12.5, color: "#2563eb", background: "transparent", border: "none", width: "100%", textAlign: "left", fontWeight: 600, fontFamily: "'Manrope', sans-serif" }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}><Home size={12} color="#2563eb" /></div>
              Back to Home
            </motion.button>
          </div>

          {/* Main nav */}
          <div style={{ padding: "10px 14px 4px" }}>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", color: "#cbd5e1", textTransform: "uppercase", marginBottom: 8, paddingLeft: 10 }}>Main</div>
            <NavItem icon={LayoutDashboard} label="Dashboard"   active={page === "overview"}     onClick={() => setPage("overview")}     iconColor="#2563eb" iconBg="#eff6ff" />
            <NavItem icon={BarChart2}       label="Analytics"   soon                                                                     iconColor="#7c3aed" iconBg="#f5f3ff" />
            <NavItem icon={Activity}        label="Performance" active={page === "performance"}  onClick={() => setPage("performance")}  iconColor="#0891b2" iconBg="#ecfeff" />
            <NavItem icon={Shield}          label="Code Scans"  active={page === "scans"}        onClick={() => setPage("scans")}        iconColor="#16a34a" iconBg="#f0fdf4" />
            <NavItem icon={FileText}        label="Reports"     active={page === "reports"}      onClick={() => setPage("reports")}     iconColor="#6366f1" iconBg="#f0f0ff" />
            <NavItem icon={Bell}            label="Notifications" badge="23" soon                                                        iconColor="#dc2626" iconBg="#fef2f2" />
          </div>

          <div style={{ padding: "4px 14px 12px" }}>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", color: "#cbd5e1", textTransform: "uppercase", marginBottom: 8, paddingLeft: 10 }}>Account</div>
            <NavItem icon={CreditCard} label="Billing & Credits" active={page === "billing"} onClick={() => setPage("billing")} iconColor="#7c3aed" iconBg="#f5f3ff" />
            <NavItem icon={Settings}   label="Settings"          soon iconColor="#6b7280" iconBg="#f3f4f6" />
          </div>

          <CreditsWidget credits={credits} loading={creditsLoading} activePlan={activePlan} />

          {/* Health indicator */}
          <div style={{ margin: "0 14px 14px", padding: "10px 14px", borderRadius: 12, background: health ? "#f0fdf4" : "#fef2f2", border: `1px solid ${health ? "#bbf7d0" : "#fecaca"}`, display: "flex", alignItems: "center", gap: 8 }}>
            <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 2 }}
              style={{ width: 7, height: 7, borderRadius: "50%", background: health ? "#16a34a" : "#dc2626" }} />
            <span style={{ fontSize: 11, color: health ? "#15803d" : "#dc2626", fontWeight: 700 }}>
              {healthLoading ? "Checking…" : health ? "Backend Online" : "Backend Offline"}
            </span>
            <button onClick={checkHealth} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#9ca3af" }}>
              <RefreshCw size={11} />
            </button>
          </div>

          {/* User / plan footer */}
          <div style={{ marginTop: "auto", padding: "14px", borderTop: "1px solid #f5f5f5" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 11, marginBottom: 10 }}>
              {user?.picture ? (
                <img src={user.picture} alt="profile" style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #0891b2)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 14 }}>
                  {user?.name?.[0] ?? "U"}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name ?? "User"}</div>
                <div style={{ fontSize: 10, color: "#9ca3af", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email ?? ""}</div>
              </div>
            </div>

            {!activePlan ? (
              <div style={{ background: "linear-gradient(135deg, #111827, #1e293b)", borderRadius: 14, padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(251,191,36,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <ZapIcon size={13} color="#fbbf24" />
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "white" }}>Upgrade to Pro</div>
                </div>
                <div style={{ fontSize: 10, color: "#6b7280", lineHeight: 1.5, marginBottom: 10 }}>Unlock AI-assisted fixes, unlimited scans & priority support.</div>
                <motion.button onClick={() => setShowPricing(true)} whileHover={{ opacity: 0.9 }} whileTap={{ scale: 0.97 }}
                  style={{ width: "100%", padding: "8px 0", borderRadius: 9, background: "linear-gradient(135deg, #2563eb, #0891b2)", border: "none", color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                  View Plans
                </motion.button>
              </div>
            ) : (
              <div style={{ background: `linear-gradient(135deg, ${planMeta.color}15, ${planMeta.color}08)`, border: `1px solid ${planMeta.color}30`, borderRadius: 14, padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: `${planMeta.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <planMeta.icon size={13} color={planMeta.color} />
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#111827" }}>{planMeta.name} Plan Active</div>
                </div>
                <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 10 }}>{credits.toLocaleString()} scan credits remaining</div>
                <motion.button onClick={() => setPage("billing")} whileHover={{ opacity: 0.9 }} whileTap={{ scale: 0.97 }}
                  style={{ width: "100%", padding: "8px 0", borderRadius: 9, background: planMeta.color, border: "none", color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                  Manage Billing
                </motion.button>
              </div>
            )}
          </div>
        </nav>

        {/* ── MAIN CONTENT ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* Topbar */}
          <div style={{ height: 64, background: "white", borderBottom: "1px solid #f0f0f0", display: "flex", alignItems: "center", padding: "0 24px", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>BugAudit</span>
              <ChevronRight size={13} color="#d1d5db" />
              <span style={{ fontSize: 13, color: "#111827", fontWeight: 700, fontFamily: "'Sora', sans-serif" }}>{pageLabel}</span>
            </div>

            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
              {/* Quick new scan button in topbar */}
              <motion.button onClick={handleNewScan} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                style={{ display: "flex", alignItems: "center", gap: 6, background: "#111827", border: "none", borderRadius: 10, padding: "7px 14px", color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                <Plus size={13} /> New Scan
              </motion.button>

              {/* Credits chip */}
              <motion.button onClick={() => setPage("billing")} whileHover={{ scale: 1.02 }}
                style={{ display: "flex", alignItems: "center", gap: 6, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "7px 12px", cursor: "pointer" }}>
                <ZapIcon size={12} color="#16a34a" />
                <span style={{ fontSize: 12, color: "#15803d", fontWeight: 700, fontFamily: "'Sora', sans-serif" }}>{creditsLoading ? "—" : credits.toLocaleString()}</span>
                <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>credits</span>
              </motion.button>

              {/* Plan chip */}
              {activePlan && planMeta && (
                <motion.button onClick={() => setPage("billing")} whileHover={{ scale: 1.02 }}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: `${planMeta.color}12`, border: `1px solid ${planMeta.color}30`, borderRadius: 10, padding: "7px 12px", cursor: "pointer" }}>
                  <planMeta.icon size={12} color={planMeta.color} />
                  <span style={{ fontSize: 12, color: planMeta.color, fontWeight: 700 }}>{planMeta.name}</span>
                </motion.button>
              )}

              {/* Health chip */}
              <div style={{ display: "flex", alignItems: "center", gap: 6, background: health ? "#f0fdf4" : "#fef2f2", border: `1px solid ${health ? "#bbf7d0" : "#fecaca"}`, borderRadius: 10, padding: "7px 12px" }}>
                {health ? <Wifi size={13} color="#16a34a" /> : <WifiOff size={13} color="#dc2626" />}
                <span style={{ fontSize: 11, color: health ? "#15803d" : "#dc2626", fontWeight: 600 }}>
                  {healthLoading ? "Checking" : health ? "Online" : "Offline"}
                </span>
              </div>

              {/* Notifications */}
              <motion.div whileHover={{ scale: 1.05 }} style={{ position: "relative", width: 38, height: 38, borderRadius: 11, background: "#f8fafc", border: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <Bell size={16} color="#6b7280" />
                <span style={{ position: "absolute", top: 7, right: 7, width: 7, height: 7, borderRadius: "50%", background: "#ef4444", border: "2px solid white" }} />
              </motion.div>

              {/* User avatar */}
              <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "5px 12px 5px 5px", background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 12, cursor: "pointer" }}>
                {user?.picture ? (
                  <img src={user.picture} alt="profile" style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #0891b2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "white" }}>
                    {user?.name?.[0] ?? "U"}
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 100 }}>{user?.name ?? "User"}</div>
                  <div style={{ fontSize: 10, color: "#9ca3af", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 100 }}>{user?.email ?? ""}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Page content */}
          <div style={{ flex: 1, overflowY: "auto", padding: 28 }}>
            <AnimatePresence mode="wait">
              {page === "overview" && (
                <OverviewPage key="overview" setPage={setPage} health={health} healthLoading={healthLoading} setShowPricing={setShowPricing} user={user} onNewScan={handleNewScan} />
              )}
              {page === "performance" && <PerfHistoryPage key="performance" />}
              {page === "scans" && (
                <ScanHistoryPage key="scans" onNewScan={handleNewScan} onRefreshCredits={fetchCredits} />
              )}
              {page === "billing" && (
                <BillingPage key="billing" credits={credits} creditsData={creditsData} creditsLoading={creditsLoading} onRefreshCredits={fetchCredits} onUpgrade={() => setShowPricing(true)} />
              )}
              {page === "reports" && <ReportsPage key="reports" onNewScan={handleNewScan} />}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}