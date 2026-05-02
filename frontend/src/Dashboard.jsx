import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import {
  Activity, Shield, Code2, Terminal, Database, Globe, Bell,
  Settings, BarChart2, GitBranch, Cpu, Box, Zap, Play,
  ChevronRight, X, Command, AlertTriangle, FileText,
  TrendingUp, TrendingDown, CheckCircle, Clock, Users,
  ArrowRight, LayoutDashboard, RefreshCw, Upload, Link,
  Download, Eye, Loader, Wifi, WifiOff, Plus, ChevronDown,
  FolderOpen, ExternalLink, Search, Filter, MoreHorizontal,
  Calendar, ChevronLeft, Bug, Layers, Zap as ZapIcon, ArrowLeft, Home,
  CreditCard, Star, Sparkles, Receipt, Crown, Package, Sliders,
  Lock, PieChart, ScanLine, Radar, FlaskConical, Shuffle, Target,
  BarChart, Lightbulb, TrendingUp as Trend, LogOut
} from "lucide-react";
import PricingModal from "./PricingModal";
import TeamDashboard from "./TeamDashboard";
import NotificationsPage from "./NotificationsPage";
import DropdownComponent from "./components/ui/dropdown-01";
import {
  PLAN_DISPLAY_NAMES,
  TOOL_DISPLAY_NAMES,
  getPlanDisplayName,
  getRequiredPlanName,
  getToolAccessContext,
  getToolAccessMessage,
  getUpgradeMessage,
  hasToolAccess,
} from "./planAccess";

//  BugAudit Logo 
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
      <line x1="100" y1="40" x2="100" y2="62" stroke="#0D2040" strokeWidth="2.8" strokeLinecap="round"/>
      <line x1="141" y1="62" x2="124" y2="76" stroke="#0D2040" strokeWidth="2.8" strokeLinecap="round"/>
      <line x1="141" y1="138" x2="124" y2="124" stroke="#0D2040" strokeWidth="2.8" strokeLinecap="round"/>
      <line x1="100" y1="160" x2="100" y2="138" stroke="#0D2040" strokeWidth="2.8" strokeLinecap="round"/>
      <line x1="59" y1="138" x2="76" y2="124" stroke="#0D2040" strokeWidth="2.8" strokeLinecap="round"/>
      <line x1="59" y1="62" x2="76" y2="76" stroke="#0D2040" strokeWidth="2.8" strokeLinecap="round"/>
      <line x1="100" y1="40" x2="141" y2="62" stroke="#0D2040" strokeWidth="2" strokeLinecap="round"/>
      <line x1="141" y1="62" x2="141" y2="138" stroke="#0D2040" strokeWidth="2" strokeLinecap="round"/>
      <line x1="141" y1="138" x2="100" y2="160" stroke="#0D2040" strokeWidth="2" strokeLinecap="round"/>
      <line x1="100" y1="160" x2="59" y2="138" stroke="#0D2040" strokeWidth="2" strokeLinecap="round"/>
      <line x1="59" y1="138" x2="59" y2="62" stroke="#0D2040" strokeWidth="2" strokeLinecap="round"/>
      <line x1="59" y1="62" x2="100" y2="40" stroke="#0D2040" strokeWidth="2" strokeLinecap="round"/>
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
          <stop offset="0%" stopColor="#5DDFFF"/>
          <stop offset="100%" stopColor="#1E8FFF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

//  API 
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseApiResponse(response) {
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    let message =
      typeof data === "string"
        ? data
        : data?.detail?.message ?? data?.detail ?? data?.error ?? response.statusText ?? "Request failed";

    if (response.status === 403 && /not enough (code scan )?credits/i.test(message)) {
      message = "Insufficient credits";
    } else if (response.status === 500 && /scan failed/i.test(message)) {
      message = "Scan could not be completed";
    }

    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

function getScanErrorMessage(error) {
  if (!error) return "Something went wrong";
  let message = error.message ?? "";
  if (typeof message === "string" && message.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(message);
      message = parsed?.detail ?? parsed?.error ?? message;
    } catch {
      // Keep the original message when it is not valid JSON.
    }
  }
  if (error.status === 403 && /not enough .*credits/i.test(message)) return "Insufficient credits";
  if (error.status === 403) return "Insufficient credits";
  if (error.status === 503 && message) return message;
  if (/not enough .*credits/i.test(message)) return "Insufficient credits";
  if (/report not found/i.test(message)) return "The report is still being attached to this run. Refresh in a moment and BugAudit will reopen it automatically.";
  if (/invalid zip|empty zip|archive/i.test(message)) return message;
  if (/size limit|exceeds/i.test(message)) return "The upload was received, but the archive needs another pass. Try again and BugAudit will continue processing it in the background.";
  if (/snyk|osv|jmeter|install|not available in path|cannot start|auth/i.test(message)) return message;
  if (/scan failed/i.test(message)) return "Scan could not be completed";
  if (error.status >= 500 && !message) return "Something went wrong";

  return message || "Something went wrong";
}

const api = {
   reportUrl: (userId, runId) => `${BASE_URL}/reports/${userId}/${runId}`,
  get: (path) =>
    fetch(`${BASE_URL}${path}`, { headers: getAuthHeaders() }).then(parseApiResponse),
  getText: async (path) => {
    const response = await fetch(`${BASE_URL}${path}`, { headers: getAuthHeaders() });
    const text = await response.text();

    if (!response.ok) {
      const error = new Error(text || response.statusText || "Request failed");
      error.status = response.status;
      throw error;
    }

    return text;
  },
  post: (path, body) =>
    fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(body),
    }).then(parseApiResponse),
  put: (path, body) =>
    fetch(`${BASE_URL}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(body),
    }).then(parseApiResponse),
  postForm: (path, formData) =>
    fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: formData,
    }).then(parseApiResponse),
  uploadScanZip: (file, onProgress, extraFields = {}) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append("file", file);
      Object.entries(extraFields).forEach(([key, value]) => {
        if (value != null) formData.append(key, value);
      });

      xhr.open("POST", `${BASE_URL}/scan/zip`);

      Object.entries(getAuthHeaders()).forEach(([key, value]) => {
        xhr.setRequestHeader(key, value);
      });

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onerror = () => reject(new Error("Network request failed"));
      xhr.onload = async () => {
        try {
          const mockResponse = {
            ok: xhr.status >= 200 && xhr.status < 300,
            status: xhr.status,
            statusText: xhr.statusText,
            text: async () => xhr.responseText,
          };
          resolve(await parseApiResponse(mockResponse));
        } catch (error) {
          reject(error);
        }
      };

      xhr.send(formData);
    }),
  uploadDevsecopsZip: (path, file, onProgress, extraFields = {}) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append("file", file);
      Object.entries(extraFields).forEach(([key, value]) => {
        if (value != null) formData.append(key, value);
      });

      xhr.open("POST", `${BASE_URL}${path}`);

      Object.entries(getAuthHeaders()).forEach(([key, value]) => {
        xhr.setRequestHeader(key, value);
      });

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onerror = () => reject(new Error("Network request failed"));
      xhr.onload = async () => {
        try {
          const mockResponse = {
            ok: xhr.status >= 200 && xhr.status < 300,
            status: xhr.status,
            statusText: xhr.statusText,
            text: async () => xhr.responseText,
          };
          resolve(await parseApiResponse(mockResponse));
        } catch (error) {
          reject(error);
        }
      };

      xhr.send(formData);
    }),
  uploadDevsecopsFolder: (path, files, onProgress, extraFields = {}) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      const list = Array.from(files || []);
      list.forEach((file) => {
        formData.append("files", file);
        formData.append("paths", file.webkitRelativePath || file.name);
      });
      Object.entries(extraFields).forEach(([key, value]) => {
        if (value != null) formData.append(key, value);
      });

      xhr.open("POST", `${BASE_URL}${path}`);

      Object.entries(getAuthHeaders()).forEach(([key, value]) => {
        xhr.setRequestHeader(key, value);
      });

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onerror = () => reject(new Error("Network request failed"));
      xhr.onload = async () => {
        try {
          const mockResponse = {
            ok: xhr.status >= 200 && xhr.status < 300,
            status: xhr.status,
            statusText: xhr.statusText,
            text: async () => xhr.responseText,
          };
          resolve(await parseApiResponse(mockResponse));
        } catch (error) {
          reject(error);
        }
      };

      xhr.send(formData);
    }),
  downloadFile: async (path, filename) => {
    const response = await fetch(`${BASE_URL}${path}`, { headers: getAuthHeaders() });
    if (!response.ok) {
      throw new Error((await response.text()) || "Download failed");
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },
  downloadUrl: (path) => `${BASE_URL}${path}`,
};

function getScanSummary(result = {}) {
  return result?.summary ?? result?.issues?.summary ?? {};
}

function toRenderableText(value, fallback = "-") {
  if (value == null) return fallback;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    const normalized = value
      .map((item) => toRenderableText(item, ""))
      .filter(Boolean)
      .join(", ")
      .trim();
    return normalized || fallback;
  }
  if (typeof value === "object") {
    const preferredKeys = ["name", "title", "label", "display_name", "project", "project_key", "value", "id"];
    for (const key of preferredKeys) {
      const normalized = toRenderableText(value?.[key], "");
      if (normalized) return normalized;
    }
  }
  return fallback;
}

function getScanIssues(result = {}) {
  if (Array.isArray(result?.issues)) return result.issues;
  if (Array.isArray(result?.issues?.issues)) return result.issues.issues;
  return [];
}

function renderCompactDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 112 }}>
      <span style={{ fontSize: 12, color: "#374151", fontWeight: 600 }}>
        {date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
      </span>
      <span style={{ fontSize: 11, color: "#9ca3af", fontFamily: "monospace" }}>
        {date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
      </span>
    </div>
  );
}

function deriveRepoName(repoUrl = "") {
  const cleaned = String(repoUrl || "").trim().replace(/\/+$/, "");
  const tail = cleaned.split("/").filter(Boolean).pop() ?? "";
  return tail.replace(/\.git$/i, "") || "Repository";
}

function getScanDisplayName(scan = {}) {
  return (
    toRenderableText(scan?.file_name, "") ||
    toRenderableText(scan?.original_file_name, "") ||
    toRenderableText(scan?.display_name, "") ||
    toRenderableText(scan?.source_label, "") ||
    (scan?.type === "github" ? toRenderableText(deriveRepoName(scan?.repo_url), "") : "") ||
    toRenderableText(scan?.result?.project, "") ||
    toRenderableText(scan?.result?.project_key, "") ||
    toRenderableText(scan?.run_id, "") ||
    "Unknown source"
  );
}

const SCAN_ENGINE_META = {
  codescan: {
    id: "codescan",
    label: "Code Scan",
    shortLabel: "SonarQube",
    description: "SonarQube, Semgrep, Bandit, and Pylint analysis for application code.",
    icon: Shield,
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    gradient: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    creditBucket: "codescan",
    creditLabel: "Code Scan Credits",
    reportLabel: "Code Quality Report",
  },
  security: {
    id: "security",
    label: "Security Audit",
    shortLabel: "Snyk + OSV.dev",
    description: "Snyk CLI and OSV.dev dependency audits for uploaded packages and connected repositories.",
    icon: ScanLine,
    color: "#16a34a",
    bg: "#f0fdf4",
    border: "#bbf7d0",
    gradient: "linear-gradient(135deg, #16a34a, #0f766e)",
    creditBucket: "security",
    creditLabel: "Security Credits",
    reportLabel: "Security Audit Report",
  },
};

const DEVSECOPS_TOOL_META = {
  codepulse: {
    id: "codepulse",
    label: "Beta CodePulse",
    shortLabel: "Project health analyzer",
    description: "Project health scoring, file risk surfacing, complexity trends, and duplication analysis.",
    icon: Radar,
    color: "#0f766e",
    bg: "#ecfeff",
    border: "#a5f3fc",
    gradient: "linear-gradient(135deg, #0f766e, #0891b2)",
    creditBucket: "codepulse",
    creditLabel: "CodePulse Credits",
    logo: "/codepulse-logo.svg",
  },
  supplylens: {
    id: "supplylens",
    label: "Beta SupplyLens",
    shortLabel: "CycloneDX SBOM",
    description: "Manifest detection, dependency inventory, license breakdowns, PURLs, and CycloneDX exports.",
    icon: Package,
    color: "#c2410c",
    bg: "#fff7ed",
    border: "#fdba74",
    gradient: "linear-gradient(135deg, #ea580c, #f97316)",
    creditBucket: "supplylens",
    creditLabel: "SupplyLens Credits",
    logo: "/supplylens-logo.svg",
  },
};

function getScanEngine(scan = {}) {
  const raw =
    scan?.engine ??
    scan?.result?.engine ??
    scan?.credit_bucket ??
    scan?.result?.credit_bucket ??
    "codescan";
  return raw === "security" ? "security" : "codescan";
}

function getScanEngineMeta(scan = {}) {
  return SCAN_ENGINE_META[getScanEngine(scan)] ?? SCAN_ENGINE_META.codescan;
}

function getScanSourceContext(scan = {}) {
  if ((scan?.type ?? "").toLowerCase() === "github") {
    return toRenderableText(scan?.repo_url, "Connected repository");
  }

  if (scan?.file_size_mb != null) {
    return `${scan.file_size_mb} MB package`;
  }

  return (
    toRenderableText(scan?.source_context, "") ||
    toRenderableText(scan?.result?.source_context, "") ||
    "Uploaded archive"
  );
}

function formatRunStamp(value) {
  if (!value) return "Recent activity";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recent activity";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).replace(",", " •");
}

function getScanRunLabel(scan = {}) {
  const source = getScanDisplayName(scan);
  const typeLabel = (scan?.type ?? "").toLowerCase() === "github" ? "GitHub" : "ZIP";
  return `${source} • ${typeLabel} • ${formatRunStamp(scan?.started_at ?? scan?.finished_at)}`;
}

function getPerformanceRunLabel(run = {}) {
  const headline =
    toRenderableText(run?.display_name, "") ||
    getPerformanceRunHeadline(run);
  const profile = toRenderableText(run?.test_profile ?? run?.profile, "custom").toUpperCase();
  return `${headline} • ${profile} • ${formatRunStamp(run?.started_at ?? run?.finished_at)}`;
}

function getUserDisplay(user, fallback = "User") {
  return toRenderableText(user?.name, fallback);
}

function getUserEmail(user, fallback = "") {
  return toRenderableText(user?.email, fallback);
}

function getUserAvatar(user) {
  return toRenderableText(user?.picture, "") || toRenderableText(user?.avatar, "");
}

function getCreditAllocation(data, totalCredits = 0) {
  const normalizedTotal = Math.max(Number(totalCredits ?? 0), 0);
  const raw = data?.credit_allocations;

  const allocation = {
    performance: Math.max(Number(raw?.performance ?? 0), 0),
    codescan: Math.max(Number(raw?.codescan ?? normalizedTotal), 0),
    codepulse: Math.max(Number(raw?.codepulse ?? 0), 0),
    supplylens: Math.max(Number(raw?.supplylens ?? 0), 0),
    security: Math.max(Number(raw?.security ?? 0), 0),
    helios: Math.max(Number(raw?.helios ?? 0), 0),
  };

  const allocated = allocation.performance + allocation.codescan + allocation.codepulse + allocation.supplylens + allocation.security + allocation.helios;
  const drift = normalizedTotal - allocated;
  allocation.codescan = Math.max(allocation.codescan + drift, 0);

  return allocation;
}

function getToolWalletBalance(creditsData, bucket, fallbackTotal = 0) {
  return getCreditAllocation(creditsData, fallbackTotal)[bucket] ?? 0;
}

function getTeamAllocationSummaries(creditsData) {
  if (Array.isArray(creditsData?.team_allocation_summary)) {
    return creditsData.team_allocation_summary;
  }
  if (Array.isArray(creditsData?.team_wallets)) {
    return creditsData.team_wallets;
  }
  return [];
}

function getCodePulseHealthScore(run = {}) {
  const score = Number(run?.summary?.overall_health_score ?? run?.result?.summary?.overall_health_score);
  return Number.isFinite(score) ? Math.round(score) : null;
}

function getSupplyLensComponentCount(run = {}) {
  const count = Number(run?.result?.total_components ?? run?.total_components);
  return Number.isFinite(count) ? count : 0;
}

function getSupplyLensPinningRatio(run = {}) {
  const ratio = Number(run?.result?.version_pinned_ratio ?? run?.stats?.version_pinned_ratio ?? 0);
  return Number.isFinite(ratio) ? Math.round(ratio) : 0;
}

function getDevsecopsSourceType(run = {}) {
  const raw = String(run?.source_type || (run?.repo_url ? "github" : "") || "").toLowerCase();
  if (raw === "github") return "github";
  if (raw === "zip" || raw === "upload" || raw === "archive") return "zip";
  return "path";
}

function getDevsecopsSourceLabel(run = {}) {
  if (getDevsecopsSourceType(run) === "github") {
    return toRenderableText(run?.repo_url, run?.source_label || deriveRepoName(run?.repo_url));
  }
  return (
    toRenderableText(run?.source_label, "") ||
    toRenderableText(run?.original_file_name, "") ||
    toRenderableText(run?.project_path, "") ||
    toRenderableText(run?.display_name, "Project")
  );
}

function getDevsecopsSourceKindLabel(run = {}) {
  const type = getDevsecopsSourceType(run);
  if (type === "github") return "GitHub";
  if (type === "zip") return "ZIP Upload";
  return "Local Folder";
}

function formatPercent(value, fallback = "-") {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? `${Math.round(numeric)}%` : fallback;
}

function getDevsecopsRunSearchText(run = {}) {
  return [
    run?.run_id,
    run?.display_name,
    run?.project_path,
    run?.repo_url,
    run?.source_label,
    run?.source_type,
    run?.tool,
    run?.status,
    run?.credit_source,
    run?.summary?.overall_risk_level,
    ...(Array.isArray(run?.result?.ecosystems_detected) ? run.result.ecosystems_detected : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function getPerformanceBucket(data, totalCredits = 0) {
  return getCreditAllocation(data, totalCredits).performance ?? 0;
}

function estimatePerformanceCredits(form = {}) {
  const profileBase = {
    smoke: 6,
    load: 18,
    stress: 52,
    soak: 68,
    spike: 74,
  };
  const endpoints = Array.isArray(form.endpoints) && form.endpoints.length ? form.endpoints.length : 1;
  const base = profileBase[form.test_profile] ?? 12;
  const threads = Math.max(Number(form.threads ?? 0), 1);
  const duration = Math.max(Number(form.duration ?? 0), 1);
  const thinkTime = Math.max(Number(form.think_time_ms ?? 0), 0);
  const loadUnits = Math.ceil((threads * duration) / 900);
  const endpointUnits = Math.max(endpoints - 1, 0) * 4;
  const thinkUnits = thinkTime ? Math.ceil(thinkTime / 1000) : 0;
  const authUnits = form.auth ? 4 : 0;
  const assertionUnits = form.assertions ? 3 : 0;
  const payloadUnits = form.body ? 2 : 0;
  const spikeUnits = form.test_profile === "spike" && form.spike_config ? 8 : 0;
  return Math.min(Math.max(base + loadUnits + endpointUnits + thinkUnits + authUnits + assertionUnits + payloadUnits + spikeUnits, 5), 320);
}

function parseJsonField(value, fieldName) {
  if (!value || !String(value).trim()) return undefined;
  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`${fieldName} must be valid JSON`);
  }
}

function parseEndpointLines(value) {
  const lines = String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) return undefined;

  return lines.map((line, index) => {
    const [method = "GET", url = "", expectedStatus = "200"] = line.split(/\s+/);
    if (!url) throw new Error(`Endpoint line ${index + 1} must be in the format: METHOD URL STATUS`);
    return {
      method: method.toUpperCase(),
      url,
      expected_status: Number(expectedStatus || 200),
    };
  });
}

function getPerformanceHealth(metrics = {}) {
  const errorRate = Number(metrics?.error_rate ?? 0);
  const avg = Number(metrics?.avg_response_time_ms ?? 0);
  const score = Math.max(0, Math.min(100, Math.round(100 - errorRate * 10 - Math.max(avg - 200, 0) / 20)));
  const tone = score >= 75 ? { label: "Healthy", color: "#16a34a", bg: "#f0fdf4" } : score >= 50 ? { label: "Watch", color: "#d97706", bg: "#fffbeb" } : { label: "At Risk", color: "#dc2626", bg: "#fef2f2" };
  return { score, ...tone };
}

function getPerformanceReportMeta(run = {}) {
  const report = run?.report ?? {};
  const htmlReportUrl =
    report?.html_report_url ??
    run?.html_report_url ??
    (run?.run_id && (run?.artifacts?.html_report || report?.available) ? `/performance/report/html/${run.run_id}` : null);

  return {
    available: Boolean(report?.available ?? run?.artifacts?.html_report ?? htmlReportUrl),
    htmlReportUrl,
    rawJmeterUrl: report?.raw_jmeter_url ?? (run?.run_id && run?.artifacts?.raw_jmeter_index ? `/performance/report/raw/${run.run_id}` : null),
  };
}

function getPerformanceRunHeadline(run = {}) {
  const target = run?.config?.target_url ?? run?.target_url ?? "";
  if (!target) return "Performance test run";
  try {
    const parsed = new URL(target);
    const trimmedPath = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "";
    return `${parsed.hostname}${trimmedPath}`;
  } catch {
    return target;
  }
}

function getPerformanceSummaryLine(run = {}) {
  const metrics = run?.metrics ?? {};
  const parts = [];
  if (metrics?.throughput_req_per_sec != null) parts.push(`${metrics.throughput_req_per_sec} req/s`);
  if (metrics?.avg_response_time_ms != null) parts.push(`${metrics.avg_response_time_ms} ms avg`);
  if (metrics?.error_rate != null) parts.push(`${metrics.error_rate}% errors`);
  return parts.join(" | ") || "Metrics will appear once the run completes.";
}

function getPerformanceQualityGates(metrics = {}) {
  if (Array.isArray(metrics?.quality_gates) && metrics.quality_gates.length) return metrics.quality_gates;
  return [
    { id: "error-rate", label: "Error rate", value: `${metrics?.error_rate ?? 0}%`, target: "<= 1%", passed: Number(metrics?.error_rate ?? 0) <= 1 },
    { id: "p95-latency", label: "P95 latency", value: `${metrics?.p95_latency_ms ?? 0} ms`, target: "<= 800 ms", passed: Number(metrics?.p95_latency_ms ?? 0) <= 800 },
    { id: "throughput", label: "Throughput", value: `${metrics?.throughput_req_per_sec ?? 0} req/s`, target: ">= 5 req/s", passed: Number(metrics?.throughput_req_per_sec ?? 0) >= 5 },
    { id: "apdex", label: "Apdex", value: `${metrics?.apdex_t_500ms ?? 0}`, target: ">= 0.85", passed: Number(metrics?.apdex_t_500ms ?? 0) >= 0.85 },
  ];
}

function getPerformanceRecommendations(metrics = {}) {
  if (Array.isArray(metrics?.recommendations) && metrics.recommendations.length) return metrics.recommendations;
  const recommendations = [];
  if (Number(metrics?.error_rate ?? 0) > 1) recommendations.push("Investigate failed requests before increasing load.");
  if (Number(metrics?.p95_latency_ms ?? 0) > 800) recommendations.push("P95 latency is elevated. Profile the slowest endpoint first.");
  if (Number(metrics?.apdex_t_500ms ?? 0) < 0.85) recommendations.push("User experience score is below target. Tune caching and payload size.");
  if (!recommendations.length) recommendations.push("Run is healthy. Use this as the baseline for future comparisons.");
  return recommendations;
}

function getPerformanceSearchText(run = {}) {
  return [
    run?.run_id,
    run?.test_profile,
    run?.status,
    run?.target_url,
    run?.config?.target_url,
    ...(Array.isArray(run?.metrics?.label_summary) ? run.metrics.label_summary.map((item) => item?.label) : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function getScanSearchText(scan = {}) {
  const engineMeta = getScanEngineMeta(scan);
  return [
    scan?.run_id,
    scan?.type,
    getScanEngine(scan),
    engineMeta.label,
    engineMeta.shortLabel,
    scan?.status,
    scan?.repo_url,
    scan?.file_name,
    scan?.display_name,
    scan?.source_label,
    scan?.result?.project,
    scan?.result?.project_key,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function getHeliosReportMeta(run = {}) {
  const runId = run?.run_id || run?._id;
  return {
    available: Boolean(runId),
    htmlReportUrl: runId ? `/helios/report/html/${runId}` : null,
  };
}

function getUnifiedReportTimestamp(item = {}) {
  return item?.finished_at ?? item?.started_at ?? item?.created_at ?? "";
}

function getUnifiedReportFamily(item = {}) {
  const kind = String(item?.kind || "").toLowerCase();
  if (kind === "helios") return "helios";
  const sourceType = String(item?.source_type || "").toLowerCase();
  if (sourceType === "performance") return "performance";
  const engine = String(item?.engine || "").toLowerCase();
  if (engine === "security") return "security";
  return "codescan";
}

function getUnifiedReportMeta(item = {}) {
  const family = getUnifiedReportFamily(item);
  if (family === "helios") {
    return {
      label: "Helios AI",
      shortLabel: "AI Intelligence",
      color: "#0891b2",
      bg: "#ecfeff",
      border: "#a5f3fc",
      icon: Sparkles,
    };
  }
  if (family === "performance") {
    return {
      label: "Performance",
      shortLabel: "JMeter",
      color: "#2563eb",
      bg: "#eff6ff",
      border: "#bfdbfe",
      icon: Activity,
    };
  }
  if (family === "security") return SCAN_ENGINE_META.security;
  return SCAN_ENGINE_META.codescan;
}

function getUnifiedReportTitle(item = {}) {
  if (item?.kind === "helios") {
    return item?.project_name || item?.audit_id || item?.display_name || "Helios analysis";
  }
  if (getUnifiedReportFamily(item) === "performance") {
    return getPerformanceRunHeadline(item) || item?.display_name || item?.project_name || item?.audit_id || item?.run_id || "Performance report";
  }
  return item?.display_name || item?.project_name || item?.audit_id || item?.run_id || "Generated report";
}

function getUnifiedReportSubtitle(item = {}) {
  if (item?.kind === "helios") {
    return item?.source_run_id ? `Source report ${item.source_run_id}` : "Generated AI insight report";
  }
  return item?.subtitle || item?.source_label || item?.run_id || "";
}

function getUnifiedReportSearchText(item = {}) {
  const meta = getUnifiedReportMeta(item);
  return [
    item?.run_id,
    item?.kind,
    item?.source_type,
    item?.engine,
    item?.display_name,
    item?.project_name,
    item?.audit_id,
    item?.subtitle,
    item?.source_run_id,
    meta.label,
    meta.shortLabel,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function normalizeHeliosResult(run = {}) {
  if (!run) return null;
  const report = run.report || {};
  return {
    ...report,
    ...run,
    summary: report.summary ?? run.summary ?? "",
    risk_score: report.risk_score ?? run.risk_score ?? null,
    issues: Array.isArray(report.issues) ? report.issues : Array.isArray(run.issues) ? run.issues : [],
    priority_actions: Array.isArray(report.priority_actions) ? report.priority_actions : Array.isArray(run.priority_actions) ? run.priority_actions : [],
    run_id: run.run_id ?? report.run_id,
  };
}

function getHeliosStatusMeta(run = {}) {
  const status = String(run?.status || "").toLowerCase();
  if (status === "running") {
    return { label: "Review in progress", color: "#a16207", bg: "#fef3c7", border: "#fde68a" };
  }
  if (status === "degraded") {
    return { label: "Fallback report", color: "#b45309", bg: "#ffedd5", border: "#fdba74" };
  }
  if (status === "failed") {
    return { label: "Review failed", color: "#b91c1c", bg: "#fef2f2", border: "#fecaca" };
  }
  return { label: "Report ready", color: "#0f766e", bg: "#ecfdf5", border: "#a7f3d0" };
}

function getHeliosActivitySteps(run = {}) {
  const steps = Array.isArray(run?.activity?.steps) ? run.activity.steps : [];
  return steps.length
    ? steps
    : [
        "Preparing Helios context",
        "Loading source report signals",
        "Running primary Ollama analysis",
        "Falling back locally if needed",
        "Rendering Helios report",
      ];
}

function getUnifiedReportUrl(item = {}) {
  if (item?.kind === "helios") return getHeliosReportMeta(item).htmlReportUrl;
  return item?.report_url ?? null;
}

const dashboardStatGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 16,
};

const dashboardSplitGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
  gap: 16,
};

const dashboardRailGridStyle = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.25fr) minmax(280px, 0.75fr)",
  gap: 20,
};

const dashboardContentShellStyle = {
  width: "100%",
  display: "flex",
  flexDirection: "column",
};

function getSecurityScore(result = {}) {
  const summary = getScanSummary(result);

  if (Number.isFinite(result?.score)) return result.score;
  if (Number.isFinite(summary?.score)) return summary.score;

  const hasSummaryMetrics =
    summary?.critical_issues != null ||
    summary?.major_issues != null ||
    summary?.high_issues != null ||
    summary?.medium_issues != null ||
    summary?.vulnerabilities != null;

  if (!hasSummaryMetrics) return null;

  const critical = Number(summary?.critical_issues ?? 0);
  const major = Number(summary?.major_issues ?? summary?.high_issues ?? 0);
  const medium = Number(summary?.medium_issues ?? 0);
  const vulnerabilities = Number(summary?.vulnerabilities ?? 0);
  const deductions = critical * 12 + major * 6 + medium * 3 + vulnerabilities * 2;

  return Math.max(0, Math.min(100, 100 - deductions));
}

function getScanReportMeta(result = {}) {
  const report = result?.report;

  if (typeof report === "string") {
    return {
      available: report.length > 100,
      inlineHtml: report,
      url: null,
    };
  }

  const url =
    report?.protected_report_url ??
    report?.html_report_url ??
    result?.protected_report_url ??
    result?.html_report_url ??
    null;

  return {
    available: Boolean(report?.available ?? url),
    inlineHtml: report?.inline_html ?? "",
    url,
  };
}

function buildIssueAssignmentKey(issue = {}, fallbackIndex = 0) {
  return [
    String(issue?.rule ?? ""),
    String(issue?.component ?? issue?.path ?? ""),
    String(issue?.line ?? ""),
    String(issue?.message ?? issue?.description ?? ""),
    String(issue?.key ?? ""),
    String(fallbackIndex),
  ].filter(Boolean).join("|") || `issue-${fallbackIndex}`;
}

async function getScanReportHtml(result = {}) {
  const meta = getScanReportMeta(result);
  if (meta.inlineHtml) return meta.inlineHtml;
  if (!meta.url) throw new Error("Report not available");
  return api.getText(meta.url);
}

async function getUnifiedReportHtml(item = {}) {
  const family = getUnifiedReportFamily(item);
  if (family === "helios") {
    const heliosPath = item?.html_report_url || (item?.run_id ? `/helios/report/html/${item.run_id}` : "");
    if (!heliosPath) throw new Error("Helios report not available");
    return api.getText(heliosPath);
  }
  if (family === "performance") {
    const performancePath = item?.html_report_url || (item?.run_id ? `/performance/report/html/${item.run_id}` : "");
    if (!performancePath) throw new Error("Performance report not available");
    return api.getText(performancePath);
  }
  const sourcePath = getUnifiedReportUrl(item);
  if (!sourcePath) throw new Error("Report not available");
  return api.getText(sourcePath);
}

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

function estimateScanCredits(sourceType, engine, file = null) {
  const normalizedEngine = engine === "security" ? "security" : "codescan";
  const base = normalizedEngine === "security" ? 70 : 50;
  if (sourceType === "github") return base + (normalizedEngine === "security" ? 180 : 150);
  const sizeMb = file ? file.size / (1024 * 1024) : 0;
  const perMb = normalizedEngine === "security" ? 24 : 20;
  return base + Math.max(0, Math.round(sizeMb * perMb));
}

//  Plan config 
const PLAN_META = {
  starter:    { name: PLAN_DISPLAY_NAMES.starter,    color: "#6b7280", bg: "#f9fafb", credits: 500,    icon: Package },
  pro:        { name: PLAN_DISPLAY_NAMES.pro,        color: "#2563eb", bg: "#eff6ff", credits: 2000,   icon: Zap },
  team:       { name: "Team",       color: "#0891b2", bg: "#ecfeff", credits: 10000,  icon: Users },
  enterprise: { name: "Enterprise", color: "#7c3aed", bg: "#f5f3ff", credits: 999999, icon: Crown },
};

const DASHBOARD_PAGE_META = {
  overview: { label: "Dashboard", icon: LayoutDashboard, keywords: "overview dashboard home summary" },
  teams: { label: "Team Dashboard", icon: Users, keywords: "team members approvals assignments admin credits invite code" },
  performance: { label: "Performance", icon: Activity, keywords: "performance load jmeter testing runs" },
  scans: { label: "Code Scans", icon: Shield, keywords: "scans code security github zip sonar" },
  security: { label: "Security", icon: ScanLine, keywords: "security audit snyk osv dependency vulnerabilities reports" },
  codepulse: { label: "Beta CodePulse", icon: Radar, keywords: "beta codepulse project health complexity duplication risk code quality" },
  supplylens: { label: "Beta SupplyLens", icon: Package, keywords: "beta supplylens sbom cyclonedx dependencies license purl manifests" },
  helios: { label: "Helios AI", icon: Sparkles, keywords: "helios ai intelligence remediation credits fix suggestions" },
  billing: { label: "Billing & Credits", icon: CreditCard, keywords: "billing credits plan payments pricing" },
  reports: { label: "Reports", icon: FileText, keywords: "reports html findings exports report" },
  notifications: { label: "Notifications", icon: Bell, keywords: "notifications alerts approvals assignments activity feed" },
};

const PAGE_TOOL_REQUIREMENTS = {
  performance: "performance",
  scans: "codescan",
  security: "security",
  codepulse: "codepulse",
  supplylens: "supplylens",
  helios: "helios",
};

function isDashboardPage(value) {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(DASHBOARD_PAGE_META, value);
}

function getPageAccessTool(page) {
  return PAGE_TOOL_REQUIREMENTS[page] ?? null;
}

const CREDIT_PACK_META = {
  micro:    { name: "Micro",    credits: 500 },
  standard: { name: "Standard", credits: 2000 },
  growth:   { name: "Growth",   credits: 6000 },
  scale:    { name: "Scale",    credits: 15000 },
};

//  Credit types config 
const CREDIT_TYPES = [
  {
    id: "codepulse",
    label: "CodePulse Credits",
    description: "Project health and risk analysis",
    icon: Radar,
    color: "#0f766e",
    bg: "#ecfeff",
    border: "#a5f3fc",
    gradient: "linear-gradient(135deg, #0f766e, #0891b2)",
    available: true,
  },
  {
    id: "supplylens",
    label: "SupplyLens Credits",
    description: "CycloneDX SBOM generation",
    icon: Package,
    color: "#c2410c",
    bg: "#fff7ed",
    border: "#fdba74",
    gradient: "linear-gradient(135deg, #ea580c, #f97316)",
    available: true,
  },
  {
    id: "performance",
    label: "Performance Credits",
    description: "JMeter load & stress tests",
    icon: Activity,
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
    available: true,
  },
  {
    id: "codescan",
    label: "Code Scan Credits",
    description: "SonarQube vulnerability scans",
    icon: Shield,
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    gradient: "linear-gradient(135deg, #3b82f6, #2563eb)",
    available: true,
  },
  {
    id: "security",
    label: "Security Audit Credits",
    description: "Dependency vulnerability analysis",
    icon: ScanLine,
    color: "#16a34a",
    bg: "#f0fdf4",
    border: "#bbf7d0",
    gradient: "linear-gradient(135deg, #22c55e, #16a34a)",
    available: true,
  },
  {
    id: "helios",
    label: "Helios AI Credits",
    description: "AI remediation and team collaboration",
    icon: Sparkles,
    color: "#0891b2",
    bg: "#ecfeff",
    border: "#a5f3fc",
    gradient: "linear-gradient(135deg, #22d3ee, #2563eb)",
    available: true,
  },
  {
    id: "compliance",
    label: "Compliance Credits",
    description: "Policy & regulatory checks",
    icon: FlaskConical,
    color: "#0891b2",
    bg: "#ecfeff",
    border: "#a5f3fc",
    gradient: "linear-gradient(135deg, #06b6d4, #0891b2)",
    soon: true,
  },
];

const CREDIT_TYPE_META_BY_ID = Object.fromEntries(CREDIT_TYPES.map((type) => [type.id, type]));

// Preset allocation templates
const PRESETS = [
  {
    id: "balanced",
    name: "Balanced",
    description: "Equal distribution",
    alloc: { codepulse: 16, supplylens: 14, performance: 18, codescan: 24, security: 16, helios: 12 },
  },
  {
    id: "security_first",
    name: "Security First",
    description: "Heavy security focus",
    alloc: { codepulse: 12, supplylens: 26, performance: 8, codescan: 16, security: 26, helios: 12 },
  },
  {
    id: "performance_heavy",
    name: "Perf Heavy",
    description: "Load testing priority",
    alloc: { codepulse: 10, supplylens: 8, performance: 42, codescan: 18, security: 10, helios: 12 },
  },
  {
    id: "code_quality",
    name: "Code Quality",
    description: "Code scan focused",
    alloc: { codepulse: 26, supplylens: 12, performance: 10, codescan: 30, security: 10, helios: 12 },
  },
];

//  Payment success toast 
function PaymentSuccessToast({ payment, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 8000);
    return () => clearTimeout(t);
  }, [onClose]);

  const isCredits = payment?.item_type === "credits";
  const credits = isCredits ? CREDIT_PACK_META[payment?.item_id]?.credits : null;
  const planMeta = !isCredits ? PLAN_META[payment?.item_id] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 80, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 40, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      style={{
        position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)",
        zIndex: 9999, width: "min(440px, calc(100vw - 32px))",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        borderRadius: 20, overflow: "hidden",
        boxShadow: "0 24px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06)",
      }}
    >
      <div style={{ height: 3, background: "linear-gradient(90deg, #2563eb, #0891b2, #16a34a, #2563eb)", backgroundSize: "200% 100%", animation: "shimmer 2s linear infinite" }} />
      <div style={{ padding: "20px 22px 22px", display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div style={{ width: 52, height: 52, borderRadius: 16, flexShrink: 0, background: isCredits ? "rgba(22,163,74,0.15)" : "rgba(37,99,235,0.15)", border: `1px solid ${isCredits ? "rgba(22,163,74,0.3)" : "rgba(37,99,235,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 26 }}>{isCredits ? "+" : "*"}</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: "white", fontFamily: "'Sora', sans-serif", marginBottom: 4 }}>Payment Successful</div>
          {isCredits && credits ? (
            <>
              <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.55, marginBottom: 10 }}>Your account has been topped up with platform credits.</div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(22,163,74,0.12)", border: "1px solid rgba(22,163,74,0.25)", borderRadius: 10, padding: "8px 14px" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a", boxShadow: "0 0 6px #16a34a" }} />
                <span style={{ fontSize: 22, fontWeight: 800, color: "#4ade80", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>+{credits.toLocaleString()}</span>
                <span style={{ fontSize: 12, color: "#86efac", fontWeight: 600 }}>platform credits added</span>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.55, marginBottom: 10 }}>Your plan has been activated successfully.</div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(37,99,235,0.12)", border: "1px solid rgba(37,99,235,0.25)", borderRadius: 10, padding: "8px 14px" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: planMeta?.color ?? "#2563eb", boxShadow: `0 0 6px ${planMeta?.color ?? "#2563eb"}` }} />
                <span style={{ fontSize: 16, fontWeight: 800, color: "#93c5fd", fontFamily: "'Sora', sans-serif" }}>{planMeta?.name ?? "Plan"}</span>
                <span style={{ fontSize: 12, color: "#93c5fd", fontWeight: 600 }}>activated</span>
              </div>
            </>
          )}
        </div>
        <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", flexShrink: 0 }}>
          <X size={13} />
        </button>
      </div>
      <motion.div initial={{ scaleX: 1, transformOrigin: "left" }} animate={{ scaleX: 0 }} transition={{ duration: 8, ease: "linear" }} style={{ height: 2, background: "rgba(255,255,255,0.12)", margin: "0 22px 14px" }} />
      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </motion.div>
  );
}

//  Credits Widget (sidebar) 
function CreditsWidget({ credits, loading, activePlan, creditsData }) {
  const planMeta = activePlan ? PLAN_META[activePlan] : null;
  const max = planMeta?.credits ?? 2000;
  const pct = max === 999999 ? 100 : Math.min((credits / max) * 100, 100);
  const color = credits > (max * 0.25) ? "#16a34a" : credits > (max * 0.1) ? "#d97706" : "#dc2626";
  const displayCredits = Number.isFinite(credits) ? credits.toLocaleString() : "0";
  const allocation = getCreditAllocation(creditsData, credits);
  const allocationItems = [
    { id: "codepulse", label: "Pulse", color: "#0f766e" },
    { id: "supplylens", label: "SBOM", color: "#c2410c" },
    { id: "performance", label: "Perf", color: "#d97706" },
    { id: "codescan", label: "Code", color: "#2563eb" },
    { id: "security", label: "Security", color: "#16a34a" },
    { id: "helios", label: "Helios", color: "#0891b2" },
  ];

  return (
    <div style={{ margin: "0 14px 12px", background: "linear-gradient(135deg, #f0fdf4, #dcfce7)", border: "1px solid #bbf7d0", borderRadius: 14, padding: "12px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <div style={{ width: 26, height: 26, borderRadius: 8, background: "rgba(22,163,74,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ZapIcon size={13} color="#16a34a" />
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#15803d" }}>Platform Credits</span>
        </div>
        <span style={{ fontSize: 14, fontWeight: 800, color: loading ? "#9ca3af" : color, fontFamily: "'Sora', sans-serif" }}>
          {loading && !Number.isFinite(credits) ? "..." : displayCredits}
        </span>
      </div>
      <div style={{ height: 5, background: "rgba(22,163,74,0.15)", borderRadius: 4, overflow: "hidden" }}>
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease: "easeOut" }}
          style={{ height: "100%", background: color, borderRadius: 4 }} />
      </div>
      <div style={{ fontSize: 10, color: "#6b7280", marginTop: 5, fontWeight: 500 }}>
        {loading && !Number.isFinite(credits) ? "Loading..." : `${displayCredits} remaining`}
      </div>
      <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
        {allocationItems.map((item) => {
          const value = allocation[item.id] ?? 0;
          const itemPct = credits > 0 ? Math.min((value / credits) * 100, 100) : 0;
          return (
            <div key={item.id}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 10, color: "#475569", fontWeight: 700 }}>{item.label}</span>
                <span style={{ fontSize: 10, color: item.color, fontWeight: 800 }}>{loading ? "..." : value.toLocaleString()}</span>
              </div>
              <div style={{ height: 4, borderRadius: 999, background: "rgba(15,23,42,0.07)", overflow: "hidden" }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${itemPct}%` }} transition={{ duration: 0.8, ease: "easeOut" }} style={{ height: "100%", background: item.color }} />
              </div>
            </div>
          );
        })}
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

// 
//  ENHANCED Credit Allocation Modal 
// 
function CreditAllocationModal({ totalCredits, onClose, onSave, savedAllocation }) {
  const availableTypes = CREDIT_TYPES.filter(t => t.available);
  const bucketIds = availableTypes.map((type) => type.id);

  const initialSplit = useCallback(() => {
    if (savedAllocation) return { ...savedAllocation };
    const per = Math.floor(totalCredits / availableTypes.length);
    const result = {};
    availableTypes.forEach((t, i) => {
      result[t.id] = i === availableTypes.length - 1
        ? totalCredits - per * (availableTypes.length - 1)
        : per;
    });
    return result;
  }, [totalCredits, savedAllocation]);

  const [alloc, setAlloc] = useState(initialSplit);
  const [activeSlider, setActiveSlider] = useState(null);
  const [savedState, setSavedState] = useState(null);
  const [saveAnim, setSaveAnim] = useState(false); // confirmation burst
  const [appliedPreset, setAppliedPreset] = useState(null);
  const [hoveredType, setHoveredType] = useState(null);

  useEffect(() => {
    setAlloc(initialSplit());
    setAppliedPreset(null);
  }, [initialSplit]);

  const allocated = Object.values(alloc).reduce((s, v) => s + v, 0);
  const isValid = allocated === totalCredits;

  const rebalanceAllocation = useCallback((currentAlloc, changedId, nextValue) => {
    const clampedTarget = Math.max(0, Math.min(Number(nextValue) || 0, totalCredits));
    const nextAlloc = { ...currentAlloc };
    const otherIds = bucketIds.filter((id) => id !== changedId);
    const otherTotal = otherIds.reduce((sum, id) => sum + (nextAlloc[id] ?? 0), 0);
    const targetRemainder = Math.max(totalCredits - clampedTarget, 0);

    nextAlloc[changedId] = clampedTarget;

    if (!otherIds.length) return nextAlloc;

    if (otherTotal === 0) {
      const evenShare = Math.floor(targetRemainder / otherIds.length);
      let remainder = targetRemainder - (evenShare * otherIds.length);
      otherIds.forEach((id, index) => {
        nextAlloc[id] = evenShare + (index < remainder ? 1 : 0);
      });
      return nextAlloc;
    }

    let assigned = 0;
    otherIds.forEach((id) => {
      const proportional = Math.floor(((currentAlloc[id] ?? 0) / otherTotal) * targetRemainder);
      nextAlloc[id] = proportional;
      assigned += proportional;
    });

    let remainder = targetRemainder - assigned;
    const rankedIds = [...otherIds].sort((a, b) => (currentAlloc[b] ?? 0) - (currentAlloc[a] ?? 0));

    for (const id of rankedIds) {
      if (remainder <= 0) break;
      nextAlloc[id] += 1;
      remainder -= 1;
    }

    return nextAlloc;
  }, [bucketIds, totalCredits]);

  const update = (id, val) => {
    setAlloc((prev) => rebalanceAllocation(prev, id, val));
    setAppliedPreset(null);
  };

  const applyPreset = (preset) => {
    const result = {};
    availableTypes.forEach(t => {
      result[t.id] = Math.round((preset.alloc[t.id] / 100) * totalCredits);
    });
    // Fix rounding drift
    const sum = Object.values(result).reduce((s, v) => s + v, 0);
    const diff = totalCredits - sum;
    if (diff !== 0) result[availableTypes[availableTypes.length - 1].id] += diff;
    setAlloc(result);
    setAppliedPreset(preset.id);
  };

  const autoDistribute = () => {
    const per = Math.floor(totalCredits / availableTypes.length);
    const result = {};
    availableTypes.forEach((t, i) => {
      result[t.id] = i === availableTypes.length - 1
        ? totalCredits - per * (availableTypes.length - 1)
        : per;
    });
    setAlloc(result);
    setAppliedPreset("balanced");
  };

  const handleSave = () => {
    setSavedState(alloc);
    setSaveAnim(true);
    setTimeout(() => {
      onSave?.(alloc);
      onClose();
    }, 900);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && isValid) handleSave();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleSave, isValid]);

  const totalBar = availableTypes.map(t => ({
    ...t,
    pct: totalCredits > 0 ? ((alloc[t.id] ?? 0) / totalCredits) * 100 : 0,
    val: alloc[t.id] ?? 0,
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed", inset: 0, zIndex: 600,
        background: "rgba(2, 6, 23, 0.72)",
        backdropFilter: "blur(14px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 20 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        style={{
          background: "white",
          borderRadius: 28,
          width: "100%",
          maxWidth: 620,
          maxHeight: "92vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 48px 120px rgba(0,0,0,0.28), 0 0 0 1px rgba(0,0,0,0.06)",
        }}
      >
        {/*  Rainbow top bar  */}
        <div style={{
          height: 4,
          background: `linear-gradient(90deg, ${availableTypes.map(t => t.color).join(", ")})`,
          flexShrink: 0,
        }} />

        {/*  Header  */}
        <div style={{
          padding: "22px 28px 18px",
          borderBottom: "1px solid #f3f4f6",
          display: "flex", alignItems: "flex-start", gap: 16,
          flexShrink: 0,
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: 16, flexShrink: 0,
              background: "linear-gradient(135deg, #111827, #1e293b)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 16px rgba(17,24,39,0.2)",
          }}>
            <Sliders size={20} color="white" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", letterSpacing: "-0.02em" }}>
              Allocate Credits
            </div>
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 3, fontWeight: 500 }}>
              Allocate your <strong style={{ color: "#111827", fontWeight: 700 }}>{totalCredits.toLocaleString()}</strong> remaining credits across product buckets
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              fontSize: 10, fontWeight: 700, color: "#6b7280",
              background: "#f3f4f6", border: "1px solid #e5e7eb",
              borderRadius: 7, padding: "4px 9px", fontFamily: "monospace",
            }}>
              Ctrl+Enter to save
            </div>
            <button
              onClick={onClose}
              style={{
                width: 34, height: 34, borderRadius: 10,
                border: "1px solid #e5e7eb", background: "white",
                cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", color: "#9ca3af",
                transition: "all 0.15s",
              }}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/*  Scrollable body  */}
        <div style={{ overflowY: "auto", flex: 1 }}>

          {/*  Preset templates  */}
          <div style={{ padding: "18px 28px 0" }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
              Quick Templates
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 4 }}>
              {PRESETS.map(preset => (
                <motion.button
                  key={preset.id}
                  onClick={() => applyPreset(preset)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  style={{
                    border: appliedPreset === preset.id ? "2px solid #111827" : "1.5px solid #e5e7eb",
                    borderRadius: 14, padding: "10px 8px", cursor: "pointer",
                    textAlign: "center",
                    background: appliedPreset === preset.id ? "#111827" : "white",
                    transition: "all 0.18s",
                  }}
                >
                  <div style={{
                    fontSize: 11, fontWeight: 800,
                    color: appliedPreset === preset.id ? "white" : "#111827",
                    fontFamily: "'Sora', sans-serif", lineHeight: 1.2, marginBottom: 6,
                  }}>
                    {preset.name}
                  </div>
                  <div style={{ fontSize: 9.5, color: appliedPreset === preset.id ? "rgba(255,255,255,0.6)" : "#9ca3af", lineHeight: 1.3 }}>
                    {preset.description}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/*  Totals + stacked bar  */}
          <div style={{ padding: "18px 28px", background: "#fafafa", margin: "18px 28px", borderRadius: 18, border: "1px solid #f0f0f0" }}>
            {/* Numbers row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>Pool</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>
                  {totalCredits.toLocaleString()}
                  <span style={{ fontSize: 12, fontWeight: 500, color: "#9ca3af", marginLeft: 4 }}>credits</span>
                </div>
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  background: "#f0fdf4", border: "1.5px solid #bbf7d0",
                  borderRadius: 12, padding: "8px 14px", display: "flex", alignItems: "center", gap: 7,
                }}
              >
                <CheckCircle size={16} color="#16a34a" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#16a34a", fontFamily: "'Sora', sans-serif" }}>Fully Allocated</div>
                  <div style={{ fontSize: 10, color: "#15803d", fontWeight: 600 }}>Auto-balanced in real time</div>
                </div>
              </motion.div>
            </div>

            {/* Stacked visual bar */}
            <div style={{ position: "relative" }}>
              <div style={{
                height: 16, borderRadius: 10, overflow: "hidden",
                display: "flex", background: "#e5e7eb",
                boxShadow: "inset 0 1px 4px rgba(0,0,0,0.08)",
              }}>
                {totalBar.map((t, i) => (
                  <motion.div
                    key={t.id}
                    animate={{ width: `${t.pct}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    title={`${t.label}: ${t.val.toLocaleString()}`}
                    onMouseEnter={() => setHoveredType(t.id)}
                    onMouseLeave={() => setHoveredType(null)}
                    style={{
                      height: "100%",
                      background: t.gradient,
                      minWidth: t.val > 0 ? 6 : 0,
                      borderRight: i < totalBar.length - 1 && t.val > 0 ? "2px solid white" : "none",
                      cursor: "pointer",
                      transition: "opacity 0.15s",
                      opacity: hoveredType && hoveredType !== t.id ? 0.55 : 1,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: "flex", gap: 14, marginTop: 12, flexWrap: "wrap" }}>
              {totalBar.map(t => (
                <motion.div
                  key={t.id}
                  onMouseEnter={() => setHoveredType(t.id)}
                  onMouseLeave={() => setHoveredType(null)}
                  style={{
                    display: "flex", alignItems: "center", gap: 6, cursor: "default",
                    opacity: hoveredType && hoveredType !== t.id ? 0.4 : 1,
                    transition: "opacity 0.15s",
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: t.gradient, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: "#374151", fontWeight: 600 }}>
                    {t.label.split(" ")[0]}
                  </span>
                  <span style={{ fontSize: 11, color: "#9ca3af" }}>
                    {Math.round(t.pct)}%
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/*  Individual sliders  */}
          <div style={{ padding: "0 28px 8px" }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>
              Fine-tune Allocation
            </div>
            {availableTypes.map((t, i) => {
              const val = alloc[t.id] ?? 0;
              const pct = totalCredits > 0 ? (val / totalCredits) * 100 : 0;
              const isActive = activeSlider === t.id;
              const maxVal = totalCredits;

              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  style={{
                    marginBottom: 20,
                    padding: "18px 20px",
                    background: isActive ? t.bg : "#fafafa",
                    border: `1.5px solid ${isActive ? t.border : "#f0f0f0"}`,
                    borderRadius: 18,
                    transition: "all 0.2s",
                  }}
                >
                  {/* Row: icon + labels + number input */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                    <motion.div
                      animate={{ scale: isActive ? 1.08 : 1 }}
                      style={{
                        width: 42, height: 42, borderRadius: 13, flexShrink: 0,
                        background: isActive ? t.gradient : "white",
                        border: `1.5px solid ${isActive ? "transparent" : t.border}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: isActive ? `0 4px 16px ${t.color}30` : "none",
                        transition: "all 0.2s",
                      }}
                    >
                      <t.icon size={18} color={isActive ? "white" : t.color} />
                    </motion.div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>
                        {t.label}
                      </div>
                      <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>{t.description}</div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                      <div style={{ position: "relative" }}>
                        <input
                          type="number"
                          value={val}
                          min={0}
                          max={totalCredits}
                          onChange={e => update(t.id, Number(e.target.value))}
                          onFocus={() => setActiveSlider(t.id)}
                          onBlur={() => setActiveSlider(null)}
                          style={{
                            width: 90, border: `2px solid ${isActive ? t.color : "#e5e7eb"}`,
                            borderRadius: 10, padding: "7px 10px",
                            fontSize: 15, fontWeight: 800, color: t.color,
                            textAlign: "center", fontFamily: "'Sora', sans-serif",
                            outline: "none", background: "white",
                            transition: "border-color 0.2s, box-shadow 0.2s",
                            boxShadow: isActive ? `0 0 0 3px ${t.color}18` : "none",
                          }}
                        />
                      </div>

                      {/* Percentage badge */}
                      <div style={{
                        minWidth: 44, padding: "4px 8px", borderRadius: 8,
                        background: isActive ? t.color : "#f3f4f6",
                        textAlign: "center",
                        transition: "all 0.2s",
                      }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: isActive ? "white" : "#6b7280", fontFamily: "'Sora', sans-serif" }}>
                          {Math.round(pct)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Slider track */}
                  <div style={{ position: "relative", paddingBottom: 4 }}>
                    {/* Visual track */}
                    <div style={{ height: 8, background: "#e5e7eb", borderRadius: 6, overflow: "hidden", position: "relative" }}>
                      <motion.div
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.15 }}
                        style={{
                          position: "absolute", top: 0, left: 0, height: "100%",
                          background: t.gradient,
                          borderRadius: 6,
                          boxShadow: isActive ? `0 2px 8px ${t.color}50` : "none",
                          transition: "box-shadow 0.2s",
                        }}
                      />
                    </div>

                    {/* Range input (transparent overlay) */}
                    <input
                      type="range"
                      min={0}
                      max={totalCredits}
                      value={val}
                      step={Math.max(1, Math.floor(totalCredits / 200))}
                      onFocus={() => setActiveSlider(t.id)}
                      onBlur={() => setActiveSlider(null)}
                      onChange={e => update(t.id, Number(e.target.value))}
                      style={{
                        position: "absolute", top: -4, left: 0,
                        width: "100%", height: 20, opacity: 0,
                        cursor: "pointer", margin: 0, zIndex: 2,
                      }}
                    />

                    {/* Tick marks */}
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                      {[0, 25, 50, 75, 100].map(tick => (
                        <span key={tick} style={{ fontSize: 9, color: "#d1d5db", fontWeight: 600 }}>
                          {tick === 0 ? "0" : tick === 100 ? totalCredits.toLocaleString() : `${Math.round(totalCredits * tick / 100).toLocaleString()}`}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Coming soon types */}
            {CREDIT_TYPES.filter(t => t.soon).map(t => (
              <div key={t.id} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "14px 20px",
                background: "#fafafa", borderRadius: 16, border: "1.5px dashed #e5e7eb",
                marginBottom: 14, opacity: 0.55,
              }}>
                <div style={{ width: 42, height: 42, borderRadius: 13, background: t.bg, border: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <t.icon size={18} color={t.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: "#6b7280", fontFamily: "'Sora', sans-serif" }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af" }}>{t.description}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: 10, padding: "6px 12px" }}>
                  <Lock size={11} color="#9ca3af" />
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af" }}>COMING SOON</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/*  Footer  */}
        <div style={{
          padding: "16px 28px 24px",
          borderTop: "1px solid #f3f4f6",
          background: "white",
          flexShrink: 0,
        }}>
          {/* Summary chips */}
          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            {availableTypes.map(t => {
              const val = alloc[t.id] ?? 0;
              const pct = totalCredits > 0 ? Math.round((val / totalCredits) * 100) : 0;
              return (
                <div key={t.id} style={{
                  display: "flex", alignItems: "center", gap: 5,
                  background: t.bg, border: `1px solid ${t.border}`,
                  borderRadius: 20, padding: "4px 10px",
                }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: t.color }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: t.color }}>
                    {t.label.split(" ")[0]}
                  </span>
                  <span style={{ fontSize: 11, color: "#6b7280" }}>{val.toLocaleString()}</span>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <motion.button
              onClick={autoDistribute}
              whileTap={{ scale: 0.96 }}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "11px 18px", borderRadius: 12,
                border: "1.5px solid #e5e7eb", background: "white",
                color: "#374151", fontSize: 13, fontWeight: 600, cursor: "pointer",
              }}
            >
              <Shuffle size={14} /> Auto-split
            </motion.button>

            {/* Main CTA */}
            <motion.button
              onClick={handleSave}
              disabled={!isValid || saveAnim}
              whileTap={{ scale: 0.97 }}
              style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                padding: "12px 24px", borderRadius: 12, border: "none",
                background: saveAnim
                  ? "linear-gradient(135deg, #16a34a, #0891b2)"
                  : isValid
                    ? "linear-gradient(135deg, #111827, #1e293b)"
                    : "#e5e7eb",
                color: isValid || saveAnim ? "white" : "#9ca3af",
                fontSize: 14, fontWeight: 700, cursor: isValid ? "pointer" : "not-allowed",
                fontFamily: "'Sora', sans-serif",
                transition: "background 0.3s",
                boxShadow: isValid && !saveAnim ? "0 4px 16px rgba(17,24,39,0.22)" : "none",
              }}
            >
              <AnimatePresence mode="wait">
                {saveAnim ? (
                  <motion.span
                    key="saved"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <CheckCircle size={16} /> Allocation Saved!
                  </motion.span>
                ) : (
                  <motion.span
                    key="save"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <Target size={15} />
                    Confirm Allocation
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// 
//  ENHANCED Credit Management Panel (in BillingPage) 
// 
function CreditManagementPanel({ totalCredits, creditsLoading, creditsData, onUpgrade, onRefreshCredits, onOpenScans }) {
  const activePlan = creditsData?.active_plan;
  const activePlanName = toRenderableText(creditsData?.active_plan_name, "");
  const activePlanBilling = toRenderableText(creditsData?.active_plan_billing, "");
  const planMeta = activePlan ? PLAN_META[activePlan] : null;
  const earnedScanCredits = Number(creditsData?.earned_scan_credits ?? totalCredits ?? 0);
  const spentScanCredits = Number(creditsData?.spent_scan_credits ?? 0);
  const usagePct = earnedScanCredits > 0 ? Math.min((spentScanCredits / earnedScanCredits) * 100, 100) : 0;
  const allocation = getCreditAllocation(creditsData, totalCredits);
  const teamAllocationSummaries = getTeamAllocationSummaries(creditsData);
  const [showAllocationModal, setShowAllocationModal] = useState(false);
  const [allocationSaving, setAllocationSaving] = useState(false);
  const [allocationError, setAllocationError] = useState("");
  const [allocationNotice, setAllocationNotice] = useState("");

  const rules = [
    {
      icon: Shield,
      title: "Code security scans",
      body: "GitHub and ZIP SonarQube scans deduct only from the Code Scan Credits bucket.",
      accent: "#16a34a",
      bg: "#f0fdf4",
      border: "#bbf7d0",
    },
    {
      icon: Activity,
      title: "Reserved buckets",
      body: "Performance and Security credits can be reserved now and reassigned any time from billing.",
      accent: "#0891b2",
      bg: "#ecfeff",
      border: "#a5f3fc",
    },
    {
      icon: Sparkles,
      title: "Top-ups and renewals",
      body: "New plan credits and top-ups refill your wallet and land in Code Scan Credits by default.",
      accent: "#7c3aed",
      bg: "#f5f3ff",
      border: "#ddd6fe",
    },
  ];

  const bucketCards = CREDIT_TYPES.filter((type) => ["performance", "codescan", "security"].includes(type.id)).map((type) => ({
    ...type,
    value: allocation[type.id] ?? 0,
  }));

  const saveAllocation = async (nextAllocation) => {
    setAllocationSaving(true);
    setAllocationError("");
    setAllocationNotice("");
    try {
      await api.put("/payment/credits/allocation", nextAllocation);
      await onRefreshCredits?.();
      setAllocationNotice("Credit allocation updated.");
      setShowAllocationModal(false);
    } catch (error) {
      setAllocationError(error?.message ?? "Unable to save credit allocation");
    } finally {
      setAllocationSaving(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {showAllocationModal && (
          <CreditAllocationModal
            totalCredits={totalCredits ?? 0}
            savedAllocation={allocation}
            onClose={() => {
              if (!allocationSaving) {
                setShowAllocationModal(false);
                setAllocationError("");
              }
            }}
            onSave={saveAllocation}
          />
        )}
      </AnimatePresence>

      <div style={{
        background: "white",
        border: "1px solid #f0f0f0",
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        marginBottom: 24,
      }}>
      <div style={{
        padding: "18px 24px",
        borderBottom: "1px solid #f5f5f5",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
        background: "linear-gradient(135deg, #fafafa, #f5f7fb)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            background: "linear-gradient(135deg, #111827, #374151)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <Shield size={16} color="white" />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>
              Scan Credit Controls
            </div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
              Allocate your credits by workload and make SonarQube use only the code-scan bucket.
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <motion.button
            onClick={onRefreshCredits}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "9px 16px",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              background: "white",
              color: "#374151",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <RefreshCw size={13} /> Refresh Balance
          </motion.button>
          <motion.button
            onClick={() => {
              setAllocationNotice("");
              setAllocationError("");
              setShowAllocationModal(true);
            }}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "9px 18px",
              borderRadius: 12,
              border: "none",
              background: "linear-gradient(135deg, #111827, #1e293b)",
              color: "white",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(17,24,39,0.2)",
            }}
          >
            <Sliders size={13} /> Allocate Credits
          </motion.button>
        </div>
      </div>

      <div style={{ padding: "22px 24px", display: "grid", gridTemplateColumns: "minmax(0, 1.25fr) minmax(320px, 0.75fr)", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{
            borderRadius: 18,
            padding: "18px 18px 16px",
            border: `1px solid ${planMeta?.color ?? "#e5e7eb"}`,
            background: planMeta ? `linear-gradient(135deg, ${planMeta.color}10, white)` : "linear-gradient(135deg, #f8fafc, white)",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Active plan coverage
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", marginTop: 6 }}>
                  {creditsLoading ? "Loading..." : activePlanName || "No paid plan yet"}
                </div>
              </div>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: planMeta ? `${planMeta.color}15` : "#f3f4f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                {planMeta ? <planMeta.icon size={18} color={planMeta.color} /> : <Package size={18} color="#9ca3af" />}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#16a34a", background: "#dcfce7", borderRadius: 999, padding: "6px 10px" }}>
                {creditsLoading ? "Loading..." : `${totalCredits.toLocaleString()} scan credits remaining`}
              </span>
              {activePlanBilling && (
                <span style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", background: "#f3f4f6", borderRadius: 999, padding: "6px 10px", textTransform: "capitalize" }}>
                  {activePlanBilling} billing
                </span>
              )}
            </div>
            <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>
              Your total wallet stays unified, but bucket allocation now lets you reserve credits for code scans, performance work, and security workflows independently.
            </div>
          </div>

          {(allocationError || allocationNotice) && (
            <div style={{
              borderRadius: 14,
              padding: "12px 14px",
              background: allocationError ? "#fef2f2" : "#f0fdf4",
              border: `1px solid ${allocationError ? "#fecaca" : "#bbf7d0"}`,
              color: allocationError ? "#dc2626" : "#15803d",
              fontSize: 12,
              fontWeight: 700,
            }}>
              {allocationError || allocationNotice}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            {bucketCards.map((bucket) => (
              <div key={bucket.id} style={{ background: bucket.bg, border: `1px solid ${bucket.border}`, borderRadius: 16, padding: "16px 16px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 11, background: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <bucket.icon size={15} color={bucket.color} />
                  </div>
                  <span style={{ fontSize: 18, fontWeight: 800, color: bucket.color, fontFamily: "'Sora', sans-serif" }}>
                    {creditsLoading ? "..." : bucket.value.toLocaleString()}
                  </span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 5 }}>{bucket.label}</div>
                <div style={{ fontSize: 11.5, color: "#6b7280", lineHeight: 1.6 }}>{bucket.description}</div>
              </div>
            ))}
          </div>

          {teamAllocationSummaries.length > 0 && (
            <div style={{ border: "1px solid #eef2ff", borderRadius: 18, padding: "18px 18px 16px", background: "linear-gradient(135deg, #f8fbff, #ffffff)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Team credit allocation
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", marginTop: 5 }}>
                    Admin pool, allocated totals, unallocated credits, and per-team remaining buckets
                  </div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#4338ca", background: "#eef2ff", borderRadius: 999, padding: "6px 10px" }}>
                  {teamAllocationSummaries.length} team workspace{teamAllocationSummaries.length === 1 ? "" : "s"}
                </span>
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                {teamAllocationSummaries.map((wallet) => {
                  const poolTotal = Object.values(wallet?.pool || {}).reduce((sum, value) => sum + Number(value ?? 0), 0);
                  const allocatedTotal = Object.values(wallet?.allocated_totals || {}).reduce((sum, value) => sum + Number(value ?? 0), 0);
                  const unallocatedTotal = Object.values(wallet?.unallocated_pool || {}).reduce((sum, value) => sum + Number(value ?? 0), 0);
                  const remainingTotal = Object.values(wallet?.remaining || {}).reduce((sum, value) => sum + Number(value ?? 0), 0);
                  return (
                    <div key={wallet.team_id || wallet.team_name} style={{ border: "1px solid #e5e7eb", borderRadius: 16, padding: 16, background: "white" }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>{wallet.team_name || "Team workspace"}</div>
                          <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                            {(wallet.role || "member").toUpperCase()} • {Number(wallet.member_count ?? 0)} member{Number(wallet.member_count ?? 0) === 1 ? "" : "s"}
                          </div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8, minWidth: 280, flex: "1 1 380px" }}>
                          <div style={{ borderRadius: 12, background: "#f8fafc", padding: "10px 12px" }}>
                            <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Admin Pool</div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: "#111827", marginTop: 6 }}>{poolTotal.toLocaleString()}</div>
                          </div>
                          <div style={{ borderRadius: 12, background: "#eff6ff", padding: "10px 12px" }}>
                            <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Allocated</div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: "#1d4ed8", marginTop: 6 }}>{allocatedTotal.toLocaleString()}</div>
                          </div>
                          <div style={{ borderRadius: 12, background: "#f0fdf4", padding: "10px 12px" }}>
                            <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Unallocated</div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: "#15803d", marginTop: 6 }}>{unallocatedTotal.toLocaleString()}</div>
                          </div>
                          <div style={{ borderRadius: 12, background: "#fff7ed", padding: "10px 12px" }}>
                            <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Selected Remaining</div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: "#c2410c", marginTop: 6 }}>{remainingTotal.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
                        {Object.entries(wallet?.remaining || {}).map(([bucket, value]) => {
                          const meta = CREDIT_TYPE_META_BY_ID[bucket];
                          return (
                            <div key={`${wallet.team_id}-${bucket}`} style={{ borderRadius: 12, background: meta?.bg || "#f8fafc", border: `1px solid ${meta?.border || "#e5e7eb"}`, padding: "10px 12px" }}>
                              <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>{meta?.label || bucket}</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: meta?.color || "#111827", marginTop: 6 }}>
                                {Number(value ?? 0).toLocaleString()}
                              </div>
                              <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
                                {Number(wallet?.usage?.[bucket] ?? 0).toLocaleString()} used / {Number(wallet?.allocation?.[bucket] ?? 0).toLocaleString()} allocated
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            {rules.map((rule) => (
              <div key={rule.title} style={{ background: rule.bg, border: `1px solid ${rule.border}`, borderRadius: 16, padding: "16px 16px 14px" }}>
                <div style={{ width: 34, height: 34, borderRadius: 11, background: "white", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                  <rule.icon size={15} color={rule.accent} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 6 }}>{rule.title}</div>
                <div style={{ fontSize: 11.5, color: "#6b7280", lineHeight: 1.6 }}>{rule.body}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ border: "1px solid #f0f0f0", borderRadius: 18, padding: "18px 18px 16px", background: "#fcfcfd" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
              Scan budget snapshot
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>
              {creditsLoading ? "..." : totalCredits.toLocaleString()}
            </div>
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>Current scan-credit balance</div>
            <div style={{ marginTop: 16, height: 8, borderRadius: 999, background: "#e5e7eb", overflow: "hidden" }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(6, 100 - usagePct)}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                style={{ height: "100%", background: "linear-gradient(90deg, #16a34a, #0891b2)", borderRadius: 999 }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11.5, color: "#6b7280" }}>
              <span>{spentScanCredits.toLocaleString()} spent</span>
              <span>{earnedScanCredits.toLocaleString()} provisioned</span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            <div style={{ border: "1px solid #f0f0f0", borderRadius: 16, padding: "14px 16px", background: "white" }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                Plan allowance
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>
                {planMeta ? planMeta.credits.toLocaleString() : "-"}
              </div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>Included each billing cycle</div>
            </div>

            <div style={{ border: "1px solid #f0f0f0", borderRadius: 16, padding: "14px 16px", background: "white" }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                Remaining buffer
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>
                {creditsLoading ? "..." : `${Math.round(100 - usagePct)}%`}
              </div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>Capacity before the pool is exhausted</div>
            </div>
          </div>

          <motion.button
            onClick={onOpenScans}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "12px 16px",
              borderRadius: 14,
              border: "1px solid #dbeafe",
              background: "#eff6ff",
              color: "#2563eb",
              fontSize: 13,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            <ArrowRight size={14} /> Review code-scan history
          </motion.button>
        </div>
      </div>
      </div>
    </>
  );
}
//  Billing / Payment History Page 
function BillingPage({ credits, creditsData, creditsLoading, onRefreshCredits, onUpgrade, onOpenScans }) {
  const { data: historyRaw, loading: histLoading, refetch } = useFetch("/payment/history");
  const payments = Array.isArray(historyRaw) ? historyRaw : [];

  const activePlan = creditsData?.active_plan;
  const activePlanName = toRenderableText(creditsData?.active_plan_name, "");
  const activePlanBilling = toRenderableText(creditsData?.active_plan_billing, "");
  const planMeta = activePlan ? PLAN_META[activePlan] : null;

  const totalSpent = payments
    .filter(p => p.status === "paid")
    .reduce((sum, p) => sum + (p.amount ?? 0) / 100, 0);

  const creditPurchases = payments.filter(p => p.item_type === "credits" && p.status === "paid");
  const totalExtraCredits = creditPurchases.reduce((sum, p) => sum + (CREDIT_PACK_META[p.item_id]?.credits ?? 0), 0);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0, letterSpacing: "-0.02em" }}>
            Billing & Credits
          </h1>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: "5px 0 0", fontWeight: 500 }}>
            Manage your plan, review scan-credit usage, and view payment history.
          </p>
        </div>
        <motion.button onClick={onUpgrade} whileHover={{ opacity: 0.9, y: -1 }} whileTap={{ scale: 0.97 }}
          style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 20px", borderRadius: 11, background: "#111827", border: "none", color: "white", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'Manrope', sans-serif" }}>
          <Sparkles size={14} /> Upgrade Plan
        </motion.button>
      </div>

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginBottom: 24 }}>
        <div style={{ background: "white", border: `2px solid ${planMeta?.color ?? "#e5e7eb"}`, borderRadius: 18, padding: "20px 22px", position: "relative", overflow: "hidden", boxShadow: planMeta ? `0 4px 20px ${planMeta.color}18` : "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: planMeta?.color ?? "#e5e7eb", borderRadius: "18px 18px 0 0" }} />
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>Active Plan</div>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: planMeta ? `${planMeta.color}14` : "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {planMeta ? <planMeta.icon size={16} color={planMeta.color} /> : <Package size={16} color="#9ca3af" />}
            </div>
          </div>
          {creditsLoading ? (
            <div style={{ fontSize: 13, color: "#9ca3af" }}>Loading...</div>
          ) : activePlan ? (
            <>
              <div style={{ fontSize: 26, fontWeight: 800, color: planMeta.color, fontFamily: "'Sora', sans-serif", lineHeight: 1, marginBottom: 6 }}>
                {activePlanName}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {activePlanBilling && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", background: "#f3f4f6", padding: "3px 9px", borderRadius: 6, textTransform: "capitalize" }}>
                    {activePlanBilling}
                  </span>
                )}
                <span style={{ fontSize: 11, fontWeight: 600, color: "#16a34a", background: "#dcfce7", padding: "3px 9px", borderRadius: 6 }}>Active</span>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#374151", fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>No Plan</div>
              <motion.button onClick={onUpgrade} whileTap={{ scale: 0.97 }}
                style={{ fontSize: 11, fontWeight: 700, color: "#2563eb", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 7, padding: "4px 12px", cursor: "pointer" }}>
                Choose a plan
              </motion.button>
            </>
          )}
        </div>

        <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "20px 22px", position: "relative", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #16a34a, #0891b2)", borderRadius: "18px 18px 0 0" }} />
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>Scan Credits</div>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ZapIcon size={16} color="#16a34a" />
            </div>
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1, marginBottom: 6 }}>
            {creditsLoading ? "-" : credits?.toLocaleString() ?? "0"}
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af" }}>
            {totalExtraCredits > 0 ? `incl. ${totalExtraCredits.toLocaleString()} top-up scan credits` : "Provisioned for code analysis"}
          </div>
        </div>

        <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "20px 22px", position: "relative", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #7c3aed, #2563eb)", borderRadius: "18px 18px 0 0" }} />
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>Total Spent</div>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: "#f5f3ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Receipt size={16} color="#7c3aed" />
            </div>
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1, marginBottom: 6 }}>
            {"\u20B9"}{totalSpent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af" }}>{payments.filter(p => p.status === "paid").length} successful payment{payments.filter(p => p.status === "paid").length !== 1 ? "s" : ""}</div>
        </div>
      </div>

      {/* Enhanced Credit Allocation Panel */}
      <CreditManagementPanel
        totalCredits={credits ?? 0}
        creditsLoading={creditsLoading}
        creditsData={creditsData}
        onUpgrade={onUpgrade}
        onRefreshCredits={onRefreshCredits}
        onOpenScans={onOpenScans}
      />

      {/* Payment History Table */}
      <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
        <div style={{ padding: "16px 22px", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Payment History</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2, fontFamily: "monospace" }}>GET /payment/history</div>
          </div>
          <motion.button onClick={refetch} whileTap={{ scale: 0.95 }}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 9, border: "1px solid #e5e7eb", background: "white", color: "#374151", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            <RefreshCw size={12} /> Refresh
          </motion.button>
        </div>

        {histLoading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 56, gap: 10 }}>
            <Spinner /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading payment history...</span>
          </div>
        ) : payments.length === 0 ? (
          <div style={{ padding: "56px 24px", textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "#f9fafb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", border: "1px solid #f0f0f0" }}>
              <Receipt size={22} color="#d1d5db" />
            </div>
            <div style={{ fontSize: 14, color: "#374151", fontWeight: 600, marginBottom: 4 }}>No payments yet</div>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 16 }}>Your payment history will appear here once you make a purchase.</div>
            <motion.button onClick={onUpgrade} whileTap={{ scale: 0.97 }}
              style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 20px", borderRadius: 10, background: "#111827", border: "none", color: "white", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              <Sparkles size={13} /> View Plans
            </motion.button>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#fafafa" }}>
                {["Date", "Item", "Type", "Amount", "Credits", "Status"].map(col => (
                  <th key={col} style={{ textAlign: "left", padding: "10px 20px", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", fontWeight: 700, borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{col}</th>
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
                  <motion.tr key={p._id ?? i} whileHover={{ background: "#fafafa" }} style={{ cursor: "default", transition: "background 0.1s" }}>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none", color: "#6b7280", fontSize: 12, whiteSpace: "nowrap" }}>
                      {p.created_at ? new Date(p.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-"}
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none", color: "#111827", fontWeight: 600 }}>
                      {isPlan ? `${meta?.name ?? p.item_id} Plan` : `${packMeta?.name ?? p.item_id} Credit Pack`}
                      {isPlan && p.billing && (
                        <span style={{ fontSize: 10, fontWeight: 600, color: "#9ca3af", background: "#f3f4f6", padding: "2px 7px", borderRadius: 5, marginLeft: 7, textTransform: "capitalize" }}>{p.billing}</span>
                      )}
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none" }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: isPlan ? "#eff6ff" : "#f0fdf4", color: isPlan ? "#2563eb" : "#16a34a" }}>
                        {isPlan ? "Plan" : "Credits"}
                      </span>
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none", color: "#111827", fontWeight: 700, fontFamily: "'Sora', sans-serif" }}>
                      {"\u20B9"}{amount.toLocaleString("en-IN")}
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none" }}>
                      {creditsFromThis > 0 ? (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: "#16a34a" }}>
                          <ZapIcon size={11} />+{creditsFromThis.toLocaleString()}
                        </span>
                      ) : "-"}
                    </td>
                    <td style={{ padding: "13px 20px", borderBottom: i < payments.length - 1 ? "1px solid #f5f5f5" : "none" }}>
                      <PaymentStatusPill status={p.status} />
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </motion.div>
  );
}

function PaymentStatusPill({ status }) {
  const s = (status ?? "").toLowerCase();
  const cfg = {
    paid:    { bg: "#dcfce7", color: "#16a34a", dot: "#16a34a", label: "Paid" },
    pending: { bg: "#fef9c3", color: "#ca8a04", dot: "#ca8a04", label: "Pending" },
    failed:  { bg: "#fee2e2", color: "#dc2626", dot: "#dc2626", label: "Failed" },
  }[s] ?? { bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", label: status ?? "-" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: cfg.bg, color: cfg.color }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
}

//  Sparkline 
function Sparkline({ data, color, height = 40, width = 100 }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / range) * height}`).join(" ");
  const areaPoints = `0,${height} ${pts} ${width},${height}`;
  const uid = color.replace("#", "");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`sg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#sg-${uid})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={(data.length - 1) / (data.length - 1) * width} cy={height - ((data[data.length - 1] - min) / range) * height} r="3.5" fill={color} stroke="white" strokeWidth="1.5" />
    </svg>
  );
}

function MiniBar({ values, color }) {
  const max = Math.max(...values, 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 36 }}>
      {values.map((v, i) => (
        <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${(v / max) * 100}%` }}
          transition={{ delay: i * 0.04, duration: 0.5, ease: "easeOut" }}
          style={{ flex: 1, borderRadius: 3, background: i === values.length - 1 ? color : `${color}50` }} />
      ))}
    </div>
  );
}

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

function CalendarWidget({ events = [] }) {
  const today = new Date();
  const [cur, setCur] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);
  const year = cur.getFullYear(), month = cur.getMonth();
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(new Date(year, month, d));

  const normalizeDateKey = (value) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };

  const selectedKey = normalizeDateKey(selectedDate);
  const eventMap = events.reduce((acc, event) => {
    const key = normalizeDateKey(event.date);
    if (!key) return acc;
    acc[key] = acc[key] ?? [];
    acc[key].push(event);
    return acc;
  }, {});

  const selectedEvents = selectedKey ? (eventMap[selectedKey] ?? []) : [];
  const monthEvents = Object.entries(eventMap)
    .filter(([key]) => {
      const date = new Date(`${key}T00:00:00`);
      return date.getMonth() === month && date.getFullYear() === year;
    })
    .reduce((sum, [, value]) => sum + value.length, 0);

  const nextEvent = events
    .map((event) => ({ ...event, _date: new Date(event.date) }))
    .filter((event) => !Number.isNaN(event._date.getTime()) && event._date >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    .sort((a, b) => a._date - b._date)[0];

  const isSameDay = (left, right) =>
    left && right &&
    left.getDate() === right.getDate() &&
    left.getMonth() === right.getMonth() &&
    left.getFullYear() === right.getFullYear();

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{monthNames[month]} {year}</div>
          <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{monthEvents} activity event{monthEvents !== 1 ? "s" : ""} tracked this month</div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => setCur(new Date(year, month - 1, 1))} style={{ width: 30, height: 30, border: "1px solid #e5e7eb", borderRadius: 9, background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280", boxShadow: "0 1px 2px rgba(0,0,0,0.03)" }}><ChevronLeft size={14} /></button>
          <button onClick={() => setCur(new Date(year, month + 1, 1))} style={{ width: 30, height: 30, border: "1px solid #e5e7eb", borderRadius: 9, background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280", boxShadow: "0 1px 2px rgba(0,0,0,0.03)" }}><ChevronRight size={14} /></button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, marginBottom: 8 }}>
        {["S","M","T","W","T","F","S"].map((d, i) => (
          <div key={i} style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textAlign: "center", padding: "4px 0", letterSpacing: "0.06em" }}>{d}</div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, marginBottom: 18 }}>
        {days.map((date, i) => {
          if (!date) {
            return <div key={i} style={{ minHeight: 44 }} />;
          }

          const key = normalizeDateKey(date);
          const dayEvents = eventMap[key] ?? [];
          const isToday = isSameDay(date, today);
          const isSelected = isSameDay(date, selectedDate);

          return (
            <button
              key={key}
              onClick={() => setSelectedDate(date)}
              style={{
                minHeight: 48,
                borderRadius: 12,
                border: isSelected ? "1px solid #111827" : "1px solid transparent",
                background: isSelected ? "#111827" : isToday ? "#f8fafc" : "white",
                color: isSelected ? "white" : "#374151",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                boxShadow: dayEvents.length > 0 && !isSelected ? "inset 0 0 0 1px rgba(37,99,235,0.12)" : "none",
              }}
            >
              <span style={{ fontSize: 12, fontWeight: isToday || isSelected ? 700 : 500 }}>{date.getDate()}</span>
              <div style={{ display: "flex", gap: 3, minHeight: 6 }}>
                {dayEvents.slice(0, 3).map((event, eventIndex) => (
                  <span key={`${key}-${eventIndex}`} style={{ width: 5, height: 5, borderRadius: "50%", background: isSelected ? "rgba(255,255,255,0.85)" : event.color ?? "#2563eb", opacity: 0.95 }} />
                ))}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ borderRadius: 16, background: "linear-gradient(135deg, #f8fafc, #ffffff)", border: "1px solid #eef2f7", padding: "14px 16px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>
              {selectedDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 3 }}>
              {selectedEvents.length ? `${selectedEvents.length} event${selectedEvents.length !== 1 ? "s" : ""} scheduled` : "No activity logged"}
            </div>
          </div>
          {nextEvent && (
            <div style={{ fontSize: 10, fontWeight: 700, color: "#2563eb", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 999, padding: "4px 9px" }}>
              Next: {nextEvent._date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
            </div>
          )}
        </div>

        {selectedEvents.length > 0 ? (
          <div style={{ display: "grid", gap: 8 }}>
            {selectedEvents.slice(0, 4).map((event, index) => (
              <div key={`${event.title}-${index}`} style={{ display: "flex", alignItems: "flex-start", gap: 10, borderRadius: 12, background: "white", border: "1px solid #f1f5f9", padding: "10px 12px" }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: event.color ?? "#2563eb", marginTop: 4, flexShrink: 0 }} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", marginBottom: 3 }}>{event.title}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.5 }}>{event.description}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: "8px 0 2px", fontSize: 11, color: "#9ca3af", lineHeight: 1.7 }}>
            Use this activity board to follow completed scans, failures that need review, and performance runs as they happen.
          </div>
        )}
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const s = (status ?? "").toLowerCase();
  const cfg = {
    completed: { bg: "#dcfce7", color: "#16a34a", dot: "#16a34a", label: "Completed" },
    failed:    { bg: "#fee2e2", color: "#dc2626", dot: "#dc2626", label: "Failed" },
    running:   { bg: "#fef9c3", color: "#ca8a04", dot: "#ca8a04", label: "Running" },
    queued:    { bg: "#eff6ff", color: "#2563eb", dot: "#2563eb", label: "Queued" },
    initializing: { bg: "#eff6ff", color: "#2563eb", dot: "#2563eb", label: "Initializing" },
    cloning:   { bg: "#eff6ff", color: "#2563eb", dot: "#2563eb", label: "Cloning" },
    ingesting: { bg: "#ecfeff", color: "#0891b2", dot: "#0891b2", label: "Preparing Files" },
    scanning:  { bg: "#fef9c3", color: "#ca8a04", dot: "#ca8a04", label: "Scanning" },
    analyzing: { bg: "#fff7ed", color: "#ea580c", dot: "#ea580c", label: "Analyzing" },
    generating_results: { bg: "#f5f3ff", color: "#7c3aed", dot: "#7c3aed", label: "Generating Results" },
    error:     { bg: "#fee2e2", color: "#dc2626", dot: "#dc2626", label: "Error" },
    pending:   { bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", label: "Pending" },
  }[s] ?? { bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", label: status ?? "-" };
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

function Spinner({ size = 16, color = "#2563eb" }) {
  return (
    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
      style={{ width: size, height: size, border: `2px solid ${color}20`, borderTop: `2px solid ${color}`, borderRadius: "50%", flexShrink: 0 }} />
  );
}

function StatCard({ label, value, sub, trendPct, trendUp, sparkData, barData, color = "#2563eb", loading, icon: Icon }) {
  return (
    <motion.div whileHover={{ y: -3, boxShadow: `0 14px 40px ${color}12, 0 2px 8px rgba(0,0,0,0.06)` }}
      style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "20px 22px", position: "relative", cursor: "default", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", overflow: "hidden", transition: "box-shadow 0.2s, transform 0.2s" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, ${color}88)`, borderRadius: "18px 18px 0 0" }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", marginBottom: 8, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</div>
          {loading
            ? <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Spinner size={18} /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading...</span></div>
            : <div style={{ fontSize: 28, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", lineHeight: 1, letterSpacing: "-0.03em" }}>{value ?? "-"}</div>
          }
        </div>
        {Icon && (
          <div style={{ width: 42, height: 42, borderRadius: 13, background: `${color}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon size={19} color={color} strokeWidth={2} />
          </div>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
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
        {sparkData && <Sparkline data={sparkData} color={color} />}
        {barData && <MiniBar values={barData} color={color} />}
      </div>
    </motion.div>
  );
}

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

function DataTable({ cols, rows, loading, emptyTitle = "No data yet" }) {
  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 48, gap: 10 }}>
      <Spinner /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading...</span>
    </div>
  );
  if (!rows?.length) return (
    <div style={{ padding: "48px 24px", textAlign: "center" }}>
      <div style={{ width: 52, height: 52, borderRadius: 14, background: "#f9fafb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", border: "1px solid #f0f0f0" }}>
        <Database size={20} color="#d1d5db" />
      </div>
      <div style={{ fontSize: 14, color: "#374151", fontWeight: 600, marginBottom: 4 }}>{emptyTitle}</div>
      <div style={{ fontSize: 12, color: "#9ca3af" }}>Data will appear here once available.</div>
    </div>
  );
  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <table style={{ width: "100%", minWidth: "100%", borderCollapse: "collapse", fontSize: 13 }}>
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
                <td key={j} style={{ padding: "12px 20px", borderBottom: i < rows.length - 1 ? "1px solid #f5f5f5" : "none", color: "#374151", verticalAlign: "middle", whiteSpace: j === row.length - 1 ? "nowrap" : "normal" }}>{cell}</td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ActionBtn({ children, onClick, variant = "ghost", icon: Icon, size: btnSize = "sm", disabled = false }) {
  const styles = {
    primary: { background: "#111827", color: "white", border: "none", boxShadow: "0 2px 8px rgba(17,24,39,0.18)" },
    blue:    { background: "linear-gradient(135deg, #2563eb, #0891b2)", color: "white", border: "none", boxShadow: "0 2px 8px rgba(37,99,235,0.22)" },
    ghost:   { background: "white", color: "#374151", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" },
    danger:  { background: "#fee2e2", color: "#dc2626", border: "none" },
    success: { background: "#dcfce7", color: "#16a34a", border: "none" },
  };
  const pad = btnSize === "xs" ? "5px 12px" : btnSize === "sm" ? "8px 16px" : "10px 20px";
  const fs  = btnSize === "xs" ? 11 : btnSize === "sm" ? 12 : 13;
  return (
    <motion.button disabled={disabled} onClick={disabled ? undefined : onClick} whileHover={disabled ? {} : { opacity: 0.9, y: -1 }} whileTap={disabled ? {} : { scale: 0.97 }}
      style={{ display: "flex", alignItems: "center", gap: 6, padding: pad, borderRadius: 10, fontSize: fs, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.55 : 1, fontFamily: "'Manrope', sans-serif", ...styles[variant] }}>
      {Icon && <Icon size={fs - 1} />}
      {children}
    </motion.button>
  );
}

//  Run Detail Modal 
function RunDetailModal({ runId, onClose }) {
  const { data, loading, error } = useFetch(runId ? `/performance/${runId}` : null, [runId]);
  const [htmlReport, setHtmlReport] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [showPreview, setShowPreview] = useState(true);
  const m = data?.metrics ?? {};
  const maxRT = m.max_response_time_ms || 2000;
  const performanceHealth = getPerformanceHealth(m);
  const responseCodes = Object.entries(m.response_codes ?? {});
  const topErrors = Array.isArray(m.top_errors) ? m.top_errors : [];
  const costBreakdown = data?.cost_breakdown ?? {};
  const config = data?.config ?? {};

  useEffect(() => {
    if (!data?.html_report_url || (data?.status ?? "").toLowerCase() !== "completed") {
      setHtmlReport("");
      return;
    }
    setReportLoading(true);
    setReportError(null);
    api.getText(data.html_report_url)
      .then(setHtmlReport)
      .catch((err) => setReportError(err.message))
      .finally(() => setReportLoading(false));
  }, [data?.html_report_url, data?.status]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        style={{ background: "white", borderRadius: 22, width: "100%", maxWidth: 820, maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        <div style={{ padding: "20px 26px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Activity size={17} color="#2563eb" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Run Details</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>{data ? getPerformanceRunLabel(data) : "Loading run summary..."}</div>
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
                  { label: "Test Label",  val: <span style={{ fontSize: 12 }}>{getPerformanceRunLabel(data)}</span> },
                  { label: "Status",  val: <StatusPill status={data.status} /> },
                  { label: "Profile", val: <ProfileBadge profile={data.test_profile} /> },
                  { label: "Credits", val: data.credits_used != null ? `${data.credits_used} performance credits` : "-" },
                ].map(r => (
                  <div key={r.label} style={{ background: "white", padding: "14px 18px" }}>
                    <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", marginBottom: 5, fontWeight: 600 }}>{r.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#111827" }}>{r.val}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 24 }}>
                <div style={{ borderRadius: 16, padding: "16px 18px", background: performanceHealth.bg, border: `1px solid ${performanceHealth.color}22` }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 7 }}>Performance Health</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: performanceHealth.color, fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{performanceHealth.score}</div>
                  <div style={{ fontSize: 12, color: performanceHealth.color, fontWeight: 700, marginTop: 5 }}>{performanceHealth.label}</div>
                </div>
                <div style={{ borderRadius: 16, padding: "16px 18px", background: "#eff6ff", border: "1px solid #bfdbfe" }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 7 }}>Duration</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#2563eb", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{m.duration_seconds ? `${m.duration_seconds}s` : "-"}</div>
                  <div style={{ fontSize: 12, color: "#2563eb", fontWeight: 700, marginTop: 5 }}>{m.throughput_req_per_sec ? `${m.throughput_req_per_sec} req/s` : "Throughput pending"}</div>
                </div>
                <div style={{ borderRadius: 16, padding: "16px 18px", background: "#fff7ed", border: "1px solid #fed7aa" }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 7 }}>Throughput</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#ea580c", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{m.throughput_req_per_sec ?? "-"}</div>
                  <div style={{ fontSize: 12, color: "#ea580c", fontWeight: 700, marginTop: 5 }}>Requests per second</div>
                </div>
                <div style={{ borderRadius: 16, padding: "16px 18px", background: "#f5f3ff", border: "1px solid #ddd6fe" }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 7 }}>Apdex</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#7c3aed", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{m.apdex_t_500ms ?? "-"}</div>
                  <div style={{ fontSize: 12, color: "#7c3aed", fontWeight: 700, marginTop: 5 }}>Target T = 500ms</div>
                </div>
              </div>
              {Object.keys(m).length > 0 && (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 24 }}>
                    {[
                      { label: "Total Requests", value: m.total_requests?.toLocaleString(), color: "#2563eb" },
                      { label: "Success",        value: m.success_requests?.toLocaleString(), color: "#16a34a" },
                      { label: "Failed",         value: m.failed_requests?.toLocaleString(), color: "#dc2626" },
                      { label: "Error Rate",     value: m.error_rate !== undefined ? `${m.error_rate}%` : "-", color: "#dc2626" },
                      { label: "Throughput",     value: m.throughput_req_per_sec ? `${m.throughput_req_per_sec} req/s` : "-", color: "#0891b2" },
                      { label: "Avg Response",   value: m.avg_response_time_ms ? `${m.avg_response_time_ms}ms` : "-", color: "#7c3aed" },
                    ].map(item => (
                      <div key={item.label} style={{ background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: 12, padding: "14px 16px" }}>
                        <div style={{ fontSize: 10, textTransform: "uppercase", color: "#9ca3af", marginBottom: 7, letterSpacing: "0.08em", fontWeight: 600 }}>{item.label}</div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: item.color, fontFamily: "'Sora', sans-serif" }}>{item.value ?? "-"}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>Latency Breakdown</div>
                    {[
                      { label: "Min", val: m.min_response_time_ms, color: "#16a34a" },
                      { label: "Avg", val: m.avg_response_time_ms, color: "#2563eb" },
                      { label: "P90", val: m.p90_latency_ms,       color: "#d97706" },
                      { label: "P95", val: m.p95_latency_ms,       color: "#d97706" },
                      { label: "Max", val: m.max_response_time_ms, color: "#dc2626" },
                    ].map(({ label, val, color }) => (
                      <div key={label} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                          <span style={{ color: "#6b7280", fontWeight: 500 }}>{label}</span>
                          <span style={{ color, fontWeight: 700, fontFamily: "monospace" }}>{val !== undefined ? `${val}ms` : "-"}</span>
                        </div>
                        <div style={{ height: 6, background: "#f3f4f6", borderRadius: 4 }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${val ? (val / maxRT) * 100 : 0}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            style={{ height: "100%", background: color, borderRadius: 4 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginBottom: 24 }}>
                    <div style={{ border: "1px solid #e5e7eb", borderRadius: 16, padding: "18px 18px 16px", background: "white" }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Response Codes</div>
                      {responseCodes.length ? responseCodes.map(([code, count]) => (
                        <div key={code} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f8fafc" }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: String(code).startsWith("2") ? "#16a34a" : String(code).startsWith("4") || String(code).startsWith("5") ? "#dc2626" : "#475569" }}>{code}</span>
                          <span style={{ fontSize: 12, color: "#111827", fontWeight: 700 }}>{count}</span>
                        </div>
                      )) : <div style={{ fontSize: 12, color: "#9ca3af" }}>No response code data yet.</div>}
                    </div>
                    <div style={{ border: "1px solid #e5e7eb", borderRadius: 16, padding: "18px 18px 16px", background: "white" }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Top Failures</div>
                      {topErrors.length ? topErrors.map((item, index) => (
                        <div key={`${item.message}-${index}`} style={{ padding: "8px 0", borderBottom: "1px solid #f8fafc" }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", marginBottom: 3 }}>{item.message}</div>
                          <div style={{ fontSize: 11, color: "#dc2626", fontWeight: 700 }}>{item.count} occurrences</div>
                        </div>
                      )) : <div style={{ fontSize: 12, color: "#16a34a" }}>No failure messages captured.</div>}
                    </div>
                  </div>
                </>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginBottom: 24 }}>
                <div style={{ border: "1px solid #e5e7eb", borderRadius: 16, padding: "18px", background: "#fcfcfd" }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Config Snapshot</div>
                  {[
                    ["Target", config.target_url],
                    ["Method", config.method],
                    ["Threads", config.threads],
                    ["Ramp-up", config.ramp_up ? `${config.ramp_up}s` : "-"],
                    ["Duration", config.duration ? `${config.duration}s` : "-"],
                    ["Expected Status", config.expected_status],
                  ].map(([label, value]) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                      <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{label}</span>
                      <span style={{ fontSize: 12, color: "#111827", fontWeight: 700, textAlign: "right", wordBreak: "break-word" }}>{value ?? "-"}</span>
                    </div>
                  ))}
                </div>
                <div style={{ border: "1px solid #e5e7eb", borderRadius: 16, padding: "18px", background: "#fcfcfd" }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Scaled Credit Model</div>
                  {[
                    ["Profile base", costBreakdown.base_profile_cost],
                    ["Load units", costBreakdown.load_units],
                    ["Endpoint units", costBreakdown.endpoint_units],
                    ["Think-time units", costBreakdown.think_time_units],
                    ["Auth units", costBreakdown.auth_units],
                    ["Assertions", costBreakdown.assertion_units],
                  ].map(([label, value]) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                      <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{label}</span>
                      <span style={{ fontSize: 12, color: "#111827", fontWeight: 700 }}>{value ?? 0}</span>
                    </div>
                  ))}
                  <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 12, color: "#111827", fontWeight: 800 }}>Total</span>
                    <span style={{ fontSize: 14, color: "#d97706", fontWeight: 800 }}>{data.credits_used ?? 0} credits</span>
                  </div>
                </div>
              </div>
              <div style={{ border: "1px solid #e5e7eb", borderRadius: 18, overflow: "hidden", marginBottom: 24 }}>
                <div style={{ padding: "16px 18px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Performance Report</div>
                    <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>Self-contained BugAudit JMeter report previewed directly in the dashboard.</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button onClick={() => setShowPreview((value) => !value)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 10, background: "white", color: "#374151", fontSize: 12, fontWeight: 700, border: "1px solid #e5e7eb", cursor: "pointer" }}>
                      <Eye size={13} /> {showPreview ? "Hide Preview" : "Show Preview"}
                    </button>
                    <button
                      onClick={() => setShowPreview(true)}
                      style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 14px", borderRadius: 10, background: "#eff6ff", color: "#2563eb", fontSize: 12, fontWeight: 700, border: "1px solid #bfdbfe", cursor: "pointer" }}
                    >
                      <FileText size={13} /> Open Report
                    </button>
                  </div>
                </div>
                {reportLoading && <div style={{ padding: 28, display: "flex", alignItems: "center", gap: 10, color: "#6b7280" }}><Spinner size={18} />Loading report preview...</div>}
                {reportError && <div style={{ padding: 20, color: "#dc2626", fontSize: 13 }}>Report preview error: {reportError}</div>}
                {!reportLoading && !reportError && showPreview && htmlReport && (
                  <iframe title={`performance-report-${runId}`} srcDoc={htmlReport} style={{ width: "100%", height: 560, border: "none", background: "white" }} />
                )}
                {!reportLoading && !reportError && !htmlReport && (
                  <div style={{ padding: 20, color: "#6b7280", fontSize: 12 }}>The run has not produced an HTML report yet.</div>
                )}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => setShowPreview((value) => !value)}
                  style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: 10, background: "#eff6ff", color: "#2563eb", fontSize: 13, fontWeight: 600, border: "1px solid #bfdbfe", cursor: "pointer" }}
                >
                  <Eye size={13} /> {showPreview ? "Hide HTML Preview" : "Show HTML Preview"}
                </button>
                <a href={api.downloadUrl(`/performance/report/pdf/${runId}`)}
                  style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: 10, background: "#fff7ed", color: "#ea580c", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
                  <Download size={13} /> Export View
                </a>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function HtmlReportModal({ title, subtitle, onClose, loadHtml, cacheKey }) {
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadHtmlRef = useRef(loadHtml);

  useEffect(() => {
    loadHtmlRef.current = loadHtml;
  }, [loadHtml]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setHtml("");

    Promise.resolve()
      .then(() => loadHtmlRef.current?.())
      .then((value) => {
        if (!active) return;
        setHtml(value || "");
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Could not load the report");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [cacheKey]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 550, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        style={{ background: "white", borderRadius: 22, width: "min(1180px, calc(100vw - 24px))", maxHeight: "92vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}
      >
        <div style={{ padding: "18px 22px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <FileText size={18} color="#2563eb" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>
              {title || "HTML Report"}
            </div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 3, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>
              {subtitle || "Fetched directly inside the dashboard."}
            </div>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 10, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}>
            <X size={14} />
          </button>
        </div>
        <div style={{ flex: 1, minHeight: 0, background: "#f8fafc" }}>
          {loading ? (
            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: "#64748b", fontSize: 13 }}>
              <Spinner size={18} />
              Loading report...
            </div>
          ) : error ? (
            <div style={{ padding: 24, color: "#b91c1c", fontSize: 13 }}>{error}</div>
          ) : html ? (
            <iframe title={title || "html-report"} srcDoc={html} style={{ width: "100%", height: "100%", minHeight: 620, border: "none", background: "white" }} />
          ) : (
            <div style={{ padding: 24, color: "#64748b", fontSize: 13 }}>The report is empty or not available yet.</div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

//  Scan Toast 
function ScanToast({ message, type = "success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 5000); return () => clearTimeout(t); }, [onClose]);
  const cfg = {
    success: { bg: "#f0fdf4", border: "#bbf7d0", color: "#15803d", icon: CheckCircle },
    error:   { bg: "#fef2f2", border: "#fecaca", color: "#dc2626", icon: AlertTriangle },
    running: { bg: "#fef9c3", border: "#fde68a", color: "#a16207", icon: Clock },
    warning: { bg: "#fff7ed", border: "#fdba74", color: "#c2410c", icon: AlertTriangle },
    info:    { bg: "#eff6ff", border: "#bfdbfe", color: "#2563eb", icon: Bell },
  }[type] ?? { bg: "#eff6ff", border: "#bfdbfe", color: "#2563eb", icon: Shield };
  const Icon = cfg.icon;
  return (
    <motion.div initial={{ opacity: 0, y: 60, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      style={{ position: "fixed", bottom: 28, right: 28, zIndex: 9998, background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 8px 32px rgba(0,0,0,0.12)", minWidth: 300, width: "min(420px, calc(100vw - 32px))", maxWidth: 420 }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: "white", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
        {type === "running" ? <Spinner size={16} color={cfg.color} /> : <Icon size={16} color={cfg.color} />}
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color: cfg.color, flex: 1 }}>{message}</span>
      <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 2 }}><X size={13} /></button>
    </motion.div>
  );
}

//  New Scan Modal 
function NewScanModal({ onClose, onSuccess, defaultEngine = "codescan" }) {
  const [engine, setEngine] = useState(defaultEngine === "security" ? "security" : "codescan");
  const [tab, setTab] = useState("github");
  const [repoUrl, setRepoUrl] = useState("");
  const [zipFile, setZipFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [creditSource, setCreditSource] = useState("personal");
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const fileRef = useRef();
  const { data: walletData } = useFetch("/payment/credits", []);
  const engineMeta = SCAN_ENGINE_META[engine] ?? SCAN_ENGINE_META.codescan;
  const ActiveEngineIcon = engineMeta.icon;
  const scanStages = SCAN_STAGE_MAP[`${engine}:${tab}`] ?? SCAN_STAGE_MAP["codescan:github"];
  const [activeStage, setActiveStage] = useState(scanStages[0]);
  const estimatedCredits = estimateScanCredits(tab, engine, zipFile);
  const personalCredits = getCreditAllocation(walletData, walletData?.scan_credits ?? walletData?.credits ?? 0)[engineMeta.creditBucket] ?? 0;
  const teamWallets = Array.isArray(walletData?.team_wallets) ? walletData.team_wallets : [];
  const activeTeamWallet = teamWallets.find((wallet) => wallet.team_id === selectedTeamId) || teamWallets[0] || null;
  const securityUnlocked = !walletData || hasToolAccess(walletData, "security");
  const availableCredits = creditSource === "team"
    ? Number(activeTeamWallet?.remaining?.[engineMeta.creditBucket] ?? 0)
    : Number(personalCredits ?? 0);
  const hasEnoughCredits = availableCredits >= estimatedCredits;

  useEffect(() => {
    const requestedEngine = defaultEngine === "security" ? "security" : "codescan";
    setEngine(requestedEngine === "security" && !securityUnlocked ? "codescan" : requestedEngine);
  }, [defaultEngine, securityUnlocked]);

  useEffect(() => {
    if (engine === "security" && !securityUnlocked) {
      setEngine("codescan");
    }
  }, [engine, securityUnlocked]);

  useEffect(() => {
    if (!selectedTeamId && teamWallets[0]?.team_id) {
      setSelectedTeamId(teamWallets[0].team_id);
    }
  }, [selectedTeamId, teamWallets]);

  useEffect(() => {
    if (creditSource === "team" && !teamWallets.length) {
      setCreditSource("personal");
    }
  }, [creditSource, teamWallets.length]);

  useEffect(() => {
    setActiveStage(scanStages[0]);
  }, [scanStages]);

  useEffect(() => {
    if (!loading) return;
    let stageIndex = 0;
    setActiveStage(scanStages[stageIndex]);
    const timer = setInterval(() => {
      stageIndex = (stageIndex + 1) % scanStages.length;
      setActiveStage(scanStages[stageIndex]);
    }, 1700);
    return () => clearInterval(timer);
  }, [loading, scanStages]);

  const stagedProgress = loading
    ? tab === "zip"
      ? uploadProgress >= 100
        ? 92
        : Math.max(8, Math.round(uploadProgress * 0.58))
      : 24
    : result
      ? getScanStageMeta(result).progress
      : 0;

  const submit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setUploadProgress(0);

    try {
      if (!hasEnoughCredits) {
        throw new Error(`Not enough ${creditSource === "team" ? "team" : "personal"} ${engineMeta.creditLabel.toLowerCase()}`);
      }

      const creditPayload = {
        engine,
        credit_source: creditSource,
        team_id: creditSource === "team" ? selectedTeamId : null,
      };
      let res;
      if (tab === "github") {
        if (!repoUrl.trim()) throw new Error("Repo URL is required");
        res = await api.post("/scan/github", { repo_url: repoUrl.trim(), ...creditPayload });
      } else {
        if (!zipFile) throw new Error("Please select a zip file");
        res = await api.uploadScanZip(zipFile, setUploadProgress, creditPayload);
        setUploadProgress(100);
      }

      if (res?.status === "failed" || res?.error) throw new Error(res.error ?? "Something went wrong");
      setResult(res);
      setTimeout(() => { onSuccess?.(res); }, 900);
    } catch (e) {
      setError(getScanErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{ background: "white", borderRadius: 22, width: "min(760px, calc(100vw - 24px))", maxHeight: "92vh", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "20px 26px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: engineMeta.gradient, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ActiveEngineIcon size={17} color="white" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Launch New Scan</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>{engineMeta.shortLabel} · choose personal or team credits before launch</div>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><X size={14} /></button>
        </div>
        <div style={{ padding: "22px clamp(18px, 3vw, 28px) 24px", overflowY: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 18 }}>
            {Object.values(SCAN_ENGINE_META).map((option) => {
              const active = option.id === engine;
              const locked = option.id === "security" && !securityUnlocked;
              const OptionIcon = option.icon;
              return (
                <motion.button
                  key={option.id}
                  disabled={locked}
                  onClick={() => {
                    if (locked) return;
                    setEngine(option.id);
                    setError(null);
                    setResult(null);
                  }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    textAlign: "left",
                    padding: "15px 16px",
                    borderRadius: 15,
                    border: `1.5px solid ${active ? option.border : "#e5e7eb"}`,
                    background: active ? option.bg : "white",
                    cursor: locked ? "not-allowed" : "pointer",
                    opacity: locked ? 0.65 : 1,
                    boxShadow: active ? `0 6px 20px ${option.color}12` : "none",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 11, background: active ? option.gradient : option.bg, border: `1px solid ${option.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <OptionIcon size={16} color={active ? "white" : option.color} />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{option.label}</div>
                      <div style={{ fontSize: 10, color: active ? option.color : "#9ca3af", fontWeight: 700 }}>{option.creditLabel}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.55 }}>{option.description}</div>
                  {locked ? <div style={{ fontSize: 10, color: "#b45309", fontWeight: 800, marginTop: 10 }}>Upgrade to {getRequiredPlanName("security")}</div> : null}
                </motion.button>
              );
            })}
          </div>

          <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", marginBottom: 18, padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>Choose the wallet to spend</div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Personal credits stay tied to your billing plan. Team credits stay inside the selected workspace allocation.</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 14 }}>
              <button
                onClick={() => setCreditSource("personal")}
                style={{ borderRadius: 16, border: creditSource === "personal" ? "1px solid #111827" : "1px solid #e5e7eb", background: creditSource === "personal" ? "#111827" : "white", color: creditSource === "personal" ? "white" : "#111827", padding: "15px 16px", textAlign: "left", cursor: "pointer" }}
              >
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.8, marginBottom: 8 }}>Personal Wallet</div>
                <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Sora', sans-serif" }}>{personalCredits.toLocaleString()}</div>
                <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>{engineMeta.creditLabel} available from your own billing plan</div>
              </button>
              <button
                onClick={() => teamWallets.length && setCreditSource("team")}
                disabled={!teamWallets.length}
                style={{ borderRadius: 16, border: creditSource === "team" ? "1px solid #111827" : "1px solid #e5e7eb", background: creditSource === "team" ? "#111827" : "white", color: creditSource === "team" ? "white" : "#111827", padding: "15px 16px", textAlign: "left", cursor: teamWallets.length ? "pointer" : "not-allowed", opacity: teamWallets.length ? 1 : 0.6 }}
              >
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.8, marginBottom: 8 }}>Team Wallet</div>
                <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Sora', sans-serif" }}>{Number(activeTeamWallet?.remaining?.[engineMeta.creditBucket] ?? 0).toLocaleString()}</div>
                <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>{teamWallets.length ? `${activeTeamWallet?.team_name || "Select a team"} • shared team credits` : "Join a team to unlock team credits"}</div>
              </button>
            </div>
            {creditSource === "team" && teamWallets.length ? (
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 12, alignItems: "center" }}>
                <DropdownComponent
                  title=""
                  options={teamWallets.map((wallet) => ({
                    id: wallet.team_id,
                    label: wallet.team_name,
                    description: wallet.role === "admin" ? "Admin wallet" : "Member allocation",
                    badge: String(wallet.role || "team").toUpperCase(),
                  }))}
                  value={selectedTeamId}
                  placeholder="Select team wallet"
                  currentSelectionLabel="Shared team credits"
                  descriptionText="Use the same team wallet selector everywhere BugAudit routes shared work."
                  searchPlaceholder="Search team wallets..."
                  emptyTitle="No team wallet available"
                  emptyBody="Join or create a team workspace to unlock shared credits."
                  onSelect={(option) => setSelectedTeamId(String(option.id))}
                />
                <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>{Number(activeTeamWallet?.remaining?.[engineMeta.creditBucket] ?? 0).toLocaleString()} available</div>
              </div>
            ) : null}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 22 }}>
            <div style={{ borderRadius: 14, padding: "12px 14px", background: engineMeta.bg, border: `1px solid ${engineMeta.border}` }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Selected Balance</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: engineMeta.color, fontFamily: "'Sora', sans-serif" }}>{Number(availableCredits ?? 0).toLocaleString()}</div>
              <div style={{ fontSize: 11, color: engineMeta.color, fontWeight: 700 }}>{creditSource === "team" ? "Team credits" : "Personal credits"}</div>
            </div>
            <div style={{ borderRadius: 14, padding: "12px 14px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Estimated Cost</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{estimatedCredits}</div>
              <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>{tab === "github" ? "Calculated before launch" : "Updates with package size"}</div>
            </div>
            <div style={{ borderRadius: 14, padding: "12px 14px", background: creditSource === "team" ? "#ecfeff" : "#fefce8", border: `1px solid ${creditSource === "team" ? "#a5f3fc" : "#fde68a"}` }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Launch Mode</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: creditSource === "team" ? "#0f766e" : "#a16207", fontFamily: "'Sora', sans-serif" }}>{creditSource === "team" ? "Team-linked report" : "Personal report"}</div>
              <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>{creditSource === "team" ? "Visible in the selected workspace" : "Private to your personal dashboard history"}</div>
            </div>
          </div>

          <div style={{ display: "flex", background: "#f9fafb", borderRadius: 12, padding: 4, marginBottom: 22, border: "1px solid #e5e7eb", gap: 4 }}>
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
                  style={{ width: "100%", border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "10px 14px 10px 34px", fontSize: 13, color: "#111827", outline: "none", boxSizing: "border-box", background: "#fafafa", fontFamily: "'Manrope', sans-serif" }}
                  onKeyDown={e => e.key === "Enter" && submit()} />
              </div>
              <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>Paste a repository URL and BugAudit will run the {engineMeta.label.toLowerCase()} immediately using your reserved balance.</div>
            </div>
          )}
          {tab === "zip" && (
            <div style={{ marginBottom: 20 }}>
              <div onClick={() => !loading && fileRef.current?.click()}
                style={{ border: `2px dashed ${zipFile ? "#2563eb" : "#e5e7eb"}`, borderRadius: 16, padding: "36px 20px", textAlign: "center", cursor: loading ? "default" : "pointer", background: zipFile ? "#eff6ff" : "#f9fafb", transition: "all 0.2s" }}>
                <input ref={fileRef} type="file" accept=".zip" style={{ display: "none" }} onChange={e => { setZipFile(e.target.files?.[0] ?? null); setError(null); }} />
                <Upload size={24} color={zipFile ? "#2563eb" : "#9ca3af"} style={{ margin: "0 auto 10px" }} />
                <div style={{ fontSize: 13, color: zipFile ? "#2563eb" : "#6b7280", fontWeight: 600, marginBottom: 3 }}>{zipFile ? zipFile.name : "Click to select a .zip file"}</div>
                {zipFile && <div style={{ fontSize: 11, color: "#9ca3af" }}>{(zipFile.size / (1024 * 1024)).toFixed(2)} MB · streamed in chunks · {engineMeta.creditLabel} scale with package size</div>}
                {!zipFile && <div style={{ fontSize: 11, color: "#9ca3af" }}>Large archives are accepted and streamed into a background scan workspace automatically.</div>}
              </div>
              {loading && uploadProgress > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6b7280", marginBottom: 5 }}>
                    <span>Package intake progress</span><span>{uploadProgress}%</span>
                  </div>
                  <div style={{ height: 5, background: "#e5e7eb", borderRadius: 4 }}>
                    <motion.div animate={{ width: `${uploadProgress}%` }} style={{ height: "100%", background: "linear-gradient(90deg, #2563eb, #0891b2)", borderRadius: 4 }} />
                  </div>
                </div>
              )}
            </div>
          )}
          <div style={{ marginBottom: 16, background: "linear-gradient(135deg, #eff6ff, #f8fafc)", border: "1px solid #bfdbfe", borderRadius: 14, padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#1d4ed8", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  {loading ? activeStage : "Progress-aware intake"}
                </div>
                <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>
                  {loading
                    ? tab === "zip" && uploadProgress < 100
                      ? "Your archive is uploading now. BugAudit will queue extraction and scanning automatically after intake."
                      : "The run is being queued and processed in the background so the dashboard stays responsive."
                    : "BugAudit keeps large uploads moving with chunked intake, staged processing, and background execution."}
                </div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#111827" }}>{stagedProgress}%</div>
            </div>
            <div style={{ marginTop: 12, height: 8, borderRadius: 999, background: "#dbeafe", overflow: "hidden" }}>
              <motion.div animate={{ width: `${stagedProgress}%` }} style={{ height: "100%", background: "linear-gradient(90deg, #2563eb, #0891b2)", borderRadius: 999 }} />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              {["Queued", "Initializing", "Scanning", "Analyzing", "Generating Results"].map((stage) => (
                <span key={stage} style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase", color: "#64748b", background: "white", border: "1px solid #dbeafe", borderRadius: 999, padding: "5px 9px" }}>
                  {stage}
                </span>
              ))}
            </div>
          </div>
          {loading && (
            <div style={{ marginBottom: 16, background: "linear-gradient(135deg, #eff6ff, #f8fafc)", border: "1px solid #bfdbfe", borderRadius: 14, padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 11, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
                  <Spinner size={16} />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#1d4ed8", letterSpacing: "0.04em", textTransform: "uppercase" }}>BugAudit Engine Live</div>
                  <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{activeStage}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 8 }}>
                {scanStages.map((stage) => (
                  <div key={stage} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 10, background: activeStage === stage ? "white" : "rgba(255,255,255,0.5)", border: `1px solid ${activeStage === stage ? "#bfdbfe" : "rgba(191,219,254,0.35)"}` }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: activeStage === stage ? "#2563eb" : "#cbd5e1", flexShrink: 0 }} />
                    <span style={{ fontSize: 11, color: activeStage === stage ? "#1e3a8a" : "#64748b", fontWeight: activeStage === stage ? 700 : 500 }}>{stage}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {error && (
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
              <AlertTriangle size={13} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 13, color: "#dc2626", lineHeight: 1.6 }}>{error}</span>
            </div>
          )}
          {result && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "14px 16px", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <CheckCircle size={15} color="#16a34a" />
                <span style={{ fontSize: 13, fontWeight: 700, color: "#15803d" }}>
                  {result.status === "completed" ? "Scan completed successfully" : "Scan started successfully"}
                </span>
              </div>
              <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#6b7280" }}>
                <span>Saved as <span style={{ color: "#111827", fontWeight: 700 }}>{result.display_name || (tab === "github" ? deriveRepoName(repoUrl) : zipFile?.name) || "New audit"}</span></span>
                {result.credits_used != null && <span style={{ display: "flex", alignItems: "center", gap: 4 }}><ZapIcon size={11} color="#d97706" />{result.credits_used} credits used</span>}
              </div>
            </motion.div>
          )}
          {!loading && !hasEnoughCredits && (
            <div style={{ display: "flex", gap: 8, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: "10px 14px", marginBottom: 16 }}>
              <Lock size={13} color="#d97706" style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 13, color: "#b45309" }}>This {engineMeta.label.toLowerCase()} needs {estimatedCredits} {engineMeta.creditLabel.toLowerCase()}, but only {Number(availableCredits ?? 0).toLocaleString()} are available in the selected {creditSource === "team" ? "team" : "personal"} wallet.</span>
            </div>
          )}
          <button onClick={submit} disabled={loading || !hasEnoughCredits || (creditSource === "team" && !selectedTeamId)}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "13px 0", borderRadius: 11, background: loading ? "#e5e7eb" : result ? "#16a34a" : "#111827", border: "none", color: loading ? "#9ca3af" : "white", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "'Manrope', sans-serif", transition: "background 0.3s" }}>
            {loading ? (
              <><Spinner size={14} color="#9ca3af" /> {activeStage}</>
            ) : result ? (
              <><CheckCircle size={14} /> Opening scan history...</>
            ) : !hasEnoughCredits ? (
              <><Lock size={15} /> Allocate More {engineMeta.creditLabel}</>
            ) : (
              <><ActiveEngineIcon size={15} /> {tab === "github" ? `Run ${engineMeta.label}` : `Upload For ${engineMeta.label}`} · {creditSource === "team" ? "Team Wallet" : "Personal Wallet"}</>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ScanDetailModal({ runId, onClose, currentUser, onIssueAssigned }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReportPreview, setShowReportPreview] = useState(true);
  const [reportPreviewHtml, setReportPreviewHtml] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [teamContext, setTeamContext] = useState(null);
  const [assignBusyKey, setAssignBusyKey] = useState("");
  const [assignmentDrafts, setAssignmentDrafts] = useState({});
  const pollRef = useRef(null);

  const fetchDetail = useCallback(async () => {
    if (pollRef.current) clearTimeout(pollRef.current);

    try {
      const res = await api.get(`/scan/${runId}`);
      setData(res);
      setError(null);
      setLoading(false);

      if (isLiveScanStatus(res?.status) || isLiveScanStatus(res?.progress_stage)) {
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

  useEffect(() => {
    setShowReportPreview(true);
    setReportPreviewHtml("");
    setReportError(null);
    setReportLoading(false);
    setAssignmentDrafts({});
  }, [runId]);

  const result = data?.result ?? {};
  const summary = getScanSummary(result);
  const issues = getScanIssues(result);
  const displayName = getScanDisplayName(data ?? {});
  const sourceContext = getScanSourceContext(data ?? {});
  const engineMeta = getScanEngineMeta(data ?? {});
  const EngineIcon = engineMeta.icon;
  const criticalIssues = issues.filter((issue) => {
    const severity = (issue?.severity ?? issue?.type ?? "").toUpperCase();
    return severity === "CRITICAL" || severity === "BLOCKER";
  });
  const reportMeta = getScanReportMeta(result);
  const stageMeta = getScanStageMeta(data ?? {});
  const severityColor = { BLOCKER: "#dc2626", CRITICAL: "#ea580c", MAJOR: "#d97706", MINOR: "#2563eb", INFO: "#6b7280" };
  const issueAssignments = useMemo(() => {
    const list = Array.isArray(data?.issue_assignments) ? data.issue_assignments : [];
    return list.reduce((acc, item) => {
      if (item?.issue_key) acc[item.issue_key] = item;
      return acc;
    }, {});
  }, [data?.issue_assignments]);
  const isTeamAdmin = Boolean(data?.team_id && currentUser?.id && String(currentUser.id) === String(data?.team_admin_user_id || ""));
  const developers = useMemo(() => {
    const members = teamContext?.team?.members ?? [];
    return members.filter((member) => member.id && member.team_role !== "admin");
  }, [teamContext]);
  const recommendedDeveloperId = useMemo(() => {
    const report = (teamContext?.team?.reports ?? []).find((item) => item.run_id === runId);
    return report?.recommended_developer_id || developers[0]?.id || "";
  }, [developers, runId, teamContext]);

  useEffect(() => {
    if (!data?.team_id) {
      setTeamContext(null);
      return;
    }
    api.get(`/team/dashboard?team_id=${encodeURIComponent(data.team_id)}`)
      .then(setTeamContext)
      .catch(() => setTeamContext(null));
  }, [data?.team_id]);

  useEffect(() => {
    if (!showReportPreview || !reportMeta.available || reportPreviewHtml) return;

    let cancelled = false;
    setReportLoading(true);
    setReportError(null);

    getScanReportHtml(result)
      .then((html) => {
        if (!cancelled) setReportPreviewHtml(html);
      })
      .catch((reportFetchError) => {
        if (!cancelled) setReportError(getScanErrorMessage(reportFetchError));
      })
      .finally(() => {
        if (!cancelled) setReportLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reportMeta.available, reportPreviewHtml, result, showReportPreview]);

  useEffect(() => {
    if (!isTeamAdmin || !recommendedDeveloperId || !issues.length) return;
    setAssignmentDrafts((prev) => {
      const next = { ...prev };
      let changed = false;
      issues.forEach((issue, index) => {
        const issueKey = buildIssueAssignmentKey(issue, index);
        if (!next[issueKey] && !issueAssignments[issueKey]?.developer_id) {
          next[issueKey] = recommendedDeveloperId;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [developers.length, isTeamAdmin, issueAssignments, issues, recommendedDeveloperId]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        style={{ background: "white", borderRadius: 22, width: "100%", maxWidth: 1420, maxHeight: "94vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        <div style={{ padding: "20px 26px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: engineMeta.gradient, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <EngineIcon size={17} color="white" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{engineMeta.label} Detail</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>{data ? getScanRunLabel(data) : "Loading audit summary..."}</div>
          </div>
          {data?.status && <StatusPill status={data.status} />}
          {stageMeta.active && <Spinner size={16} color="#ca8a04" />}
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><X size={14} /></button>
        </div>

        <div style={{ overflowY: "auto", flex: 1, padding: 26 }}>
          {loading && <div style={{ display: "flex", justifyContent: "center", padding: 56 }}><Spinner size={32} /></div>}
          {error && !loading && <div style={{ color: "#dc2626", fontSize: 13, padding: 24 }}>Error loading scan: {error}</div>}
          {data && !loading && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 1, background: "#f3f4f6", borderRadius: 14, overflow: "hidden", marginBottom: 22 }}>
                {[
                  { label: "Audit Label", val: <span style={{ fontSize: 11 }}>{getScanRunLabel(data)}</span> },
                  { label: "Source", val: <div><div style={{ fontSize: 12, fontWeight: 700, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{displayName}</div><div style={{ fontSize: 11, color: "#9ca3af", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sourceContext}</div></div> },
                  { label: "Engine", val: <span style={{ fontSize: 12, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: engineMeta.bg, color: engineMeta.color, border: `1px solid ${engineMeta.border}` }}>{engineMeta.label}</span> },
                  { label: "Type", val: <span style={{ fontSize: 12, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: data.type === "github" ? "#eff6ff" : "#f5f3ff", color: data.type === "github" ? "#2563eb" : "#7c3aed" }}>{data.type === "github" ? "GitHub" : "ZIP"}</span> },
                  { label: "Credits Used", val: data.credits_used != null ? <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 700, color: "#d97706" }}><ZapIcon size={12} />{data.credits_used}</span> : "-" },
                  { label: "Status", val: <StatusPill status={data.status} /> },
                  { label: "Started", val: data.started_at ? new Date(data.started_at).toLocaleString() : "-" },
                  { label: "Finished", val: data.finished_at ? new Date(data.finished_at).toLocaleString() : data.status === "running" ? "In progress" : "-" },
                ].map((item) => (
                  <div key={item.label} style={{ background: "white", padding: "14px 18px" }}>
                    <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", marginBottom: 5, fontWeight: 600 }}>{item.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#111827" }}>{item.val}</div>
                  </div>
                ))}
              </div>

              {stageMeta.active && (
                <div style={{ background: "#fef9c3", border: "1px solid #fde68a", borderRadius: 12, padding: "14px 18px", marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Spinner size={18} color="#ca8a04" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#92400e" }}>{stageMeta.label}</div>
                    <div style={{ fontSize: 11, color: "#a16207" }}>{stageMeta.detail}</div>
                  </div>
                </div>
                  <div style={{ marginTop: 12 }}>
                    <div style={{ height: 9, borderRadius: 999, background: "rgba(202,138,4,0.16)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${stageMeta.progress}%`, borderRadius: 999, background: "linear-gradient(90deg, #f59e0b, #ca8a04)", transition: "width 220ms ease" }} />
                    </div>
                    <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", gap: 12, fontSize: 11, color: "#a16207" }}>
                      <span>Results refresh automatically every 4 seconds.</span>
                      <span>{stageMeta.progress}%</span>
                    </div>
                  </div>
                </div>
              )}

              {["failed", "error"].includes((data.status ?? "").toLowerCase()) && (
                <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: "16px 18px", marginBottom: 20 }}>
                  <AlertTriangle size={18} color="#dc2626" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#b91c1c" }}>Scan failed</div>
                    <div style={{ fontSize: 11, color: "#7f1d1d" }}>{data.error ?? "Something went wrong while generating the report."}</div>
                  </div>
                </div>
              )}

              {reportMeta.available && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ background: "linear-gradient(135deg, #0f172a, #1e293b)", borderRadius: 16, padding: "18px 20px", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #6366f1, #2563eb, #0891b2)" }} />
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <FileText size={16} color="#818cf8" />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "white", fontFamily: "'Sora', sans-serif", marginBottom: 2 }}>{engineMeta.reportLabel}</div>
                          <div style={{ fontSize: 11, color: "#64748b" }}>The full BugAudit HTML file is embedded first so the report is immediately visible before the issue ledger.</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <motion.button onClick={() => setShowReportPreview((v) => !v)} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                          style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 10, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#e2e8f0", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                          <FileText size={12} /> {showReportPreview ? "Hide Report" : "Show Report"}
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {showReportPreview && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} style={{ border: "1px solid #e5e7eb", borderRadius: 16, overflow: "hidden", background: "#f8fafc", marginTop: 10 }}>
                      {reportLoading ? (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, minHeight: 240 }}>
                          <Spinner size={20} />
                          <span style={{ fontSize: 13, color: "#6b7280" }}>Loading full report...</span>
                        </div>
                      ) : reportError ? (
                        <div style={{ padding: 18, color: "#dc2626", fontSize: 13 }}>{reportError}</div>
                      ) : (
                        <iframe
                          title={`report-${runId}`}
                          srcDoc={reportPreviewHtml}
                          style={{ width: "100%", height: "68vh", minHeight: 720, border: "none", background: "white" }}
                        />
                      )}
                    </motion.div>
                  )}
                </div>
              )}
              {reportError && !showReportPreview && (
                <div style={{ marginBottom: 18, color: "#dc2626", fontSize: 13 }}>{reportError}</div>
              )}

              {issues.length > 0 && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 14 }}>
                    {[
                      { label: "Total Issues", value: summary.issues_total ?? issues.length, color: "#111827", bg: "#f8fafc" },
                      { label: "Critical", value: summary.critical_issues ?? criticalIssues.length, color: "#dc2626", bg: "#fef2f2" },
                      { label: "Major", value: summary.major_issues ?? issues.filter((issue) => (issue?.severity ?? "").toUpperCase() === "MAJOR").length, color: "#d97706", bg: "#fffbeb" },
                      { label: "Risk Level", value: (summary.risk_level ?? "LOW").toUpperCase(), color: "#2563eb", bg: "#eff6ff" },
                    ].map((item) => (
                      <div key={item.label} style={{ padding: "14px 16px", borderRadius: 12, background: item.bg, border: "1px solid rgba(148,163,184,0.12)" }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 5 }}>{item.label}</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: item.color, fontFamily: "'Sora', sans-serif" }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                  {data?.team_id && (
                    <div style={{ marginBottom: 14, borderRadius: 14, border: "1px solid #e5e7eb", background: "#fcfcff", padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#111827" }}>Collaboration lane</div>
                        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                          {isTeamAdmin ? "Assign developers issue by issue from this report. The whole report is no longer routed to one person." : "This report belongs to a team workspace. Any issue assignments made by the admin will appear directly here."}
                        </div>
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#7c3aed", background: "#f5f3ff", borderRadius: 999, padding: "6px 10px" }}>
                        {Object.keys(issueAssignments).length} issue assignment{Object.keys(issueAssignments).length === 1 ? "" : "s"}
                      </div>
                    </div>
                  )}
                  {criticalIssues.length > 0 && (
                    <div style={{ marginBottom: 14, border: "1px solid #fecaca", background: "#fff7f7", borderRadius: 12, padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                        <AlertTriangle size={15} color="#dc2626" />
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#b91c1c", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                          Critical Findings Requiring Immediate Attention
                        </div>
                      </div>
                      <div style={{ display: "grid", gap: 8 }}>
                        {criticalIssues.slice(0, 5).map((issue, index) => (
                          <div key={`critical-${index}`} style={{ padding: "10px 12px", borderRadius: 10, background: "white", border: "1px solid #fee2e2" }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", marginBottom: 4 }}>
                              {issue.message ?? issue.description ?? "Critical issue"}
                            </div>
                            <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "monospace" }}>
                              {issue.component ?? "unknown"}{issue.line ? `:${issue.line}` : ""}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                    <Bug size={14} color="#dc2626" />
                    Issues Found <span style={{ fontSize: 11, fontWeight: 600, background: "#fee2e2", color: "#dc2626", padding: "1px 8px", borderRadius: 10 }}>{issues.length}</span>
                  </div>
                  <div style={{ border: "1px solid #f3f4f6", borderRadius: 14, overflow: "hidden" }}>
                    {issues.map((issue, index) => {
                      const severity = issue.severity ?? issue.type ?? "INFO";
                      const color = severityColor[severity] ?? "#6b7280";
                      const issueKey = buildIssueAssignmentKey(issue, index);
                      const assignment = issueAssignments[issueKey];
                      return (
                        <div key={`${severity}-${index}`} style={{ padding: "14px 16px", borderBottom: index < issues.length - 1 ? "1px solid #f9fafb" : "none", display: "flex", gap: 12, alignItems: "flex-start" }}>
                          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 5, background: `${color}15`, color, flexShrink: 0, marginTop: 2 }}>{severity}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, color: "#111827", fontWeight: 500, marginBottom: 2 }}>{issue.message ?? issue.description ?? "No description provided"}</div>
                            {(issue.component || issue.line) && (
                              <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {issue.component ?? "unknown"}{issue.line ? `:${issue.line}` : ""}
                              </div>
                            )}
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                {assignment ? (
                                  <span style={{ fontSize: 11, fontWeight: 700, color: "#1d4ed8", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 999, padding: "5px 10px" }}>
                                    Assigned to {assignment.developer_name}
                                  </span>
                                ) : (
                                  <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 999, padding: "5px 10px" }}>
                                    No developer assigned yet
                                  </span>
                                )}
                                {isTeamAdmin && !assignment && recommendedDeveloperId ? (
                                  <span style={{ fontSize: 11, fontWeight: 700, color: "#166534", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 999, padding: "5px 10px" }}>
                                    Suggested next: {developers.find((developer) => developer.id === recommendedDeveloperId)?.name || "Recommended developer"}
                                  </span>
                                ) : null}
                              </div>
                              {isTeamAdmin ? (
                                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                                  <div style={{ minWidth: 240, flex: "1 1 260px" }}>
                                    <DropdownComponent
                                      title=""
                                      options={developers.map((developer) => ({
                                        id: developer.id,
                                        label: developer.name || developer.email || "Developer",
                                        description: developer.email || "Workspace developer",
                                        badge: "DEV",
                                      }))}
                                      value={assignmentDrafts[issueKey] ?? assignment?.developer_id ?? ""}
                                      placeholder="Select developer"
                                      currentSelectionLabel="Issue assignee"
                                      descriptionText="Route this issue to the right developer without leaving the report."
                                      searchPlaceholder="Search developers..."
                                      emptyTitle="No developer found"
                                      emptyBody="Try another name or invite the developer into this workspace first."
                                      menuMode="fixed"
                                      menuMaxHeight={320}
                                      onSelect={(option) => {
                                        setAssignmentDrafts((prev) => ({ ...prev, [issueKey]: String(option.id) }));
                                      }}
                                    />
                                  </div>
                                  <button
                                    onClick={async () => {
                                      const developerId = assignmentDrafts[issueKey] ?? assignment?.developer_id ?? "";
                                      if (!developerId) return;
                                      try {
                                        setAssignBusyKey(issueKey);
                                        await api.post(`/team/reports/${runId}/issues/assign`, {
                                          team_id: data?.team_id,
                                          developer_id: developerId,
                                          issue_key: issueKey,
                                          issue_title: issue.message ?? issue.description ?? "Assigned issue",
                                          issue_path: issue.component ?? "",
                                          issue_line: issue.line ?? null,
                                        });
                                        await fetchDetail();
                                        await onIssueAssigned?.();
                                      } catch (assignError) {
                                        setError(getScanErrorMessage(assignError));
                                      } finally {
                                        setAssignBusyKey("");
                                      }
                                    }}
                                    disabled={assignBusyKey === issueKey || !(assignmentDrafts[issueKey] ?? assignment?.developer_id)}
                                    style={{ borderRadius: 10, border: "none", background: "#111827", color: "white", padding: "10px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                                  >
                                    {assignBusyKey === issueKey ? "Assigning..." : "Assign Developer"}
                                  </button>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {issues.length === 0 && data.status === "completed" && (
                <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "16px 18px", marginBottom: 20 }}>
                  <CheckCircle size={20} color="#16a34a" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#15803d" }}>No issues found</div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>This scan completed without reported issues.</div>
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

function ScanHistoryPage({ onNewScan, onRefreshCredits, currentUser }) {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedScan, setSelectedScan] = useState(null);
  const [query, setQuery] = useState("");
  const pollRef = useRef(null);

  const fetchHistory = useCallback(async () => {
    if (pollRef.current) clearTimeout(pollRef.current);

    try {
      const res = await api.get("/scan/history");
      const list = Array.isArray(res) ? res : (res?.scans ?? res?.history ?? []);
      setScans(list);
      setError(null);
      setLoading(false);

      const hasRunning = list.some((scan) => (scan.status ?? "").toLowerCase() === "running");
      if (hasRunning) {
        pollRef.current = setTimeout(fetchHistory, 4000);
      }
    } catch (e) {
      setError(getScanErrorMessage(e));
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    return () => { if (pollRef.current) clearTimeout(pollRef.current); };
  }, [fetchHistory]);

  useEffect(() => {
    const hasFinishedScan = scans.some((scan) => ["completed", "failed", "error"].includes((scan.status ?? "").toLowerCase()));
    if (hasFinishedScan) {
      onRefreshCredits?.();
    }
  }, [onRefreshCredits, scans]);

  const codeScans = scans.filter((scan) => getScanEngine(scan) === "codescan");
  const total = codeScans.length;
  const completed = codeScans.filter((scan) => (scan.status ?? "").toLowerCase() === "completed").length;
  const failed = codeScans.filter((scan) => ["failed", "error"].includes((scan.status ?? "").toLowerCase())).length;
  const running = codeScans.filter((scan) => isLiveScanStatus(scan?.status) || isLiveScanStatus(scan?.progress_stage)).length;
  const totalCredits = codeScans.reduce((sum, scan) => sum + (scan.credits_used ?? 0), 0);
  const filteredScans = codeScans.filter((scan) => getScanSearchText(scan).includes(query.trim().toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {selectedScan && <ScanDetailModal runId={selectedScan} currentUser={currentUser} onClose={() => setSelectedScan(null)} />}
      </AnimatePresence>

      <div style={{ ...dashboardStatGridStyle, marginBottom: 24 }}>
        <StatCard label="Code Scans" value={loading ? null : total} loading={loading} icon={Shield} color="#2563eb" sparkData={[1, 2, 3, 4, 3, 5, 4, 6]} sub="SonarQube pipeline" />
        <StatCard label="Completed" value={loading ? null : completed} loading={loading} icon={CheckCircle} color="#16a34a" trendPct={4} trendUp sub="vs last period" />
        <StatCard label="Failed" value={loading ? null : failed} loading={loading} icon={AlertTriangle} color="#dc2626" sub="Needs attention" />
        <StatCard label="Credits Spent" value={loading ? null : totalCredits.toLocaleString()} loading={loading} icon={ZapIcon} color="#d97706" sub="Across all scans" />
      </div>

      <Card>
        <CardHeader title="Code Scan History" sub="Recent SonarQube-backed GitHub and ZIP scans"
          right={<>
            {running > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#fef9c3", border: "1px solid #fde68a", borderRadius: 8, padding: "5px 12px" }}>
                <Spinner size={12} color="#ca8a04" />
                <span style={{ fontSize: 11, color: "#a16207", fontWeight: 600 }}>Auto-refreshing {running} active</span>
              </div>
            )}
            <ActionBtn onClick={fetchHistory} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
            <ActionBtn onClick={onNewScan} icon={Plus} variant="primary">New Scan</ActionBtn>
          </>} />

        <div style={{ padding: "16px 22px", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Search size={15} color="#2563eb" />
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search code scans by package, repository, engine, or status"
                style={{ ...inputStyle, background: "white" }}
              />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#2563eb", background: "#eff6ff", border: "1px solid #bfdbfe", padding: "4px 10px", borderRadius: 999 }}>
              {filteredScans.length} visible
            </span>
            <span style={{ fontSize: 11, color: "#9ca3af" }}>Security audits now live in their own dedicated workspace.</span>
          </div>
        </div>

        {error && <div style={{ color: "#dc2626", fontSize: 13, padding: 24, display: "flex", gap: 8 }}><AlertTriangle size={14} />{error}</div>}
        {!error && (
          <DataTable
            cols={["Scan", "Source", "Type", "Status", "Credits Used", "Started", "Finished", "Action"]}
            loading={loading}
            emptyTitle="No scans yet - run your first scan!"
            rows={filteredScans.map((scan) => [
              <div style={{ minWidth: 190 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getScanRunLabel(scan)}</div>
                <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{getScanEngineMeta(scan).label}</div>
              </div>,
              <div style={{ minWidth: 180 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{getScanDisplayName(scan)}</div>
                <div style={{ fontSize: 11, color: "#9ca3af", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{getScanSourceContext(scan)}</div>
              </div>,
              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: scan.type === "github" ? "#eff6ff" : "#f5f3ff", color: scan.type === "github" ? "#2563eb" : "#7c3aed" }}>
                {scan.type === "github" ? "GitHub" : "ZIP"}
              </span>,
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <StatusPill status={scan.status} />
                {(scan.status ?? "").toLowerCase() === "running" && <Spinner size={12} color="#ca8a04" />}
              </div>,
              scan.credits_used != null ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "#d97706" }}><ZapIcon size={11} />{scan.credits_used}</span> : "-",
              renderCompactDateTime(scan.started_at),
              scan.finished_at ? renderCompactDateTime(scan.finished_at) : (scan.status === "running" ? <span style={{ fontSize: 11, color: "#ca8a04" }}>In progress...</span> : "-"),
              <ActionBtn
                onClick={() => setSelectedScan(scan.run_id)}
                icon={Eye}
                variant={getScanReportMeta(scan.result ?? {}).available ? "blue" : "success"}
                size="xs"
              >
                {getScanReportMeta(scan.result ?? {}).available ? "Report" : "Analysis"}
              </ActionBtn>,
            ])}
          />
        )}
      </Card>
    </motion.div>
  );
}

function SecurityPage({ onNewAudit, onRefreshCredits, currentUser }) {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedScan, setSelectedScan] = useState(null);
  const [query, setQuery] = useState("");
  const pollRef = useRef(null);

  const fetchSecurityScans = useCallback(async () => {
    if (pollRef.current) clearTimeout(pollRef.current);

    try {
      const res = await api.get("/scan/history");
      const list = Array.isArray(res) ? res : (res?.scans ?? res?.history ?? []);
      const securityScans = list.filter((scan) => getScanEngine(scan) === "security");
      const enriched = await Promise.all(
        securityScans.map(async (scan) => {
          if ((scan.status ?? "").toLowerCase() !== "completed") return scan;
          try {
            const detail = await api.get(`/scan/${scan.run_id}`);
            return { ...scan, result: detail?.result ?? scan.result ?? {} };
          } catch {
            return scan;
          }
        })
      );

      setScans(enriched);
      setError(null);
      setLoading(false);

      const hasRunning = enriched.some((scan) => isLiveScanStatus(scan?.status) || isLiveScanStatus(scan?.progress_stage));
      if (hasRunning) {
        pollRef.current = setTimeout(() => {
          fetchSecurityScans();
        }, 4000);
      }
    } catch (e) {
      setError(getScanErrorMessage(e));
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSecurityScans();
    return () => { if (pollRef.current) clearTimeout(pollRef.current); };
  }, [fetchSecurityScans]);

  useEffect(() => {
    const hasFinishedScan = scans.some((scan) => ["completed", "failed", "error"].includes((scan.status ?? "").toLowerCase()));
    if (hasFinishedScan) onRefreshCredits?.();
  }, [onRefreshCredits, scans]);

  const completedScans = scans.filter((scan) => (scan.status ?? "").toLowerCase() === "completed");
  const running = scans.filter((scan) => isLiveScanStatus(scan?.status) || isLiveScanStatus(scan?.progress_stage)).length;
  const totalCredits = scans.reduce((sum, scan) => sum + Number(scan.credits_used ?? 0), 0);
  const avgScoreRaw = completedScans.map((scan) => getSecurityScore(scan.result ?? {})).filter((score) => score !== null);
  const avgScore = avgScoreRaw.length ? Math.round(avgScoreRaw.reduce((sum, score) => sum + score, 0) / avgScoreRaw.length) : null;
  const totalCritical = completedScans.reduce((sum, scan) => sum + Number(getScanSummary(scan.result ?? {}).critical_issues ?? 0), 0);
  const totalIssues = completedScans.reduce((sum, scan) => {
    const summary = getScanSummary(scan.result ?? {});
    return sum + Number(summary?.issues_total ?? getScanIssues(scan.result ?? {}).length ?? 0);
  }, 0);
  const filteredScans = scans.filter((scan) => getScanSearchText(scan).includes(query.trim().toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {selectedScan && <ScanDetailModal runId={selectedScan} currentUser={currentUser} onClose={() => setSelectedScan(null)} />}
      </AnimatePresence>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 40, height: 40, borderRadius: 13, background: "linear-gradient(135deg, #16a34a, #0f766e)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(22,163,74,0.22)" }}>
              <ScanLine size={18} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0, letterSpacing: "-0.02em" }}>Security Workspace</h1>
              <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, marginTop: 2 }}>Snyk and OSV.dev audit dependency manifests from every GitHub repo or ZIP package you submit.</div>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <ActionBtn onClick={fetchSecurityScans} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
          <ActionBtn onClick={onNewAudit} icon={Plus} variant="primary">New Security Audit</ActionBtn>
        </div>
      </div>

      <div style={{ ...dashboardStatGridStyle, marginBottom: 24 }}>
        <StatCard label="Audits Run" value={loading ? null : scans.length} loading={loading} icon={ScanLine} color="#16a34a" sub="Security-only workflow" />
        <StatCard label="Avg Score" value={loading ? null : avgScore !== null ? `${avgScore}/100` : "-"} loading={loading} icon={Shield} color="#0891b2" sub="Completed audits" />
        <StatCard label="Critical Findings" value={loading ? null : totalCritical} loading={loading} icon={AlertTriangle} color="#dc2626" sub="Immediate remediation" />
        <StatCard label="Security Credits Used" value={loading ? null : totalCredits.toLocaleString()} loading={loading} icon={ZapIcon} color="#d97706" sub="Reserved security bucket" />
      </div>

      <div style={{ ...dashboardRailGridStyle, marginBottom: 24 }}>
        <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "18px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{ width: 34, height: 34, borderRadius: 11, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={15} color="#16a34a" />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Engine Coverage</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Snyk provides CLI dependency analysis while OSV.dev cross-checks the same manifests against its public advisory database.</div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            {[
              { label: "Dependency CVEs", color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
              { label: "Snyk Findings", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
              { label: "OSV Matches", color: "#0f766e", bg: "#ecfeff", border: "#a5f3fc" },
              { label: "Fix Versions", color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
            ].map((item) => (
              <div key={item.label} style={{ borderRadius: 12, padding: "12px 14px", background: item.bg, border: `1px solid ${item.border}` }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: item.color }}>{item.label}</div>
                <div style={{ fontSize: 10, color: "#64748b", marginTop: 4 }}>Included in the generated BugAudit HTML report.</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "linear-gradient(135deg, #0f172a, #1e293b)", borderRadius: 18, padding: "18px 20px", color: "white", boxShadow: "0 10px 30px rgba(15,23,42,0.18)" }}>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 10 }}>Workspace Signal</div>
          <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>{loading ? "-" : totalIssues}</div>
          <div style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.6 }}>Total security findings across completed audits. Open any row below to inspect the full report, issue ledger, and tool output without leaving the dashboard.</div>
          {running > 0 && (
            <div style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", padding: "7px 12px", borderRadius: 999 }}>
              <Spinner size={12} color="#facc15" />
              <span style={{ fontSize: 11, color: "#e2e8f0", fontWeight: 700 }}>{running} active audit{running !== 1 ? "s" : ""}</span>
            </div>
          )}
        </div>
      </div>

      <Card>
        <CardHeader
          title="Security Audit History"
          sub="Dedicated audit runs that consume only Security Credits"
          right={
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#16a34a", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 999 }}>
                {filteredScans.length} visible
              </span>
            </div>
          }
        />

        <div style={{ padding: "16px 22px", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Search size={15} color="#16a34a" />
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search security audits by repo, package, risk, or finding source"
                style={{ ...inputStyle, background: "white" }}
              />
            </div>
          </div>
          <div style={{ fontSize: 11, color: "#9ca3af" }}>The report preview opens inline with the combined Snyk + OSV.dev output.</div>
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 56, gap: 12 }}>
            <Spinner size={20} /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading security audits...</span>
          </div>
        ) : error ? (
          <div style={{ padding: 24, color: "#dc2626", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={14} />{error}
          </div>
        ) : filteredScans.length === 0 ? (
          <div style={{ padding: "56px 24px", textAlign: "center" }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: "linear-gradient(135deg, #f0fdf4, #dcfce7)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "1px solid #bbf7d0" }}>
              <ScanLine size={24} color="#16a34a" />
            </div>
            <div style={{ fontSize: 15, color: "#111827", fontWeight: 700, marginBottom: 6 }}>No security audits yet</div>
            <div style={{ fontSize: 13, color: "#9ca3af" }}>Start a new audit to see Snyk and OSV.dev results here.</div>
          </div>
        ) : (
          filteredScans.map((scan) => (
            <ReportScanRow key={scan.run_id} scan={scan} onOpenReport={setSelectedScan} />
          ))
        )}
      </Card>
    </motion.div>
  );
}

function parseCommaSeparatedList(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function CodePulsePage({ creditsData, onRefreshCredits }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selectedRunId, setSelectedRunId] = useState("");
  const [creditSource, setCreditSource] = useState("personal");
  const [teamId, setTeamId] = useState(localStorage.getItem("bugaudit:active-team-id") || "");
  const [sourceMode, setSourceMode] = useState("github");
  const [uploadFile, setUploadFile] = useState(null);
  const [folderFiles, setFolderFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [form, setForm] = useState({
    repo_url: "",
    source_label: "",
    max_file_size_mb: 10,
    top_risky_limit: 10,
    include_extensions: "",
    exclude_dirs: "",
    use_cache: true,
  });
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const [fileQuery, setFileQuery] = useState("");
  const [selectedFilePath, setSelectedFilePath] = useState("");

  const toolMeta = DEVSECOPS_TOOL_META.codepulse;
  const totalCredits = Number(creditsData?.scan_credits ?? creditsData?.credits ?? 0);
  const personalCredits = getToolWalletBalance(creditsData, toolMeta.creditBucket, totalCredits);
  const teamWallets = Array.isArray(creditsData?.team_wallets) ? creditsData.team_wallets : [];
  const activeTeamWallet = teamWallets.find((wallet) => wallet.team_id === teamId) || teamWallets[0] || null;
  const availableCredits = creditSource === "team"
    ? Number(activeTeamWallet?.remaining?.[toolMeta.creditBucket] ?? 0)
    : Number(personalCredits ?? 0);
  const latestRun = history[0] || null;
  const selectedRun = history.find((run) => run.run_id === selectedRunId) || latestRun;
  const filteredHistory = history.filter((run) => getDevsecopsRunSearchText(run).includes(query.trim().toLowerCase()));
  const avgHealthScore = history.length
    ? Math.round(history.map((run) => getCodePulseHealthScore(run) ?? 0).reduce((sum, value) => sum + value, 0) / history.length)
    : null;
  const creditsSpent = history.reduce((sum, run) => sum + Number(run?.credits_used ?? 0), 0);
  const riskCount = Number(selectedRun?.summary?.risk_distribution?.HIGH ?? 0) + Number(selectedRun?.summary?.risk_distribution?.CRITICAL ?? 0);
  const scoreSeries = history.slice(0, 8).reverse().map((run) => getCodePulseHealthScore(run) ?? 0);
  const riskSeries = history.slice(0, 8).reverse().map((run) => Number(run?.summary?.risk_distribution?.HIGH ?? 0) + Number(run?.summary?.risk_distribution?.CRITICAL ?? 0));
  const completedRuns = history.filter((run) => run.status === "completed");
  const selectedRiskFiles = Array.isArray(selectedRun?.result?.risk_files) ? selectedRun.result.risk_files.slice(0, 8) : [];
  const allScannedFiles = Array.isArray(selectedRun?.result?.files) ? selectedRun.result.files : [];
  const filteredScannedFiles = allScannedFiles.filter((file) =>
    `${file?.path || ""} ${file?.extension || ""} ${file?.risk_level || ""}`.toLowerCase().includes(fileQuery.trim().toLowerCase())
  );
  const selectedFile = filteredScannedFiles.find((file) => file.path === selectedFilePath)
    || allScannedFiles.find((file) => file.path === selectedFilePath)
    || filteredScannedFiles[0]
    || allScannedFiles[0]
    || null;
  const selectedBreakdown = [
    { label: "Complexity", value: Number(selectedRun?.health_breakdown?.complexity_score ?? 0), color: "#0891b2" },
    { label: "Duplication", value: Number(selectedRun?.health_breakdown?.duplication_score ?? 0), color: "#7c3aed" },
    { label: "Comments", value: Number(selectedRun?.health_breakdown?.comment_coverage_score ?? 0), color: "#16a34a" },
    { label: "TODO Debt", value: Number(selectedRun?.health_breakdown?.todo_debt_score ?? 0), color: "#f59e0b" },
    { label: "Size Balance", value: Number(selectedRun?.health_breakdown?.size_balance_score ?? 0), color: "#ef4444" },
  ];
  const canSubmit = sourceMode === "zip"
    ? Boolean(uploadFile)
    : sourceMode === "github"
      ? Boolean(form.repo_url.trim())
      : folderFiles.length > 0;
  const selectedFolderLabel = folderFiles[0]?.webkitRelativePath
    ? folderFiles[0].webkitRelativePath.split("/")[0]
    : "";
  const estimatedCost = Math.max(
    18 +
      Math.min(parseCommaSeparatedList(form.include_extensions).length, 4) * 2 +
      Math.min(parseCommaSeparatedList(form.exclude_dirs).length, 3) +
      Math.min(Math.max(Number(form.top_risky_limit || 0), 0), 20) +
      Math.max(Math.floor(Number(form.max_file_size_mb || 0) / 10), 0),
    18,
  );

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/devsecops/codepulse/history");
      const runs = Array.isArray(res?.runs) ? res.runs : [];
      setHistory(runs);
      setSelectedRunId((current) => current || runs[0]?.run_id || "");
      setError("");
    } catch (err) {
      setError(err.message || "Could not load CodePulse history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    if (!selectedRunId && history[0]?.run_id) {
      setSelectedRunId(history[0].run_id);
    }
  }, [history, selectedRunId]);

  useEffect(() => {
    if (selectedFile?.path && selectedFile.path !== selectedFilePath) {
      setSelectedFilePath(selectedFile.path);
    }
  }, [selectedFile?.path, selectedFilePath]);

  useEffect(() => {
    if (creditSource === "team" && !teamWallets.length) {
      setCreditSource("personal");
    }
    if (!teamId && teamWallets[0]?.team_id) {
      setTeamId(teamWallets[0].team_id);
    }
  }, [creditSource, teamId, teamWallets]);

  const runCodePulse = async () => {
    setSubmitting(true);
    setError("");
    setUploadProgress(0);
    try {
      const common = {
        max_file_size_mb: Number(form.max_file_size_mb || 10),
        top_risky_limit: Number(form.top_risky_limit || 10),
        include_extensions: parseCommaSeparatedList(form.include_extensions),
        exclude_dirs: parseCommaSeparatedList(form.exclude_dirs),
        use_cache: Boolean(form.use_cache),
        credit_source: creditSource,
        team_id: creditSource === "team" ? teamId || null : null,
      };
      let data;
      if (sourceMode === "zip") {
        if (!uploadFile) throw new Error("Choose a ZIP file to analyze");
        data = await api.uploadDevsecopsZip("/devsecops/codepulse/upload", uploadFile, setUploadProgress, {
          source_label: form.source_label.trim() || uploadFile.name,
          max_file_size_mb: String(common.max_file_size_mb),
          top_risky_limit: String(common.top_risky_limit),
          include_extensions: common.include_extensions.join(","),
          exclude_dirs: common.exclude_dirs.join(","),
          use_cache: String(common.use_cache),
          credit_source: common.credit_source,
          team_id: common.team_id || "",
        });
      } else if (sourceMode === "path") {
        if (!folderFiles.length) throw new Error("Choose a local folder to analyze");
        data = await api.uploadDevsecopsFolder("/devsecops/codepulse/folder", folderFiles, setUploadProgress, {
          source_label: form.source_label.trim() || selectedFolderLabel || "Local Folder",
          max_file_size_mb: String(common.max_file_size_mb),
          top_risky_limit: String(common.top_risky_limit),
          include_extensions: common.include_extensions.join(","),
          exclude_dirs: common.exclude_dirs.join(","),
          use_cache: String(common.use_cache),
          credit_source: common.credit_source,
          team_id: common.team_id || "",
        });
      } else {
        const payload = {
          ...common,
          source_type: sourceMode,
          source_label: form.source_label.trim() || null,
          repo_url: sourceMode === "github" ? form.repo_url.trim() : null,
          project_path: null,
        };
        data = await api.post("/devsecops/codepulse/run", payload);
      }
      setHistory((current) => [data, ...current.filter((run) => run.run_id !== data.run_id)]);
      setSelectedRunId(data.run_id);
      if (sourceMode === "zip") {
        setUploadFile(null);
        setUploadProgress(100);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } else if (sourceMode === "path") {
        setFolderFiles([]);
        setUploadProgress(100);
        if (folderInputRef.current) folderInputRef.current.value = "";
      }
      await onRefreshCredits?.();
    } catch (err) {
      setError(err.message || "CodePulse run failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 18, marginBottom: 18 }}>
        <div style={{ borderRadius: 24, padding: 24, color: "white", background: "linear-gradient(135deg, #082f49 0%, #0f766e 55%, #38bdf8 100%)", boxShadow: "0 22px 60px rgba(8,145,178,0.22)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap", marginBottom: 20 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px", borderRadius: 999, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                <Radar size={14} />
                CodePulse Workspace
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, marginTop: 16, fontFamily: "'Sora', sans-serif", lineHeight: 1.1 }}>Analyze repos, ZIP uploads, or live workspace paths without manual friction.</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,0.82)", marginTop: 12, lineHeight: 1.7, maxWidth: 720 }}>
                Feed CodePulse a GitHub link, upload an archive, or point it at a local path. The page keeps run provenance, risk drift, health dimensions, and file-level hotspots in one place.
              </div>
            </div>
            <div style={{ minWidth: 240, display: "grid", gap: 10, alignSelf: "stretch" }}>
              <div style={{ borderRadius: 18, padding: 16, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.18)" }}>
                <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.68)", fontWeight: 800 }}>Average Health</div>
                <div style={{ fontSize: 34, fontWeight: 800, marginTop: 8, fontFamily: "'Sora', sans-serif" }}>{avgHealthScore ?? "-"}</div>
                <div style={{ marginTop: 10 }}>{scoreSeries.length > 1 ? <Sparkline data={scoreSeries} color="#f8fafc" width={140} height={42} /> : <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>Run a few analyses to see score movement.</div>}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                <div style={{ borderRadius: 18, padding: 16, background: "rgba(6,182,212,0.18)", border: "1px solid rgba(255,255,255,0.14)" }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(255,255,255,0.68)", fontWeight: 800 }}>Wallet</div>
                  <div style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>{availableCredits.toLocaleString()}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.76)", marginTop: 4 }}>{creditSource === "team" ? "Team balance" : "Personal balance"}</div>
                </div>
                <div style={{ borderRadius: 18, padding: 16, background: "rgba(14,165,233,0.16)", border: "1px solid rgba(255,255,255,0.14)" }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(255,255,255,0.68)", fontWeight: 800 }}>High Risk</div>
                  <div style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>{riskCount}</div>
                  <div style={{ marginTop: 8 }}>{riskSeries.length > 1 ? <MiniBar values={riskSeries} color="#fca5a5" /> : <div style={{ fontSize: 12, color: "rgba(255,255,255,0.76)" }}>Risk trend will appear here.</div>}</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            {[
              { label: "Completed Baselines", value: completedRuns.length, sub: "Reusable health snapshots" },
              { label: "Credits Spent", value: creditsSpent.toLocaleString(), sub: "Historical wallet burn" },
              { label: "Latest Grade", value: selectedRun?.health_breakdown?.grade ?? "-", sub: "Selected analysis grade" },
              { label: "Scanned Files", value: Number(selectedRun?.summary?.scanned_files ?? 0).toLocaleString(), sub: "Latest coverage depth" },
            ].map((item) => (
              <div key={item.label} style={{ borderRadius: 18, padding: 16, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.14)" }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)", fontWeight: 800 }}>{item.label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>{item.value}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.74)", marginTop: 4 }}>{item.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <Card style={{ borderRadius: 24 }}>
          <div style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>New CodePulse Run</div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Pick a source type, set scope rules, and launch a new health baseline.</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: toolMeta.color, background: toolMeta.bg, border: `1px solid ${toolMeta.border}`, borderRadius: 999, padding: "8px 12px" }}>
                ~{estimatedCost} credits estimated
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 10, marginBottom: 14 }}>
              {[
                { id: "github", label: "GitHub", icon: Link, hint: "Paste repo URL" },
                { id: "zip", label: "ZIP Upload", icon: Upload, hint: "Drop packaged code" },
                { id: "path", label: "Local Folder", icon: FolderOpen, hint: "Pick from this system" },
              ].map((mode) => {
                const Icon = mode.icon;
                const active = sourceMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    onClick={() => setSourceMode(mode.id)}
                    style={{
                      borderRadius: 16,
                      border: active ? `1px solid ${toolMeta.border}` : "1px solid #e5e7eb",
                      background: active ? toolMeta.bg : "#fff",
                      padding: "14px 12px",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: active ? "#fff" : "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                      <Icon size={16} color={active ? toolMeta.color : "#64748b"} />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>{mode.label}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{mode.hint}</div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              {sourceMode === "github" ? (
                <input value={form.repo_url} onChange={(event) => setForm((current) => ({ ...current, repo_url: event.target.value }))} placeholder="https://github.com/org/repo" style={{ ...inputStyle, background: "white" }} />
              ) : null}

              {sourceMode === "path" ? (
                <div style={{ border: "1px dashed #bae6fd", background: "#f0f9ff", borderRadius: 16, padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{selectedFolderLabel || "Choose a local folder"}</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
                        Pick a folder from your system and BugAudit will upload its contents securely for this run.
                      </div>
                    </div>
                    <ActionBtn onClick={() => folderInputRef.current?.click()} icon={FolderOpen} variant="ghost">
                      {folderFiles.length ? "Replace Folder" : "Select Folder"}
                    </ActionBtn>
                  </div>
                  <input
                    ref={folderInputRef}
                    type="file"
                    multiple
                    style={{ display: "none" }}
                    {...{ webkitdirectory: "", directory: "" }}
                    onChange={(event) => {
                      const files = Array.from(event.target.files || []);
                      setFolderFiles(files);
                      const label = files[0]?.webkitRelativePath?.split("/")[0] || "";
                      setForm((current) => ({ ...current, source_label: label || current.source_label }));
                    }}
                  />
                  {folderFiles.length ? (
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12, fontSize: 11, color: "#64748b" }}>
                      <span>{folderFiles.length.toLocaleString()} files selected</span>
                      <span>Folder picker replaces manual path entry</span>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {sourceMode === "zip" ? (
                <div style={{ border: "1px dashed #bae6fd", background: "#f0f9ff", borderRadius: 16, padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{uploadFile ? uploadFile.name : "Choose a ZIP archive"}</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>Upload a packaged repo, monorepo slice, or exported source bundle.</div>
                    </div>
                    <ActionBtn onClick={() => fileInputRef.current?.click()} icon={Upload} variant="ghost">{uploadFile ? "Replace ZIP" : "Select ZIP"}</ActionBtn>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".zip"
                    style={{ display: "none" }}
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      setUploadFile(file);
                      setForm((current) => ({ ...current, source_label: file?.name || current.source_label }));
                    }}
                  />
                  {uploadProgress > 0 ? (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ height: 8, borderRadius: 999, background: "#dbeafe", overflow: "hidden" }}>
                        <div style={{ width: `${uploadProgress}%`, height: "100%", background: "linear-gradient(90deg, #0891b2, #38bdf8)" }} />
                      </div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 6 }}>{uploadProgress}% uploaded</div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <input value={form.source_label} onChange={(event) => setForm((current) => ({ ...current, source_label: event.target.value }))} placeholder="Optional project label for reports" style={{ ...inputStyle, background: "white" }} />

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#334155", marginBottom: 6 }}>Max file size scanned (MB)</div>
                  <input type="number" min="1" value={form.max_file_size_mb} onChange={(event) => setForm((current) => ({ ...current, max_file_size_mb: event.target.value }))} placeholder="10" style={{ ...inputStyle, background: "white" }} />
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>Skip very large generated files or bundles.</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#334155", marginBottom: 6 }}>Top risky files to highlight</div>
                  <input type="number" min="1" value={form.top_risky_limit} onChange={(event) => setForm((current) => ({ ...current, top_risky_limit: event.target.value }))} placeholder="10" style={{ ...inputStyle, background: "white" }} />
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>This is why you were seeing the `10` and `10` inputs.</div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#334155", marginBottom: 6 }}>File extensions to include</div>
                  <input value={form.include_extensions} onChange={(event) => setForm((current) => ({ ...current, include_extensions: event.target.value }))} placeholder=".py,.js,.ts,.tsx" style={{ ...inputStyle, background: "white" }} />
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>Optional. Use this only to narrow analysis to specific languages.</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#334155", marginBottom: 6 }}>Folders to ignore</div>
                  <input value={form.exclude_dirs} onChange={(event) => setForm((current) => ({ ...current, exclude_dirs: event.target.value }))} placeholder=".venv,dist,node_modules,.next" style={{ ...inputStyle, background: "white" }} />
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>Optional. Useful for build output, caches, and vendored code.</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[
                  { label: "Frontend Focus", include_extensions: ".js,.jsx,.ts,.tsx,.css", exclude_dirs: "dist,node_modules,.next" },
                  { label: "Python Service", include_extensions: ".py,.toml,.yaml", exclude_dirs: ".venv,__pycache__,dist" },
                  { label: "Monorepo Trim", include_extensions: ".js,.ts,.py,.go", exclude_dirs: "node_modules,dist,build,vendor" },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => setForm((current) => ({ ...current, include_extensions: preset.include_extensions, exclude_dirs: preset.exclude_dirs }))}
                    style={{ borderRadius: 999, border: "1px solid #e5e7eb", background: "#fff", color: "#475569", fontSize: 11, fontWeight: 700, padding: "7px 11px", cursor: "pointer" }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <button onClick={() => setCreditSource("personal")} style={{ border: creditSource === "personal" ? "1px solid #111827" : "1px solid #e5e7eb", background: creditSource === "personal" ? "#111827" : "white", color: creditSource === "personal" ? "white" : "#475569", borderRadius: 12, padding: "10px 12px", fontWeight: 800, cursor: "pointer" }}>Personal</button>
                <button onClick={() => teamWallets.length && setCreditSource("team")} disabled={!teamWallets.length} style={{ border: creditSource === "team" ? `1px solid ${toolMeta.color}` : "1px solid #e5e7eb", background: creditSource === "team" ? toolMeta.bg : "white", color: creditSource === "team" ? toolMeta.color : "#475569", borderRadius: 12, padding: "10px 12px", fontWeight: 800, cursor: teamWallets.length ? "pointer" : "not-allowed", opacity: teamWallets.length ? 1 : 0.55 }}>Team</button>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, color: "#475569", fontWeight: 700, marginLeft: "auto" }}>
                  <input type="checkbox" checked={form.use_cache} onChange={(event) => setForm((current) => ({ ...current, use_cache: event.target.checked }))} />
                  Reuse cache
                </label>
              </div>

              {creditSource === "team" && teamWallets.length ? (
                <DropdownComponent
                  title="Charge team wallet"
                  options={teamWallets.map((wallet) => ({
                    id: wallet.team_id,
                    label: wallet.team_name,
                    description: `${wallet.role} • ${Number(wallet.remaining?.[toolMeta.creditBucket] ?? 0).toLocaleString()} credits available`,
                    badge: String(wallet.role || "").toUpperCase(),
                  }))}
                  value={teamId}
                  placeholder="Select team wallet"
                  currentSelectionLabel="Team workspace"
                  onSelect={(option) => {
                    const nextTeamId = String(option.id);
                    setTeamId(nextTeamId);
                    localStorage.setItem("bugaudit:active-team-id", nextTeamId);
                  }}
                />
              ) : null}

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div style={{ fontSize: 12, color: "#64748b" }}>{availableCredits.toLocaleString()} {toolMeta.creditLabel.toLowerCase()} available in the selected wallet.</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <ActionBtn onClick={fetchHistory} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
                  <ActionBtn onClick={runCodePulse} icon={Play} disabled={submitting || !canSubmit}>{submitting ? "Running..." : "Analyze Project"}</ActionBtn>
                </div>
              </div>

              {error ? <div style={{ color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: 12, fontSize: 12 }}>{error}</div> : null}
            </div>
          </div>
        </Card>
      </div>

      <div style={{ ...dashboardStatGridStyle, marginBottom: 18 }}>
        <StatCard label="Runs" value={loading ? null : history.length} loading={loading} icon={Radar} color={toolMeta.color} sub="Saved CodePulse analyses" />
        <StatCard label="Average Health" value={loading ? null : avgHealthScore ?? "-"} loading={loading} icon={Target} color="#2563eb" sub="Across stored runs" sparkData={scoreSeries.length > 1 ? scoreSeries : undefined} />
        <StatCard label="Credits Spent" value={loading ? null : creditsSpent.toLocaleString()} loading={loading} icon={ZapIcon} color="#d97706" sub="CodePulse wallet usage" />
        <StatCard label="Latest Grade" value={loading ? null : selectedRun?.health_breakdown?.grade ?? "-"} loading={loading} icon={CheckCircle} color="#16a34a" sub="Health grade A to F" />
      </div>

      <div style={{ ...dashboardSplitGridStyle, marginBottom: 18 }}>
        <Card>
          <CardHeader title="CodePulse History" sub="Stored project health analyses" right={<span style={{ fontSize: 11, color: "#94a3b8" }}>{filteredHistory.length} visible</span>} />
          <div style={{ padding: "0 20px 18px" }}>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by project, repo URL, source type, or run id" style={{ ...inputStyle, background: "white", marginBottom: 14 }} />
            <div style={{ display: "grid", gap: 10 }}>
              {filteredHistory.length ? filteredHistory.map((run) => {
                const score = getCodePulseHealthScore(run);
                const isActive = run.run_id === selectedRun?.run_id;
                return (
                  <button key={run.run_id} onClick={() => setSelectedRunId(run.run_id)} style={{ border: isActive ? `1px solid ${toolMeta.border}` : "1px solid #e5e7eb", background: isActive ? toolMeta.bg : "white", borderRadius: 16, padding: "14px 16px", textAlign: "left", cursor: "pointer" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{run.display_name || "Project analysis"}</div>
                        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getDevsecopsSourceLabel(run)}</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <StatusPill status={run.status} />
                        <span style={{ fontSize: 12, fontWeight: 800, color: toolMeta.color }}>{score ?? "-"} / 100</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 10, fontSize: 11, color: "#64748b" }}>
                      <span>{getDevsecopsSourceKindLabel(run)}</span>
                      <span>{Number(run?.summary?.scanned_files ?? 0).toLocaleString()} scanned files</span>
                      <span>{Number(run?.summary?.total_todos ?? 0).toLocaleString()} TODOs</span>
                      <span>{Number(run?.credits_used ?? 0).toLocaleString()} credits</span>
                    </div>
                  </button>
                );
              }) : (
                <div style={{ padding: "42px 12px", textAlign: "center", color: "#94a3b8" }}>Start with a GitHub link, ZIP, or workspace path to build your first CodePulse baseline.</div>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Selected Analysis" sub={selectedRun?.run_id || "No run selected"} right={selectedRun ? <ActionBtn onClick={() => api.downloadFile(`/devsecops/codepulse/export/${selectedRun.run_id}`, `${selectedRun.run_id}-codepulse.json`)} icon={Download} variant="ghost">Export JSON</ActionBtn> : null} />
          <div style={{ padding: "0 20px 20px" }}>
            {selectedRun ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 14 }}>
                  {[
                    ["Health Score", getCodePulseHealthScore(selectedRun) ?? "-"],
                    ["Grade", selectedRun?.health_breakdown?.grade ?? "-"],
                    ["Overall Risk", selectedRun?.summary?.overall_risk_level ?? "-"],
                    ["Duplication", formatPercent(selectedRun?.summary?.duplication?.estimated_duplication_pct)],
                    ["Scanned Files", Number(selectedRun?.summary?.scanned_files ?? 0).toLocaleString()],
                    ["Error Files", Number(selectedRun?.summary?.error_files ?? 0).toLocaleString()],
                  ].map(([label, value]) => (
                    <div key={label} style={{ borderRadius: 14, background: "#f8fafc", padding: 14 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", marginTop: 8 }}>{value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 14, marginBottom: 14 }}>
                  <div style={{ borderRadius: 16, border: "1px solid #e5e7eb", padding: 16, background: "white" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 12 }}>Health breakdown</div>
                    <div style={{ display: "grid", gap: 10 }}>
                      {selectedBreakdown.map((item) => (
                        <div key={item.label}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
                            <span style={{ fontSize: 12, color: "#475569", fontWeight: 700 }}>{item.label}</span>
                            <span style={{ fontSize: 12, color: "#111827", fontWeight: 800 }}>{Math.round(item.value)}</span>
                          </div>
                          <div style={{ height: 8, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                            <div style={{ width: `${Math.max(0, Math.min(item.value, 100))}%`, height: "100%", background: item.color, borderRadius: 999 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ borderRadius: 16, border: "1px solid #e5e7eb", padding: 16, background: "#f8fafc" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 12 }}>Run provenance</div>
                    <div style={{ display: "grid", gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Source</div>
                        <div style={{ fontSize: 13, color: "#111827", fontWeight: 700, marginTop: 4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getDevsecopsSourceLabel(selectedRun)}</div>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: "#fff", border: "1px solid #dbeafe", color: "#0369a1" }}>{getDevsecopsSourceKindLabel(selectedRun)}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: "#fff", border: "1px solid #e5e7eb", color: "#475569" }}>{Number(selectedRun?.credits_used ?? 0).toLocaleString()} credits</span>
                      </div>
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Updated</div>
                        <div style={{ marginTop: 4 }}>{renderCompactDateTime(selectedRun?.updated_at || selectedRun?.created_at)}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                    {(selectedRun?.result?.risk_chart_data ?? []).map((item, index) => (
                      <span key={`${item.label}-${index}`} style={{ fontSize: 11, fontWeight: 700, background: "#f8fafc", border: "1px solid #e5e7eb", color: "#475569", borderRadius: 999, padding: "6px 10px" }}>{item.label} {item.value}</span>
                    ))}
                    {(selectedRun?.result?.extension_chart_data ?? []).slice(0, 6).map((item, index) => (
                      <span key={`${item.label}-${index}`} style={{ fontSize: 11, fontWeight: 700, background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8", borderRadius: 999, padding: "6px 10px" }}>{item.label} {item.value}</span>
                    ))}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 10 }}>Top risky files</div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {selectedRiskFiles.map((file, index) => (
                      <div key={`${file.path}-${index}`} style={{ borderRadius: 12, border: "1px solid #e5e7eb", padding: "12px 14px", background: "#f8fafc" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{file.path}</div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{file.function_count} functions • {file.class_count} classes • {file.todo_count} TODOs • {file.total_lines} lines</div>
                          </div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 999, background: "#eef2ff", color: "#4338ca" }}>Risk {Math.round(Number(file.risk_score ?? 0))}</span>
                            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 999, background: "#fff7ed", color: "#c2410c" }}>Complexity {file.complexity_score}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {!selectedRun?.result?.risk_files?.length ? <div style={{ color: "#94a3b8", fontSize: 12 }}>Risk files will appear after a completed run.</div> : null}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  <div style={{ borderRadius: 14, border: "1px solid #e5e7eb", padding: 14, background: "white" }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#111827" }}>Largest file</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 8, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{selectedRun?.summary?.largest_file?.path || "Not available"}</div>
                    {selectedRun?.summary?.largest_file ? <div style={{ fontSize: 11, color: "#475569", marginTop: 6 }}>{selectedRun.summary.largest_file.total_lines} lines • {selectedRun.summary.largest_file.function_count} functions</div> : null}
                  </div>
                  <div style={{ borderRadius: 14, border: "1px solid #e5e7eb", padding: 14, background: "white" }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#111827" }}>Most complex file</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 8, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{selectedRun?.summary?.most_complex_file?.path || "Not available"}</div>
                    {selectedRun?.summary?.most_complex_file ? <div style={{ fontSize: 11, color: "#475569", marginTop: 6 }}>Complexity {selectedRun.summary.most_complex_file.complexity_score} • Risk {Math.round(Number(selectedRun.summary.most_complex_file.risk_score ?? 0))}</div> : null}
                  </div>
                </div>
              </>
            ) : <div style={{ color: "#94a3b8", padding: "34px 8px" }}>Choose a run from the history list to inspect CodePulse output.</div>}
          </div>
        </Card>
      </div>

      <div style={{ ...dashboardSplitGridStyle, marginBottom: 18 }}>
        <Card>
          <CardHeader
            title="File Explorer"
            sub={selectedRun ? `${allScannedFiles.length.toLocaleString()} files in the selected run` : "Choose a run to inspect individual files"}
            right={<span style={{ fontSize: 11, color: "#94a3b8" }}>{filteredScannedFiles.length} visible</span>}
          />
          <div style={{ padding: "0 20px 20px" }}>
            <input
              value={fileQuery}
              onChange={(event) => setFileQuery(event.target.value)}
              placeholder="Search by file path, extension, or risk"
              style={{ ...inputStyle, background: "white", marginBottom: 14 }}
            />
            <div style={{ display: "grid", gap: 8, maxHeight: 520, overflowY: "auto", paddingRight: 4 }}>
              {filteredScannedFiles.length ? filteredScannedFiles.slice(0, 120).map((file, index) => {
                const active = selectedFile?.path === file.path;
                return (
                  <button
                    key={`${file.path}-${index}`}
                    onClick={() => setSelectedFilePath(file.path)}
                    style={{
                      borderRadius: 14,
                      border: active ? "1px solid #38bdf8" : "1px solid #e5e7eb",
                      background: active ? "#ecfeff" : "white",
                      padding: "12px 14px",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{file.path}</div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{file.extension || "unknown"} • {file.total_lines} lines • {file.function_count} functions</div>
                      </div>
                      <div style={{ display: "grid", gap: 6, justifyItems: "end" }}>
                        <span style={{ fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 999, background: "#eef2ff", color: "#4338ca" }}>{file.risk_level || "LOW"}</span>
                        <span style={{ fontSize: 10, fontWeight: 800, color: "#0891b2" }}>Risk {Math.round(Number(file.risk_score ?? 0))}</span>
                      </div>
                    </div>
                  </button>
                );
              }) : (
                <div style={{ padding: "36px 12px", textAlign: "center", color: "#94a3b8" }}>No file metrics match this filter yet.</div>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Selected File Assessment"
            sub={selectedFile?.path || "Choose a file from the explorer"}
            right={selectedFile ? <span style={{ fontSize: 11, color: "#0891b2", fontWeight: 800 }}>Risk {Math.round(Number(selectedFile?.risk_score ?? 0))}</span> : null}
          />
          <div style={{ padding: "0 20px 20px" }}>
            {selectedFile ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 14 }}>
                  {[
                    ["Risk Level", selectedFile.risk_level || "-"],
                    ["Complexity", selectedFile.complexity_score ?? "-"],
                    ["Functions", selectedFile.function_count ?? 0],
                    ["Classes", selectedFile.class_count ?? 0],
                    ["TODOs", selectedFile.todo_count ?? 0],
                    ["FIXMEs", selectedFile.fixme_count ?? 0],
                    ["Imports", selectedFile.import_count ?? 0],
                    ["Size", `${Math.round(Number(selectedFile.size_bytes ?? 0) / 1024)} KB`],
                  ].map(([label, value]) => (
                    <div key={label} style={{ borderRadius: 14, background: "#f8fafc", padding: 14 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: "#111827", marginTop: 8, fontFamily: "'Sora', sans-serif" }}>{value}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gap: 12 }}>
                  <div style={{ borderRadius: 16, border: "1px solid #e5e7eb", padding: 16, background: "white" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 10 }}>Coverage and maintainability</div>
                    <div style={{ display: "grid", gap: 8 }}>
                      {[
                        ["Code lines", selectedFile.code_lines],
                        ["Comment lines", selectedFile.comment_lines],
                        ["Blank lines", selectedFile.blank_lines],
                        ["Max line length", selectedFile.max_line_length],
                        ["Average line length", Math.round(Number(selectedFile.avg_line_length ?? 0))],
                      ].map(([label, value]) => (
                        <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 12, color: "#475569" }}>
                          <span>{label}</span>
                          <strong style={{ color: "#111827" }}>{value ?? "-"}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ borderRadius: 16, border: "1px solid #e5e7eb", padding: 16, background: "#f8fafc" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 10 }}>Developer guidance</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                      {selectedFile.has_todos ? <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: "#fffbeb", color: "#b45309", border: "1px solid #fde68a" }}>{selectedFile.todo_count} TODO markers</span> : null}
                      {selectedFile.has_fixmes ? <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" }}>{selectedFile.fixme_count} FIXME markers</span> : null}
                      {!selectedFile.has_todos && !selectedFile.has_fixmes ? <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: "#ecfdf5", color: "#15803d", border: "1px solid #bbf7d0" }}>No TODO or FIXME debt</span> : null}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.7 }}>
                      {selectedFile.error
                        ? `This file had parser issues during the scan: ${selectedFile.error}`
                        : `This file contributes ${selectedFile.total_lines} lines to the codebase with ${selectedFile.complexity_score} complexity signals. Use this view to validate whether the risk score is driven by size, branching, or maintenance debt.`}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ padding: "36px 8px", color: "#94a3b8" }}>Choose a file to inspect line-level quality signals, debt markers, and risk contributors.</div>
            )}
          </div>
        </Card>
      </div>

    </motion.div>
  );
}

function SupplyLensPage({ creditsData, onRefreshCredits }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selectedRunId, setSelectedRunId] = useState("");
  const [componentQuery, setComponentQuery] = useState("");
  const [manifestQuery, setManifestQuery] = useState("");
  const [selectedComponentRef, setSelectedComponentRef] = useState("");
  const [creditSource, setCreditSource] = useState("personal");
  const [teamId, setTeamId] = useState(localStorage.getItem("bugaudit:active-team-id") || "");
  const [sourceMode, setSourceMode] = useState("github");
  const [uploadFile, setUploadFile] = useState(null);
  const [folderFiles, setFolderFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [form, setForm] = useState({
    repo_url: "",
    source_label: "",
    detect_ecosystems: "",
    include_dev_dependencies: false,
    include_license_info: true,
    use_cache: true,
  });
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);

  const toolMeta = DEVSECOPS_TOOL_META.supplylens;
  const totalCredits = Number(creditsData?.scan_credits ?? creditsData?.credits ?? 0);
  const personalCredits = getToolWalletBalance(creditsData, toolMeta.creditBucket, totalCredits);
  const teamWallets = Array.isArray(creditsData?.team_wallets) ? creditsData.team_wallets : [];
  const activeTeamWallet = teamWallets.find((wallet) => wallet.team_id === teamId) || teamWallets[0] || null;
  const availableCredits = creditSource === "team"
    ? Number(activeTeamWallet?.remaining?.[toolMeta.creditBucket] ?? 0)
    : Number(personalCredits ?? 0);
  const latestRun = history[0] || null;
  const selectedRun = history.find((run) => run.run_id === selectedRunId) || latestRun;
  const filteredHistory = history.filter((run) => getDevsecopsRunSearchText(run).includes(query.trim().toLowerCase()));
  const totalComponents = history.reduce((sum, run) => sum + getSupplyLensComponentCount(run), 0);
  const creditsSpent = history.reduce((sum, run) => sum + Number(run?.credits_used ?? 0), 0);
  const selectedWarnings = Array.isArray(selectedRun?.result?.warnings) ? selectedRun.result.warnings : [];
  const selectedComponents = Array.isArray(selectedRun?.result?.components) ? selectedRun.result.components.slice(0, 10) : [];
  const selectedManifests = Array.isArray(selectedRun?.result?.manifests_parsed) ? selectedRun.result.manifests_parsed.slice(0, 8) : [];
  const allComponents = Array.isArray(selectedRun?.result?.components) ? selectedRun.result.components : [];
  
  const allManifests = Array.isArray(selectedRun?.result?.manifests_parsed) ? selectedRun.result.manifests_parsed : [];
const filteredComponents = allComponents.filter((component) =>
  `${component?.name || ""} ${component?.version || ""} ${component?.ecosystem || ""} ${component?.source_file || ""} ${component?.purl || ""}`
    .toLowerCase()
    .includes(componentQuery.trim().toLowerCase())
);
const filteredManifests = allManifests.filter((manifest) =>
  `${manifest?.manifest_file || ""} ${manifest?.ecosystem || ""}`.toLowerCase().includes(manifestQuery.trim().toLowerCase())
);
  const selectedComponent = filteredComponents.find((component) => component.bom_ref === selectedComponentRef)
    || allComponents.find((component) => component.bom_ref === selectedComponentRef)
    || filteredComponents[0]
    || allComponents[0]
    || null;
  const ecosystemSeries = history.slice(0, 8).reverse().map((run) => getSupplyLensComponentCount(run));
  const selectedLicenseSegments = (selectedRun?.result?.license_chart_data ?? []).slice(0, 5).map((item, index) => ({
    label: item.label,
    value: Number(item.value ?? 0),
    color: ["#f97316", "#fb923c", "#f59e0b", "#facc15", "#fdba74"][index % 5],
  }));
  const selectedScopeSegments = (selectedRun?.result?.scope_chart_data ?? []).slice(0, 4).map((item, index) => ({
    label: item.label,
    value: Number(item.value ?? 0),
    color: ["#0ea5e9", "#22c55e", "#6366f1", "#ef4444"][index % 4],
  }));
  const detectedEcoList = Array.isArray(selectedRun?.result?.ecosystems_detected) ? selectedRun.result.ecosystems_detected : [];
  const canSubmit = sourceMode === "zip"
    ? Boolean(uploadFile)
    : sourceMode === "github"
      ? Boolean(form.repo_url.trim())
      : folderFiles.length > 0;
  const selectedFolderLabel = folderFiles[0]?.webkitRelativePath
    ? folderFiles[0].webkitRelativePath.split("/")[0]
    : "";
  const estimatedCost = Math.max(
    16 +
      (form.include_dev_dependencies ? 8 : 0) +
      Math.min(parseCommaSeparatedList(form.detect_ecosystems).length, 4) * 3 +
      (form.include_license_info ? 4 : 0),
    16,
  );

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/devsecops/supplylens/history");
      const runs = Array.isArray(res?.runs) ? res.runs : [];
      setHistory(runs);
      setSelectedRunId((current) => current || runs[0]?.run_id || "");
      setError("");
    } catch (err) {
      setError(err.message || "Could not load SupplyLens history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    if (!selectedRunId && history[0]?.run_id) {
      setSelectedRunId(history[0].run_id);
    }
  }, [history, selectedRunId]);

  useEffect(() => {
    if (selectedComponent?.bom_ref && selectedComponent.bom_ref !== selectedComponentRef) {
      setSelectedComponentRef(selectedComponent.bom_ref);
    }
  }, [selectedComponent?.bom_ref, selectedComponentRef]);

  useEffect(() => {
    if (creditSource === "team" && !teamWallets.length) {
      setCreditSource("personal");
    }
    if (!teamId && teamWallets[0]?.team_id) {
      setTeamId(teamWallets[0].team_id);
    }
  }, [creditSource, teamId, teamWallets]);

  const runSupplyLens = async () => {
    setSubmitting(true);
    setError("");
    setUploadProgress(0);
    try {
      const common = {
        detect_ecosystems: parseCommaSeparatedList(form.detect_ecosystems),
        include_dev_dependencies: Boolean(form.include_dev_dependencies),
        include_license_info: Boolean(form.include_license_info),
        output_format: "json",
        use_cache: Boolean(form.use_cache),
        credit_source: creditSource,
        team_id: creditSource === "team" ? teamId || null : null,
      };
      let data;
      if (sourceMode === "zip") {
        if (!uploadFile) throw new Error("Choose a ZIP file to generate an SBOM");
        data = await api.uploadDevsecopsZip("/devsecops/supplylens/upload", uploadFile, setUploadProgress, {
          source_label: form.source_label.trim() || uploadFile.name,
          detect_ecosystems: common.detect_ecosystems.join(","),
          include_dev_dependencies: String(common.include_dev_dependencies),
          include_license_info: String(common.include_license_info),
          output_format: common.output_format,
          use_cache: String(common.use_cache),
          credit_source: common.credit_source,
          team_id: common.team_id || "",
        });
      } else if (sourceMode === "path") {
        if (!folderFiles.length) throw new Error("Choose a local folder to generate an SBOM");
        data = await api.uploadDevsecopsFolder("/devsecops/supplylens/folder", folderFiles, setUploadProgress, {
          source_label: form.source_label.trim() || selectedFolderLabel || "Local Folder",
          detect_ecosystems: common.detect_ecosystems.join(","),
          include_dev_dependencies: String(common.include_dev_dependencies),
          include_license_info: String(common.include_license_info),
          output_format: common.output_format,
          use_cache: String(common.use_cache),
          credit_source: common.credit_source,
          team_id: common.team_id || "",
        });
      } else {
        const payload = {
          ...common,
          source_type: sourceMode,
          source_label: form.source_label.trim() || null,
          repo_url: sourceMode === "github" ? form.repo_url.trim() : null,
          project_path: null,
        };
        data = await api.post("/devsecops/supplylens/run", payload);
      }
      setHistory((current) => [data, ...current.filter((run) => run.run_id !== data.run_id)]);
      setSelectedRunId(data.run_id);
      if (sourceMode === "zip") {
        setUploadFile(null);
        setUploadProgress(100);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } else if (sourceMode === "path") {
        setFolderFiles([]);
        setUploadProgress(100);
        if (folderInputRef.current) folderInputRef.current.value = "";
      }
      await onRefreshCredits?.();
    } catch (err) {
      setError(err.message || "SupplyLens run failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 18, marginBottom: 18 }}>
        <div style={{ borderRadius: 24, padding: 24, color: "white", background: "linear-gradient(135deg, #7c2d12 0%, #ea580c 45%, #f59e0b 100%)", boxShadow: "0 22px 60px rgba(234,88,12,0.22)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap", marginBottom: 20 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px", borderRadius: 999, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                <Package size={14} />
                SupplyLens Workspace
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, marginTop: 16, fontFamily: "'Sora', sans-serif", lineHeight: 1.1 }}>Build CycloneDX intelligence from repos, ZIPs, or live project folders.</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,0.82)", marginTop: 12, lineHeight: 1.7, maxWidth: 720 }}>
                Generate dense SBOM output with ecosystem, scope, license, manifest, warning, and component views. SupplyLens now accepts the same practical source options as the rest of the platform.
              </div>
            </div>
            <div style={{ minWidth: 240, display: "grid", gap: 10 }}>
              <div style={{ borderRadius: 18, padding: 16, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.18)" }}>
                <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.68)", fontWeight: 800 }}>Stored Components</div>
                <div style={{ fontSize: 34, fontWeight: 800, marginTop: 8, fontFamily: "'Sora', sans-serif" }}>{totalComponents.toLocaleString()}</div>
                <div style={{ marginTop: 10 }}>{ecosystemSeries.length > 1 ? <Sparkline data={ecosystemSeries} color="#fff7ed" width={140} height={42} /> : <div style={{ fontSize: 12, color: "rgba(255,255,255,0.74)" }}>Component growth will show here.</div>}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                <div style={{ borderRadius: 18, padding: 16, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.16)" }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(255,255,255,0.68)", fontWeight: 800 }}>Pinned Ratio</div>
                  <div style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>{selectedRun ? `${getSupplyLensPinningRatio(selectedRun)}%` : "-"}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.74)", marginTop: 4 }}>Selected run</div>
                </div>
                <div style={{ borderRadius: 18, padding: 16, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.16)" }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(255,255,255,0.68)", fontWeight: 800 }}>Wallet</div>
                  <div style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>{availableCredits.toLocaleString()}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.74)", marginTop: 4 }}>{creditSource === "team" ? "Team credits" : "Personal credits"}</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            {[
              { label: "SBOM Runs", value: history.length, sub: "Tracked generations" },
              { label: "Credits Spent", value: creditsSpent.toLocaleString(), sub: "SupplyLens wallet burn" },
              { label: "Detected Ecosystems", value: detectedEcoList.length || "-", sub: "In selected SBOM" },
              { label: "Warnings", value: selectedWarnings.length, sub: "Manifest parsing cautions" },
            ].map((item) => (
              <div key={item.label} style={{ borderRadius: 18, padding: 16, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.14)" }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)", fontWeight: 800 }}>{item.label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>{item.value}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.74)", marginTop: 4 }}>{item.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <Card style={{ borderRadius: 24 }}>
          <div style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>New SupplyLens Run</div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Upload code, connect a repo, or point at a local folder to generate an SBOM.</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: toolMeta.color, background: toolMeta.bg, border: `1px solid ${toolMeta.border}`, borderRadius: 999, padding: "8px 12px" }}>
                ~{estimatedCost} credits estimated
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 10, marginBottom: 14 }}>
              {[
                { id: "github", label: "GitHub", icon: Link, hint: "Paste repo URL" },
                { id: "zip", label: "ZIP Upload", icon: Upload, hint: "Send packaged source" },
                { id: "path", label: "Local Folder", icon: FolderOpen, hint: "Pick from this system" },
              ].map((mode) => {
                const Icon = mode.icon;
                const active = sourceMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    onClick={() => setSourceMode(mode.id)}
                    style={{
                      borderRadius: 16,
                      border: active ? `1px solid ${toolMeta.border}` : "1px solid #e5e7eb",
                      background: active ? toolMeta.bg : "#fff",
                      padding: "14px 12px",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: active ? "#fff" : "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                      <Icon size={16} color={active ? toolMeta.color : "#64748b"} />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>{mode.label}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{mode.hint}</div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              {sourceMode === "github" ? (
                <input value={form.repo_url} onChange={(event) => setForm((current) => ({ ...current, repo_url: event.target.value }))} placeholder="https://github.com/org/repo" style={{ ...inputStyle, background: "white" }} />
              ) : null}

              {sourceMode === "path" ? (
                <div style={{ border: "1px dashed #fed7aa", background: "#fff7ed", borderRadius: 16, padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{selectedFolderLabel || "Choose a local folder"}</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
                        Pick a folder from your system and SupplyLens will upload the contents for SBOM generation.
                      </div>
                    </div>
                    <ActionBtn onClick={() => folderInputRef.current?.click()} icon={FolderOpen} variant="ghost">
                      {folderFiles.length ? "Replace Folder" : "Select Folder"}
                    </ActionBtn>
                  </div>
                  <input
                    ref={folderInputRef}
                    type="file"
                    multiple
                    style={{ display: "none" }}
                    {...{ webkitdirectory: "", directory: "" }}
                    onChange={(event) => {
                      const files = Array.from(event.target.files || []);
                      setFolderFiles(files);
                      const label = files[0]?.webkitRelativePath?.split("/")[0] || "";
                      setForm((current) => ({ ...current, source_label: label || current.source_label }));
                    }}
                  />
                  {folderFiles.length ? (
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12, fontSize: 11, color: "#64748b" }}>
                      <span>{folderFiles.length.toLocaleString()} files selected</span>
                      <span>Folder picker replaces manual path entry</span>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {sourceMode === "zip" ? (
                <div style={{ border: "1px dashed #fed7aa", background: "#fff7ed", borderRadius: 16, padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{uploadFile ? uploadFile.name : "Choose a ZIP archive"}</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>Upload a packaged repo to scan manifests and produce CycloneDX output.</div>
                    </div>
                    <ActionBtn onClick={() => fileInputRef.current?.click()} icon={Upload} variant="ghost">{uploadFile ? "Replace ZIP" : "Select ZIP"}</ActionBtn>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".zip"
                    style={{ display: "none" }}
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      setUploadFile(file);
                      setForm((current) => ({ ...current, source_label: file?.name || current.source_label }));
                    }}
                  />
                  {uploadProgress > 0 ? (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ height: 8, borderRadius: 999, background: "#ffedd5", overflow: "hidden" }}>
                        <div style={{ width: `${uploadProgress}%`, height: "100%", background: "linear-gradient(90deg, #f97316, #f59e0b)" }} />
                      </div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 6 }}>{uploadProgress}% uploaded</div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <input value={form.source_label} onChange={(event) => setForm((current) => ({ ...current, source_label: event.target.value }))} placeholder="Optional project label for the generated SBOM" style={{ ...inputStyle, background: "white" }} />
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#334155", marginBottom: 6 }}>Ecosystems to prioritize</div>
                <input value={form.detect_ecosystems} onChange={(event) => setForm((current) => ({ ...current, detect_ecosystems: event.target.value }))} placeholder="python,node,go,rust" style={{ ...inputStyle, background: "white" }} />
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>Optional. Leave blank to auto-detect manifests and package ecosystems.</div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["python,node", "node", "python", "go", "rust"].map((preset) => (
                  <button key={preset} onClick={() => setForm((current) => ({ ...current, detect_ecosystems: preset }))} style={{ borderRadius: 999, border: "1px solid #e5e7eb", background: "#fff", color: "#475569", fontSize: 11, fontWeight: 700, padding: "7px 11px", cursor: "pointer" }}>
                    {preset}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, color: "#475569", fontWeight: 700 }}>
                  <input type="checkbox" checked={form.include_dev_dependencies} onChange={(event) => setForm((current) => ({ ...current, include_dev_dependencies: event.target.checked }))} />
                  Include dev dependencies
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, color: "#475569", fontWeight: 700 }}>
                  <input type="checkbox" checked={form.include_license_info} onChange={(event) => setForm((current) => ({ ...current, include_license_info: event.target.checked }))} />
                  Include license metadata
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, color: "#475569", fontWeight: 700 }}>
                  <input type="checkbox" checked={form.use_cache} onChange={(event) => setForm((current) => ({ ...current, use_cache: event.target.checked }))} />
                  Reuse cache
                </label>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button onClick={() => setCreditSource("personal")} style={{ border: creditSource === "personal" ? "1px solid #111827" : "1px solid #e5e7eb", background: creditSource === "personal" ? "#111827" : "white", color: creditSource === "personal" ? "white" : "#475569", borderRadius: 12, padding: "10px 12px", fontWeight: 800, cursor: "pointer" }}>Personal</button>
                <button onClick={() => teamWallets.length && setCreditSource("team")} disabled={!teamWallets.length} style={{ border: creditSource === "team" ? `1px solid ${toolMeta.color}` : "1px solid #e5e7eb", background: creditSource === "team" ? toolMeta.bg : "white", color: creditSource === "team" ? toolMeta.color : "#475569", borderRadius: 12, padding: "10px 12px", fontWeight: 800, cursor: teamWallets.length ? "pointer" : "not-allowed", opacity: teamWallets.length ? 1 : 0.55 }}>Team</button>
              </div>

              {creditSource === "team" && teamWallets.length ? (
                <DropdownComponent
                  title="Charge team wallet"
                  options={teamWallets.map((wallet) => ({
                    id: wallet.team_id,
                    label: wallet.team_name,
                    description: `${wallet.role} • ${Number(wallet.remaining?.[toolMeta.creditBucket] ?? 0).toLocaleString()} credits available`,
                    badge: String(wallet.role || "").toUpperCase(),
                  }))}
                  value={teamId}
                  placeholder="Select team wallet"
                  currentSelectionLabel="Team workspace"
                  onSelect={(option) => {
                    const nextTeamId = String(option.id);
                    setTeamId(nextTeamId);
                    localStorage.setItem("bugaudit:active-team-id", nextTeamId);
                  }}
                />
              ) : null}

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div style={{ fontSize: 12, color: "#64748b" }}>{availableCredits.toLocaleString()} {toolMeta.creditLabel.toLowerCase()} available in the selected wallet.</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <ActionBtn onClick={fetchHistory} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
                  <ActionBtn onClick={runSupplyLens} icon={Play} disabled={submitting || !canSubmit}>{submitting ? "Generating..." : "Generate SBOM"}</ActionBtn>
                </div>
              </div>

              {error ? <div style={{ color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: 12, fontSize: 12 }}>{error}</div> : null}
            </div>
          </div>
        </Card>
      </div>

      <div style={{ ...dashboardStatGridStyle, marginBottom: 18 }}>
        <StatCard label="Runs" value={loading ? null : history.length} loading={loading} icon={Package} color={toolMeta.color} sub="Saved SBOM generations" />
        <StatCard label="Components" value={loading ? null : totalComponents.toLocaleString()} loading={loading} icon={Layers} color="#2563eb" sub="Across stored manifests" sparkData={ecosystemSeries.length > 1 ? ecosystemSeries : undefined} />
        <StatCard label="Credits Spent" value={loading ? null : creditsSpent.toLocaleString()} loading={loading} icon={ZapIcon} color="#d97706" sub="SupplyLens wallet usage" />
        <StatCard label="Pinned Ratio" value={loading ? null : selectedRun ? `${getSupplyLensPinningRatio(selectedRun)}%` : "-"} loading={loading} icon={Target} color="#16a34a" sub="Selected SBOM result" />
      </div>

      <div style={{ ...dashboardSplitGridStyle, marginBottom: 18 }}>
        <Card>
          <CardHeader title="SupplyLens History" sub="Stored CycloneDX SBOM generations" right={<span style={{ fontSize: 11, color: "#94a3b8" }}>{filteredHistory.length} visible</span>} />
          <div style={{ padding: "0 20px 18px" }}>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by project, source type, ecosystem, or run id" style={{ ...inputStyle, background: "white", marginBottom: 14 }} />
            <div style={{ display: "grid", gap: 10 }}>
              {filteredHistory.length ? filteredHistory.map((run) => {
                const isActive = run.run_id === selectedRun?.run_id;
                return (
                  <button key={run.run_id} onClick={() => setSelectedRunId(run.run_id)} style={{ border: isActive ? `1px solid ${toolMeta.border}` : "1px solid #e5e7eb", background: isActive ? toolMeta.bg : "white", borderRadius: 16, padding: "14px 16px", textAlign: "left", cursor: "pointer" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{run.display_name || "SBOM generation"}</div>
                        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getDevsecopsSourceLabel(run)}</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <StatusPill status={run.status} />
                        <span style={{ fontSize: 12, fontWeight: 800, color: toolMeta.color }}>{getSupplyLensComponentCount(run)} components</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 10, fontSize: 11, color: "#64748b" }}>
                      <span>{getDevsecopsSourceKindLabel(run)}</span>
                      <span>{(run?.result?.ecosystems_detected ?? []).join(", ") || "auto-detected ecosystems"}</span>
                      <span>{Number(run?.credits_used ?? 0).toLocaleString()} credits</span>
                    </div>
                  </button>
                );
              }) : (
                <div style={{ padding: "42px 12px", textAlign: "center", color: "#94a3b8" }}>Start with a GitHub link, ZIP, or workspace path to populate SupplyLens dependency intelligence.</div>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Selected SBOM" sub={selectedRun?.run_id || "No run selected"} right={selectedRun ? <ActionBtn onClick={() => api.downloadFile(`/devsecops/supplylens/export/${selectedRun.run_id}`, `${selectedRun.run_id}-sbom.json`)} icon={Download} variant="ghost">Export CycloneDX JSON</ActionBtn> : null} />
          <div style={{ padding: "0 20px 20px" }}>
            {selectedRun ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 14 }}>
                  {[
                    ["Components", getSupplyLensComponentCount(selectedRun)],
                    ["Pinned Ratio", `${getSupplyLensPinningRatio(selectedRun)}%`],
                    ["Manifests Parsed", Number(selectedRun?.result?.manifests_parsed?.length ?? 0)],
                    ["Ecosystems", detectedEcoList.length || "-"],
                    ["Warnings", selectedWarnings.length],
                    ["Licenses", Number(selectedRun?.result?.license_chart_data?.length ?? 0)],
                  ].map(([label, value]) => (
                    <div key={label} style={{ borderRadius: 14, background: "#f8fafc", padding: 14 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", marginTop: 8 }}>{value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 14, marginBottom: 14 }}>
                  <div style={{ borderRadius: 16, border: "1px solid #e5e7eb", padding: 16, background: "white" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 12 }}>Source and export context</div>
                    <div style={{ display: "grid", gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Source</div>
                        <div style={{ fontSize: 13, color: "#111827", fontWeight: 700, marginTop: 4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getDevsecopsSourceLabel(selectedRun)}</div>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: "#fff", border: "1px solid #fed7aa", color: "#c2410c" }}>{getDevsecopsSourceKindLabel(selectedRun)}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: "#fff", border: "1px solid #e5e7eb", color: "#475569" }}>{Number(selectedRun?.credits_used ?? 0).toLocaleString()} credits</span>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {(selectedRun?.result?.ecosystem_chart_data ?? []).slice(0, 8).map((item, index) => (
                          <span key={`${item.label}-${index}`} style={{ fontSize: 11, fontWeight: 700, background: "#f8fafc", border: "1px solid #e5e7eb", color: "#475569", borderRadius: 999, padding: "6px 10px" }}>{item.label} {item.value}</span>
                        ))}
                      </div>
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Updated</div>
                        <div style={{ marginTop: 4 }}>{renderCompactDateTime(selectedRun?.updated_at || selectedRun?.created_at)}</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ borderRadius: 16, border: "1px solid #e5e7eb", padding: 16, background: "#fff7ed" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 12 }}>Distribution snapshot</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14 }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                        <Donut segments={selectedLicenseSegments.length ? selectedLicenseSegments : [{ label: "No licenses", value: 1, color: "#fdba74" }]} size={92} />
                        <div style={{ fontSize: 11, fontWeight: 700, color: "#7c2d12" }}>License mix</div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                        <Donut segments={selectedScopeSegments.length ? selectedScopeSegments : [{ label: "No scope", value: 1, color: "#fb923c" }]} size={92} />
                        <div style={{ fontSize: 11, fontWeight: 700, color: "#7c2d12" }}>Dependency scope</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 10 }}>Manifest parse results</div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {selectedManifests.map((manifest, index) => (
                      <div key={`${manifest.manifest_file}-${index}`} style={{ borderRadius: 12, border: "1px solid #e5e7eb", padding: "12px 14px", background: "#f8fafc" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{manifest.manifest_file}</div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{manifest.ecosystem} • {manifest.components_found} components</div>
                          </div>
                          {manifest.parse_errors?.length ? <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 999, background: "#fef2f2", color: "#b91c1c" }}>{manifest.parse_errors.length} warnings</span> : <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 999, background: "#f0fdf4", color: "#15803d" }}>Parsed cleanly</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedWarnings.length ? (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 10 }}>Generation warnings</div>
                    <div style={{ display: "grid", gap: 8 }}>
                      {selectedWarnings.slice(0, 5).map((warning, index) => (
                        <div key={`${warning}-${index}`} style={{ borderRadius: 12, border: "1px solid #fde68a", background: "#fffbeb", color: "#92400e", padding: "10px 12px", fontSize: 12 }}>
                          {warning}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                    {selectedLicenseSegments.map((item) => (
                      <span key={item.label} style={{ fontSize: 11, fontWeight: 700, background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", borderRadius: 999, padding: "6px 10px" }}>{item.label} {item.value}</span>
                    ))}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 10 }}>Component sample</div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {selectedComponents.map((component, index) => (
                      <div key={`${component.bom_ref}-${index}`} style={{ borderRadius: 12, border: "1px solid #e5e7eb", padding: "12px 14px", background: "white" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{component.name} {component.version ? `@ ${component.version}` : ""}</div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{component.ecosystem} • {component.scope} • {component.source_file}</div>
                            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{component.raw_specifier || component.purl || "No specifier metadata"}</div>
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 999, background: "#fff7ed", color: "#c2410c" }}>{component.purl ? "PURL ready" : "No PURL"}</span>
                        </div>
                      </div>
                    ))}
                    {!selectedRun?.result?.components?.length ? <div style={{ color: "#94a3b8", fontSize: 12 }}>Component inventory will appear after a completed SBOM generation.</div> : null}
                  </div>
                </div>
              </>
            ) : <div style={{ color: "#94a3b8", padding: "34px 8px" }}>Choose a run from the history list to inspect SupplyLens output.</div>}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

const PROFILES = ["smoke", "load", "stress", "soak", "spike"];
const PROFILE_META = {
  smoke:  { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", label: "Quick sanity check", vu: "5",   ramp: "10s", dur: "30s" },
  load:   { color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe", label: "Normal traffic",    vu: "50",  ramp: "30s", dur: "5m"  },
  stress: { color: "#dc2626", bg: "#fef2f2", border: "#fecaca", label: "Breaking point",    vu: "200", ramp: "60s", dur: "5m"  },
  soak:   { color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", label: "Endurance test",    vu: "25",  ramp: "30s", dur: "30m" },
  spike:  { color: "#d97706", bg: "#fffbeb", border: "#fde68a", label: "Sudden burst",      vu: "500", ramp: "5s",  dur: "2m"  },
};

const SCAN_STAGE_MAP = {
  "codescan:github": [
    "Validating repository source",
    "Cloning project workspace",
    "Running SonarQube analysis",
    "Executing Semgrep rules",
    "Checking Bandit findings",
    "Reviewing Pylint signals",
    "Composing BugAudit report",
  ],
  "codescan:zip": [
    "Preparing secure package intake",
    "Extracting ZIP contents",
    "Running SonarQube analysis",
    "Executing Semgrep rules",
    "Checking Bandit findings",
    "Reviewing Pylint signals",
    "Composing BugAudit report",
  ],
  "security:github": [
    "Validating repository source",
    "Cloning project workspace",
    "Running Snyk dependency analysis",
    "Cross-checking manifests with OSV.dev",
    "Normalizing vulnerability findings",
    "Composing security audit report",
  ],
  "security:zip": [
    "Preparing secure package intake",
    "Extracting ZIP contents",
    "Running Snyk dependency analysis",
    "Cross-checking manifests with OSV.dev",
    "Normalizing vulnerability findings",
    "Composing security audit report",
  ],
};

const LIVE_SCAN_STATES = new Set(["queued", "initializing", "cloning", "ingesting", "scanning", "analyzing", "generating_results", "running"]);

const SCAN_STATUS_LABELS = {
  queued: "Queued",
  initializing: "Initializing",
  cloning: "Cloning",
  ingesting: "Preparing files",
  scanning: "Scanning",
  analyzing: "Analyzing",
  generating_results: "Generating results",
  running: "Running",
  completed: "Completed",
  failed: "Needs attention",
  error: "Needs attention",
};

function isLiveScanStatus(status) {
  return LIVE_SCAN_STATES.has(String(status || "").toLowerCase());
}

function getScanStageMeta(scan = {}) {
  const normalizedStatus = String(scan?.progress_stage || scan?.status || "queued").toLowerCase();
  const progressRaw = Number(scan?.progress_percent);
  const progress = Number.isFinite(progressRaw)
    ? Math.max(4, Math.min(100, Math.round(progressRaw)))
    : isLiveScanStatus(normalizedStatus)
      ? 18
      : normalizedStatus === "completed"
        ? 100
        : 0;
  return {
    label: scan?.progress_label || SCAN_STATUS_LABELS[normalizedStatus] || normalizedStatus.replace(/_/g, " "),
    detail: scan?.progress_detail || (normalizedStatus === "completed" ? "The report is ready to open." : "BugAudit is processing this scan in the background."),
    progress,
    active: isLiveScanStatus(normalizedStatus),
  };
}

const inputStyle = {
  width: "100%", border: "1px solid #e5e7eb", borderRadius: 10, padding: "9px 12px",
  fontSize: 13, color: "#111827", outline: "none", boxSizing: "border-box",
  background: "#fafafa", fontFamily: "'Manrope', sans-serif", transition: "border-color 0.15s, box-shadow 0.15s",
};

function FieldInput({ label, hint, children }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 7 }}>
        <label style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>
        {hint && <span style={{ fontSize: 10, color: "#9ca3af", background: "#f3f4f6", padding: "1px 6px", borderRadius: 4 }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function NewPerfModal({ onClose, onSuccess }) {
  const defaultForm = { test_profile: "load", target_url: "", method: "GET", threads: 50, ramp_up: 30, duration: 300, think_time_ms: 500, expected_status: 200 };
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [focusField, setFocusField] = useState(null);
  const [headersText, setHeadersText] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [endpointsText, setEndpointsText] = useState("");
  const [authType, setAuthType] = useState("none");
  const [authFields, setAuthFields] = useState({ token: "", username: "", password: "", api_key_name: "", api_key_value: "" });
  const [assertionFields, setAssertionFields] = useState({ response_contains: "", response_not_contains: "", header_name: "", header_value: "", response_size_bytes: "" });
  const { data: perfMeta } = useFetch("/performance/meta", []);
  const { data: walletData } = useFetch("/payment/credits", []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const selectProfile = (p) => {
    const pm = PROFILE_META[p];
    setForm(f => ({ ...f, test_profile: p, threads: Number(pm.vu), ramp_up: parseInt(pm.ramp), duration: pm.dur.includes("m") ? parseInt(pm.dur) * 60 : parseInt(pm.dur) }));
  };

  const dynInput = (k, type = "text") => (
    <input value={form[k]} onChange={e => set(k, type === "number" ? Number(e.target.value) : e.target.value)}
      type={type} onFocus={() => setFocusField(k)} onBlur={() => setFocusField(null)}
      style={{ ...inputStyle, borderColor: focusField === k ? "#2563eb" : "#e5e7eb", boxShadow: focusField === k ? "0 0 0 3px rgba(37,99,235,0.1)" : "none", background: focusField === k ? "white" : "#fafafa" }} />
  );

  const submit = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      if (!form.target_url.trim()) throw new Error("Target URL is required");
      const payload = { ...form };
      const headers = parseJsonField(headersText, "Headers");
      const body = parseJsonField(bodyText, "Request body");
      const endpoints = parseEndpointLines(endpointsText);

      if (headers) payload.headers = headers;
      if (body) payload.body = body;
      if (endpoints) payload.endpoints = endpoints;

      if (authType !== "none") {
        payload.auth = { type: authType };
        if (authType === "bearer" && authFields.token.trim()) payload.auth.token = authFields.token.trim();
        if (authType === "basic") {
          payload.auth.username = authFields.username.trim();
          payload.auth.password = authFields.password;
        }
        if (authType === "api_key") {
          payload.auth.api_key_name = authFields.api_key_name.trim();
          payload.auth.api_key_value = authFields.api_key_value.trim();
        }
      }

      const assertions = {};
      Object.entries(assertionFields).forEach(([key, value]) => {
        if (String(value ?? "").trim()) assertions[key] = key === "response_size_bytes" ? Number(value) : String(value).trim();
      });
      if (Object.keys(assertions).length) payload.assertions = assertions;

      const res = await api.post("/performance/run", payload);
      setResult(res); onSuccess?.();
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  const derivedPayload = {
    ...form,
    headers: headersText.trim() ? {} : undefined,
    body: bodyText.trim() ? {} : undefined,
    endpoints: endpointsText.trim() ? [{}] : undefined,
    auth: authType !== "none" ? { type: authType } : undefined,
    assertions: Object.values(assertionFields).some((value) => String(value ?? "").trim()) ? { enabled: true } : undefined,
  };
  const estimatedCredits = estimatePerformanceCredits(derivedPayload);
  const performanceBalance = perfMeta?.performance_credits ?? getPerformanceBucket(walletData, walletData?.scan_credits ?? walletData?.credits ?? 0);
  const reachable = perfMeta?.reachable !== false;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        style={{ background: "white", borderRadius: 22, width: "100%", maxWidth: 560, maxHeight: "92vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        <div style={{ padding: "20px 26px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{ width: 42, height: 42, borderRadius: 13, background: "linear-gradient(135deg, #fef3c7, #fed7aa)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Activity size={18} color="#d97706" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>New Performance Test</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>JMeter engine | <span style={{ fontFamily: "monospace", color: "#6b7280" }}>POST /performance/run</span></div>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}><X size={15} /></button>
        </div>
        <div style={{ overflowY: "auto", flex: 1 }}>
          <div style={{ padding: "20px 26px 0" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 16 }}>
              <div style={{ borderRadius: 14, padding: "12px 14px", background: "#fff7ed", border: "1px solid #fed7aa" }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Estimated Cost</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#ea580c", fontFamily: "'Sora', sans-serif" }}>{estimatedCredits}</div>
                <div style={{ fontSize: 11, color: "#9a3412", fontWeight: 700 }}>Performance credits</div>
              </div>
              <div style={{ borderRadius: 14, padding: "12px 14px", background: "#ecfeff", border: "1px solid #a5f3fc" }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Available Balance</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#0891b2", fontFamily: "'Sora', sans-serif" }}>{Number(performanceBalance ?? 0).toLocaleString()}</div>
                <div style={{ fontSize: 11, color: "#0f766e", fontWeight: 700 }}>Reserved for JMeter only</div>
              </div>
              <div style={{ borderRadius: 14, padding: "12px 14px", background: reachable ? "#f0fdf4" : "#fef2f2", border: `1px solid ${reachable ? "#bbf7d0" : "#fecaca"}` }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>JMeter Reachability</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: reachable ? "#16a34a" : "#dc2626", fontFamily: "'Sora', sans-serif" }}>{reachable ? "Reachable" : "Unavailable"}</div>
                <div style={{ fontSize: 10, color: "#64748b", marginTop: 4, fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{perfMeta?.jmeter_path ?? "Checking..."}</div>
              </div>
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Test Profile</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8, marginBottom: 14 }}>
              {PROFILES.map(p => {
                const pm = PROFILE_META[p];
                const active = form.test_profile === p;
                return (
                  <motion.button key={p} onClick={() => selectProfile(p)} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
                    style={{ border: `2px solid ${active ? pm.color : "#e5e7eb"}`, borderRadius: 14, padding: "12px 6px 10px", cursor: "pointer", textAlign: "center", background: active ? pm.bg : "white", transition: "all 0.15s", position: "relative", overflow: "hidden" }}>
                    {active && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: pm.color }} />}
                    <div style={{ fontSize: 9, fontWeight: 800, color: pm.color, marginBottom: 4, letterSpacing: "0.1em", fontFamily: "'Sora', sans-serif" }}>{p.toUpperCase()}</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: pm.color, fontFamily: "'Sora', sans-serif", lineHeight: 1, marginBottom: 4 }}>{pm.vu}</div>
                    <div style={{ fontSize: 9, color: "#9ca3af", lineHeight: 1.5 }}>VUs<br />{pm.dur}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>
          <div style={{ padding: "0 26px 20px" }}>
            <FieldInput label="Target URL" hint="required">
              <input value={form.target_url} onChange={e => set("target_url", e.target.value)} placeholder="https://api.yourapp.com/endpoint"
                style={{ ...inputStyle }} />
            </FieldInput>
          </div>
          <div style={{ padding: "0 26px 18px", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            <FieldInput label="HTTP Method">{dynInput("method")}</FieldInput>
            <FieldInput label="Expected Status">{dynInput("expected_status", "number")}</FieldInput>
            <FieldInput label="Threads">{dynInput("threads", "number")}</FieldInput>
            <FieldInput label="Ramp-up Seconds">{dynInput("ramp_up", "number")}</FieldInput>
            <FieldInput label="Duration Seconds">{dynInput("duration", "number")}</FieldInput>
            <FieldInput label="Think Time (ms)">{dynInput("think_time_ms", "number")}</FieldInput>
          </div>
          <div style={{ padding: "0 26px 18px", display: "grid", gap: 14 }}>
            <FieldInput label="Headers JSON" hint='{"Authorization":"Bearer ..."}'>
              <textarea value={headersText} onChange={(event) => setHeadersText(event.target.value)} rows={3} style={{ ...inputStyle, minHeight: 88, resize: "vertical", fontFamily: "monospace", background: "white" }} />
            </FieldInput>
            <FieldInput label="Request Body JSON" hint="optional">
              <textarea value={bodyText} onChange={(event) => setBodyText(event.target.value)} rows={4} style={{ ...inputStyle, minHeight: 104, resize: "vertical", fontFamily: "monospace", background: "white" }} />
            </FieldInput>
            <FieldInput label="Multi-endpoint Script" hint="METHOD URL STATUS">
              <textarea value={endpointsText} onChange={(event) => setEndpointsText(event.target.value)} rows={4} placeholder={"GET https://api.example.com/health 200\nPOST https://api.example.com/login 200"} style={{ ...inputStyle, minHeight: 104, resize: "vertical", fontFamily: "monospace", background: "white" }} />
            </FieldInput>
          </div>
          <div style={{ padding: "0 26px 18px", display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
              <FieldInput label="Auth Type">
                <select value={authType} onChange={(event) => setAuthType(event.target.value)} style={{ ...inputStyle, background: "white" }}>
                  <option value="none">None</option>
                  <option value="bearer">Bearer</option>
                  <option value="basic">Basic</option>
                  <option value="api_key">API Key</option>
                </select>
              </FieldInput>
              <div />
            </div>
            {authType === "bearer" && (
              <FieldInput label="Bearer Token">
                <input value={authFields.token} onChange={(event) => setAuthFields((prev) => ({ ...prev, token: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
              </FieldInput>
            )}
            {authType === "basic" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                <FieldInput label="Username">
                  <input value={authFields.username} onChange={(event) => setAuthFields((prev) => ({ ...prev, username: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
                </FieldInput>
                <FieldInput label="Password">
                  <input type="password" value={authFields.password} onChange={(event) => setAuthFields((prev) => ({ ...prev, password: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
                </FieldInput>
              </div>
            )}
            {authType === "api_key" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                <FieldInput label="Header Name">
                  <input value={authFields.api_key_name} onChange={(event) => setAuthFields((prev) => ({ ...prev, api_key_name: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
                </FieldInput>
                <FieldInput label="Header Value">
                  <input value={authFields.api_key_value} onChange={(event) => setAuthFields((prev) => ({ ...prev, api_key_value: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
                </FieldInput>
              </div>
            )}
          </div>
          <div style={{ padding: "0 26px 20px", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            <FieldInput label="Assert Response Contains">
              <input value={assertionFields.response_contains} onChange={(event) => setAssertionFields((prev) => ({ ...prev, response_contains: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
            </FieldInput>
            <FieldInput label="Assert Response Not Contains">
              <input value={assertionFields.response_not_contains} onChange={(event) => setAssertionFields((prev) => ({ ...prev, response_not_contains: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
            </FieldInput>
            <FieldInput label="Assert Header Name">
              <input value={assertionFields.header_name} onChange={(event) => setAssertionFields((prev) => ({ ...prev, header_name: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
            </FieldInput>
            <FieldInput label="Assert Header Value">
              <input value={assertionFields.header_value} onChange={(event) => setAssertionFields((prev) => ({ ...prev, header_value: event.target.value }))} style={{ ...inputStyle, background: "white" }} />
            </FieldInput>
          </div>
          {error && <div style={{ margin: "0 26px 16px", display: "flex", gap: 10, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "11px 14px" }}>
            <AlertTriangle size={14} color="#dc2626" /><span style={{ fontSize: 13, color: "#dc2626" }}>{error}</span>
          </div>}
          {result && <div style={{ margin: "0 26px 16px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "11px 14px" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#16a34a" }}>Test submitted | {result.display_name || "Performance test ready"}</div>
          </div>}
        </div>
        <div style={{ padding: "16px 26px", borderTop: "1px solid #f3f4f6", flexShrink: 0 }}>
          <button onClick={submit} disabled={loading || !reachable || Number(performanceBalance ?? 0) < estimatedCredits}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "13px 0", borderRadius: 11, background: loading ? "#e5e7eb" : "#111827", border: "none", color: loading ? "#9ca3af" : "white", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "'Manrope', sans-serif" }}>
            {loading ? <><Spinner size={14} color="#9ca3af" /> Starting...</> : !reachable ? <><AlertTriangle size={14} /> JMeter Unavailable</> : Number(performanceBalance ?? 0) < estimatedCredits ? <><Lock size={14} /> Allocate More Performance Credits</> : <><Play size={14} fill="currentColor" /> Start Performance Test</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

//  Performance History Page 
function PerfHistoryPage() {
  const { data, loading, error, refetch } = useFetch("/performance/history");
  const { data: perfMeta } = useFetch("/performance/meta", []);
  const [selectedRun, setSelectedRun] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const runs = Array.isArray(data) ? data : (data?.runs ?? data?.history ?? []);
  const totalRuns = runs.length;
  const completed = runs.filter(r => (r.status ?? "").toLowerCase() === "completed").length;
  const passRate = totalRuns ? Math.round((completed / totalRuns) * 100) : null;
  const failed = runs.filter(r => ["failed","error"].includes((r.status ?? "").toLowerCase())).length;
  const totalCredits = runs.reduce((sum, run) => sum + Number(run.credits_used ?? 0), 0);
  const avgLatency = completed ? Math.round(runs.filter(r => (r.status ?? "").toLowerCase() === "completed").reduce((sum, run) => sum + Number(run?.metrics?.avg_response_time_ms ?? 0), 0) / completed) : null;
  const avgThroughput = completed ? Math.round((runs.filter(r => (r.status ?? "").toLowerCase() === "completed").reduce((sum, run) => sum + Number(run?.metrics?.throughput_req_per_sec ?? 0), 0) / completed) * 100) / 100 : null;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {selectedRun && <RunDetailModal runId={selectedRun} onClose={() => setSelectedRun(null)} />}
        {showModal && <NewPerfModal onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); refetch(); }} />}
      </AnimatePresence>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 20 }}>
        <div style={{ borderRadius: 18, padding: "16px 18px", background: perfMeta?.reachable === false ? "#fef2f2" : "#ecfeff", border: `1px solid ${perfMeta?.reachable === false ? "#fecaca" : "#a5f3fc"}` }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>JMeter Reachability</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: perfMeta?.reachable === false ? "#dc2626" : "#0891b2", fontFamily: "'Sora', sans-serif" }}>{perfMeta?.reachable === false ? "Unavailable" : "Ready"}</div>
          <div style={{ fontSize: 11, color: "#475569", marginTop: 5, lineHeight: 1.5 }}>Dashboard reports and execution stay bound to the backend JMeter path.</div>
        </div>
        <div style={{ borderRadius: 18, padding: "16px 18px", background: "#fff7ed", border: "1px solid #fed7aa" }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Performance Balance</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#ea580c", fontFamily: "'Sora', sans-serif" }}>{Number(perfMeta?.performance_credits ?? 0).toLocaleString()}</div>
          <div style={{ fontSize: 11, color: "#9a3412", marginTop: 5 }}>Only this bucket can launch performance runs.</div>
        </div>
      </div>
      <div style={{ ...dashboardStatGridStyle, marginBottom: 24 }}>
        <StatCard label="Total Runs"    value={loading ? null : totalRuns}                   loading={loading} icon={Activity}      color="#2563eb" sparkData={[2,4,3,7,5,8,6,9]} sub="All time" />
        <StatCard label="Completed"     value={loading ? null : completed}                   loading={loading} icon={CheckCircle}   color="#16a34a" trendPct={5} trendUp sub="vs last period" />
        <StatCard label="Avg Latency"   value={loading || avgLatency === null ? null : `${avgLatency}ms`} loading={loading} icon={Radar} color="#7c3aed" sub="Completed runs" />
        <StatCard label="Credits Spent" value={loading ? null : totalCredits}                 loading={loading} icon={ZapIcon} color="#d97706" sub={avgThroughput != null ? `Avg throughput ${avgThroughput} req/s` : "Performance wallet consumption"} />
      </div>
      <Card>
        <CardHeader title="Performance Run History" sub="GET /performance/history | All JMeter runs"
          right={<>
            <ActionBtn onClick={refetch} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
            <ActionBtn onClick={() => setShowModal(true)} icon={Plus} variant="primary">New Test</ActionBtn>
          </>} />
        {error && <div style={{ color: "#dc2626", fontSize: 13, padding: 24 }}>Error: {error}</div>}
        {!error && (
          <DataTable cols={["Test Run", "Profile", "Status", "Credits", "Latency", "Throughput", "Started", "Actions"]} loading={loading} emptyTitle="No performance runs yet"
            rows={runs.map(r => [
              <div style={{ minWidth: 190 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getPerformanceRunLabel(r)}</div>
                <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{toRenderableText(r.display_name, getPerformanceRunHeadline(r))}</div>
              </div>,
              <ProfileBadge profile={r.test_profile ?? r.profile ?? "custom"} />,
              <StatusPill status={r.status} />,
              r.credits_used != null ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "#d97706" }}><ZapIcon size={11} />{r.credits_used}</span> : "-",
              r?.metrics?.avg_response_time_ms != null ? `${r.metrics.avg_response_time_ms}ms` : "-",
              r?.metrics?.throughput_req_per_sec != null ? `${r.metrics.throughput_req_per_sec} req/s` : "-",
              r.started_at ? new Date(r.started_at).toLocaleString() : "-",
              <div style={{ display: "flex", gap: 6 }}>
                <ActionBtn onClick={() => setSelectedRun(r.run_id)} icon={Eye} variant="success" size="xs">View</ActionBtn>
                <ActionBtn onClick={() => setSelectedRun(r.run_id)} icon={FileText} variant="ghost" size="xs">Report</ActionBtn>
              </div>,
            ])}
          />
        )}
      </Card>
    </motion.div>
  );
}

//  Time-aware greeting 
function getGreeting(name, context = {}) {
  const person = name ?? "there";
  const runningScans = Number(context.runningScans ?? 0);
  const failedScans = Number(context.failedScans ?? 0);
  const hasScans = Boolean(context.hasScans);
  const hasPerfRuns = Boolean(context.hasPerfRuns);
  const latestScanName = toRenderableText(context.latestScanName, "");

  if (runningScans > 0) {
    return {
      text: `${runningScans} audit${runningScans === 1 ? "" : "s"} in flight, ${person}.`,
      sub: "BugAudit is unpacking source code, refreshing findings, and updating the dashboard live.",
    };
  }

  if (failedScans > 0) {
    return {
      text: `Let's stabilise the audit lane, ${person}.`,
      sub: latestScanName
        ? `${latestScanName} needs attention before the next pass.`
        : "One of the recent runs needs attention before the next pass.",
    };
  }

  if (!hasScans && !hasPerfRuns) {
    return {
      text: `Your release workspace is ready, ${person}.`,
      sub: "Launch a code scan, security audit, or performance test to build your first baseline.",
    };
  }

  if (latestScanName) {
    return {
      text: `BugAudit is watching the pipeline, ${person}.`,
      sub: `${latestScanName} is the latest code signal in this workspace.`,
    };
  }

  return {
    text: `Your audit workspace is lined up, ${person}.`,
    sub: "Track code quality, security posture, and performance from one dashboard.",
  };
}

//  Overview Page 
function OverviewPage({ setPage, health, healthLoading, setShowPricing, user, credits, creditsData, creditsLoading, currentUser, onToolBlocked }) {
  const { data: historyData, loading: histLoading, refetch } = useFetch("/performance/history");
  const { data: scanHistoryData, loading: scanHistLoading, refetch: refetchScans } = useFetch("/scan/history");
  const [showScanModal, setShowScanModal] = useState(false);
  const [scanModalEngine, setScanModalEngine] = useState("codescan");
  const [showPerfModal, setShowPerfModal] = useState(false);
  const [scanToast, setScanToast] = useState(null);
  const [selectedScan, setSelectedScan] = useState(null);
  const hasAccess = (toolId) => !creditsData || hasToolAccess(creditsData, toolId);
  const requestUpgrade = (toolId) => {
    if (typeof onToolBlocked === "function") {
      onToolBlocked(toolId);
      return;
    }
    setScanToast({ message: getUpgradeMessage(toolId), type: "warning" });
    setShowPricing(true);
  };
  const openOverviewScanModal = (engineId = "codescan") => {
    if (engineId === "security" && !hasAccess("security")) {
      requestUpgrade("security");
      return;
    }
    setScanModalEngine(engineId === "security" ? "security" : "codescan");
    setShowScanModal(true);
  };
  const openOverviewPerformanceModal = () => {
    if (!hasAccess("performance")) {
      requestUpgrade("performance");
      return;
    }
    setShowPerfModal(true);
  };

  const recentScans = (() => {
    const list = Array.isArray(scanHistoryData) ? scanHistoryData : (scanHistoryData?.scans ?? scanHistoryData?.history ?? []);
    return [...list].sort((a, b) => new Date(b.started_at ?? 0) - new Date(a.started_at ?? 0)).slice(0, 5);
  })();
  const hasLiveScans = recentScans.some((scan) => isLiveScanStatus(scan?.status) || isLiveScanStatus(scan?.progress_stage));

  useEffect(() => {
    if (!hasLiveScans) return undefined;
    const intervalId = setInterval(() => {
      refetchScans();
    }, 4000);
    return () => clearInterval(intervalId);
  }, [hasLiveScans, refetchScans]);

  const handleScanSuccess = (result) => {
    setShowScanModal(false);
    refetchScans();
    const engineMeta = SCAN_ENGINE_META[result?.engine === "security" ? "security" : "codescan"];
    const sourceLabel = result?.display_name || engineMeta.label;
    if (result?.status === "completed") {
      setScanToast({ message: `${engineMeta.label} completed for ${sourceLabel} - ${result.credits_used ?? 0} credits used`, type: "success" });
    } else {
      setScanToast({ message: `${engineMeta.label} queued for ${sourceLabel}`, type: "running" });
      setTimeout(() => setPage(result?.engine === "security" ? "security" : "scans"), 1500);
    }
  };

  const runs = Array.isArray(historyData) ? historyData : (historyData?.runs ?? historyData?.history ?? []);
  const recentRuns = [...runs].sort((a, b) => new Date(b.started_at ?? 0) - new Date(a.started_at ?? 0)).slice(0, 5);
  const completed = runs.filter(r => (r.status ?? "").toLowerCase() === "completed").length;
  const passRate = runs.length ? Math.round((completed / runs.length) * 100) : null;
  const failed = runs.filter(r => ["failed","error"].includes((r.status ?? "").toLowerCase())).length;

  const profileCounts = {};
  runs.forEach(r => { const p = r.test_profile ?? "custom"; profileCounts[p] = (profileCounts[p] || 0) + 1; });
  const donutSegs = Object.entries(profileCounts).map(([p, c]) => ({ color: PROFILE_META[p]?.color ?? "#9ca3af", value: c, label: p }));

  const latestScan = recentScans[0] ?? null;
  const latestScanStatus = (latestScan?.status ?? "unknown").toUpperCase();
  const latestRun = recentRuns[0] ?? null;
  const runningScans = recentScans.filter((scan) => isLiveScanStatus(scan?.status) || isLiveScanStatus(scan?.progress_stage)).length;
  const failedScans = recentScans.filter((scan) => ["failed", "error"].includes((scan.status ?? "").toLowerCase())).length;
  const greeting = getGreeting(getUserDisplay(user).split(" ")[0], {
    runningScans,
    failedScans,
    hasScans: recentScans.length > 0,
    hasPerfRuns: runs.length > 0,
    latestScanName: latestScan ? getScanDisplayName(latestScan) : "",
  });
  const activePlan = creditsData?.active_plan;
  const activePlanName = toRenderableText(creditsData?.active_plan_name, "");
  const activePlanBilling = toRenderableText(creditsData?.active_plan_billing, "");
  const planMeta = activePlan ? PLAN_META[activePlan] : null;
  const performanceBalance = getPerformanceBucket(creditsData, credits);
  const nextStep = (() => {
    if (latestScan && ["failed", "error"].includes((latestScan.status ?? "").toLowerCase())) {
      return {
        title: "Investigate the latest audit",
        body: `${getScanDisplayName(latestScan)} finished with issues. Open the relevant workspace to review findings or scanner setup.`,
        actionLabel: getScanEngine(latestScan) === "security" ? "Open Security Workspace" : "Open Scan History",
        action: () => setPage(getScanEngine(latestScan) === "security" ? "security" : "scans"),
      };
    }
    if (runningScans > 0) {
      return {
        title: "Watch live pipeline activity",
        body: "A scan is still running. Open the workspace to follow status changes and inspect the report as soon as it lands.",
        actionLabel: "Open Scan History",
        action: () => setPage("scans"),
      };
    }
    if (!latestScan) {
      return {
        title: "Create your first baseline",
        body: "Kick off a code scan or security audit so the dashboard can start tracking quality, risk, and report history.",
        actionLabel: "Launch New Scan",
        action: () => openOverviewScanModal("codescan"),
      };
    }
    if (performanceBalance <= 0) {
      return {
        title: "Refill performance capacity",
        body: "Your audit data is in place. Add performance credits when you want to benchmark response time and throughput next.",
        actionLabel: "Open Billing",
        action: () => setPage("billing"),
      };
    }
    return {
      title: "Extend the signal with performance",
      body: latestRun
        ? `Your latest load baseline is ${getPerformanceRunLabel(latestRun)}. Launch another run when you want to compare regressions.`
        : "Code and security coverage are in place. Add a performance run to benchmark latency, throughput, and failure rate.",
      actionLabel: latestRun ? "Open Performance Runs" : "Start Performance Test",
      action: () => latestRun ? setPage("performance") : openOverviewPerformanceModal(),
    };
  })();

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {selectedScan && <ScanDetailModal runId={selectedScan} currentUser={currentUser} onClose={() => setSelectedScan(null)} />}
        {showScanModal && <NewScanModal onClose={() => setShowScanModal(false)} onSuccess={handleScanSuccess} defaultEngine={scanModalEngine} />}
        {showPerfModal && <NewPerfModal onClose={() => setShowPerfModal(false)} onSuccess={() => { setShowPerfModal(false); refetch(); }} />}
        {scanToast && <ScanToast message={scanToast.message} type={scanToast.type} onClose={() => setScanToast(null)} />}
      </AnimatePresence>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16, marginBottom: 24 }}>
        <div style={{ background: "linear-gradient(135deg, #ffffff, #f8fbff)", border: "1px solid #e5eefb", borderRadius: 24, padding: "24px 26px", boxShadow: "0 10px 30px rgba(37,99,235,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 20, padding: "4px 10px" }}>
                <motion.div animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                  style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a" }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: "#15803d", letterSpacing: "0.08em" }}>PIPELINE LIVE</span>
              </div>
              {activePlanName && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, background: planMeta ? `${planMeta.color}12` : "#eff6ff", border: `1px solid ${planMeta ? `${planMeta.color}30` : "#bfdbfe"}`, borderRadius: 20, padding: "4px 10px" }}>
                  {planMeta ? <planMeta.icon size={12} color={planMeta.color} /> : <Package size={12} color="#2563eb" />}
                  <span style={{ fontSize: 10, fontWeight: 700, color: planMeta?.color ?? "#2563eb", letterSpacing: "0.04em" }}>{activePlanName}</span>
                </div>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, background: "white", border: "1px solid #e5e7eb", borderRadius: 10, padding: "8px 14px", fontSize: 13, color: "#374151", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
                <Calendar size={14} color="#6b7280" />
                <span style={{ fontSize: 12, color: "#374151", fontWeight: 500 }}>Jan - Apr 2026</span>
                <ChevronDown size={13} color="#9ca3af" />
              </div>
              <ActionBtn onClick={() => { setScanModalEngine("codescan"); setShowScanModal(true); }} icon={Plus} variant="primary" size="md">New Scan</ActionBtn>
            </div>
          </div>

          <h1 style={{ fontSize: 30, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0, lineHeight: 1.08, letterSpacing: "-0.03em", maxWidth: 560 }}>
            {greeting.text}
          </h1>
          <p style={{ fontSize: 14, color: "#6b7280", margin: "10px 0 0", fontWeight: 500, maxWidth: 580 }}>{greeting.sub}</p>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
            <ActionBtn onClick={() => setPage("scans")} icon={Shield} variant="ghost" size="sm">Scan History</ActionBtn>
            <ActionBtn onClick={() => setPage("security")} icon={ScanLine} variant="ghost" size="sm">Security Workspace</ActionBtn>
            <ActionBtn onClick={() => setPage("codepulse")} icon={Radar} variant="ghost" size="sm">CodePulse</ActionBtn>
            <ActionBtn onClick={() => setPage("supplylens")} icon={Package} variant="ghost" size="sm">SupplyLens</ActionBtn>
            <ActionBtn onClick={openOverviewPerformanceModal} icon={Activity} variant="ghost" size="sm">New Performance Test</ActionBtn>
            <ActionBtn onClick={() => setPage("billing")} icon={CreditCard} variant="ghost" size="sm">Billing</ActionBtn>
            <ActionBtn onClick={() => setShowPricing(true)} icon={Sparkles} variant="ghost" size="sm">Plans</ActionBtn>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginTop: 18 }}>
            <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 16, padding: "14px 16px" }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Active Plan</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{activePlanName || "Free workspace"}</div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>{activePlanBilling ? `${activePlanBilling} billing` : "Upgrade for larger scan quotas"}</div>
            </div>
            <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 16, padding: "14px 16px" }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Credit Pools</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{creditsLoading && !Number.isFinite(credits) ? "..." : `${getPerformanceBucket(creditsData, credits).toLocaleString()} perf`}</div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>{creditsLoading && !Number.isFinite(credits) ? "Loading balances" : `${getCreditAllocation(creditsData, credits).codescan.toLocaleString()} scan • ${getCreditAllocation(creditsData, credits).codepulse.toLocaleString()} pulse • ${getCreditAllocation(creditsData, credits).supplylens.toLocaleString()} sbom`}</div>
            </div>
            <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 16, padding: "14px 16px" }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Backend Status</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: health ? "#16a34a" : "#dc2626", fontFamily: "'Sora', sans-serif" }}>{healthLoading ? "Checking" : health ? "Online" : "Offline"}</div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>Live health signal from the API</div>
            </div>
          </div>
        </div>

        <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 24, padding: "22px 22px 20px", boxShadow: "0 10px 24px rgba(15,23,42,0.04)", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Usage Guardrails</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Scan pool is isolated</div>
            </div>
            <div style={{ width: 42, height: 42, borderRadius: 14, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={18} color="#16a34a" />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { label: "Scan pipelines", value: "Scans draw from dedicated buckets", color: "#16a34a", bg: "#f0fdf4" },
              { label: "Performance tests", value: "Uses performance credits only", color: "#0891b2", bg: "#ecfeff" },
              { label: "Latest code scan", value: latestScan ? getScanDisplayName(latestScan) : "No scans yet", status: latestScan ? latestScanStatus : null, color: "#2563eb", bg: "#eff6ff" },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 14px", borderRadius: 16, background: item.bg }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#475569" }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: item.color, fontWeight: 800, marginTop: 3, lineHeight: 1.45, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{item.value}</div>
                  {item.status && <div style={{ fontSize: 11, color: item.color, fontWeight: 700, marginTop: 5 }}>{item.status}</div>}
                </div>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: item.color, flexShrink: 0 }} />
              </div>
            ))}
          </div>

          <div style={{ borderRadius: 18, padding: "16px 16px 14px", background: "#111827", color: "white" }}>
            <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>{nextStep.title}</div>
            <div style={{ fontSize: 12, lineHeight: 1.65, color: "#cbd5e1", marginBottom: 12 }}>
              {nextStep.body}
            </div>
            <ActionBtn onClick={nextStep.action} icon={ArrowRight} variant="primary" size="sm">{nextStep.actionLabel}</ActionBtn>
          </div>
        </div>
      </div>

      <div style={{ ...dashboardStatGridStyle, marginBottom: 24 }}>
        <StatCard label="Total Runs"  value={histLoading ? null : runs.length.toLocaleString()} loading={histLoading} icon={Activity}      color="#2563eb" trendPct={5.4} trendUp sub="vs last month" sparkData={[3,5,4,8,6,9,7,12]} />
        <StatCard label="Completed"   value={histLoading ? null : completed.toLocaleString()}   loading={histLoading} icon={CheckCircle}   color="#16a34a" trendPct={3}   trendUp sub="vs last month" sparkData={[1,3,2,5,4,7,5,8]} />
        <StatCard label="Pass Rate"   value={histLoading || passRate === null ? null : `${passRate}%`} loading={histLoading} icon={TrendingUp} color="#0891b2" trendPct={7.8} trendUp sub="vs last month" sparkData={[60,72,68,80,75,88,83,92]} />
        <StatCard label="Failed Runs" value={histLoading ? null : failed.toLocaleString()}      loading={histLoading} icon={AlertTriangle} color="#dc2626" trendPct={2.7} trendUp={false} sub="vs last month" sparkData={[4,3,5,2,4,1,3,2]} />
      </div>

      <div style={{ ...dashboardSplitGridStyle, marginBottom: 20 }}>
        <motion.div whileHover={{ y: -3, boxShadow: "0 16px 40px rgba(37,99,235,0.1)" }}
          style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "22px 24px", position: "relative", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #2563eb, #0891b2)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, background: "linear-gradient(135deg, #eff6ff, #dbeafe)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={20} color="#2563eb" />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#16a34a", background: "#dcfce7", padding: "3px 10px", borderRadius: 20, border: "1px solid #bbf7d0" }}>Live</span>
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>Code Security Scan</div>
          <div style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.6, marginBottom: 18 }}>Scan any GitHub repo or ZIP for vulnerabilities using SonarQube.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <ActionBtn onClick={() => openOverviewScanModal("codescan")} icon={Play} variant="primary" size="sm">Run Scan</ActionBtn>
            <ActionBtn onClick={() => setPage("scans")} icon={ArrowRight} variant="ghost" size="sm">History</ActionBtn>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -3, boxShadow: "0 16px 40px rgba(217,119,6,0.1)" }}
          style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "22px 24px", position: "relative", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #d97706, #f59e0b)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, background: "linear-gradient(135deg, #fef3c7, #fed7aa)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Activity size={20} color="#d97706" />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#16a34a", background: "#dcfce7", padding: "3px 10px", borderRadius: 20, border: "1px solid #bbf7d0" }}>Live</span>
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>Performance Test</div>
          <div style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.6, marginBottom: 18 }}>Run JMeter load tests. Pick smoke, load, stress, soak, or spike profiles.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <ActionBtn onClick={openOverviewPerformanceModal} icon={Play} variant="primary" size="sm">Run Test</ActionBtn>
            <ActionBtn onClick={() => setPage("performance")} icon={ArrowRight} variant="ghost" size="sm">History</ActionBtn>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -3, boxShadow: "0 16px 40px rgba(22,163,74,0.1)" }}
          style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "22px 24px", position: "relative", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #16a34a, #0f766e)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, background: "linear-gradient(135deg, #dcfce7, #bbf7d0)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ScanLine size={20} color="#15803d" />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#16a34a", background: "#dcfce7", padding: "3px 10px", borderRadius: 20, border: "1px solid #bbf7d0" }}>New</span>
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>Security Audit</div>
          <div style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.6, marginBottom: 18 }}>Run Snyk + OSV.dev across GitHub repos or ZIP uploads and review the dedicated security report inline.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <ActionBtn onClick={() => openOverviewScanModal("security")} icon={Play} variant="primary" size="sm">Run Audit</ActionBtn>
            <ActionBtn onClick={() => setPage("security")} icon={ArrowRight} variant="ghost" size="sm">Workspace</ActionBtn>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -3, boxShadow: "0 16px 40px rgba(8,145,178,0.1)" }}
          style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "22px 24px", position: "relative", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #0f766e, #0891b2)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, background: "linear-gradient(135deg, #ecfeff, #cffafe)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Radar size={20} color="#0f766e" />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#16a34a", background: "#dcfce7", padding: "3px 10px", borderRadius: 20, border: "1px solid #bbf7d0" }}>New</span>
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>CodePulse</div>
          <div style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.6, marginBottom: 18 }}>Inspect codebase health, file risk, duplication drift, and health-score grades without running a full scanner pipeline.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <ActionBtn onClick={() => setPage("codepulse")} icon={ArrowRight} variant="primary" size="sm">Open CodePulse</ActionBtn>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -3, boxShadow: "0 16px 40px rgba(234,88,12,0.1)" }}
          style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, padding: "22px 24px", position: "relative", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #ea580c, #f97316)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, background: "linear-gradient(135deg, #fff7ed, #ffedd5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Package size={20} color="#c2410c" />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#16a34a", background: "#dcfce7", padding: "3px 10px", borderRadius: 20, border: "1px solid #bbf7d0" }}>New</span>
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif", marginBottom: 6 }}>SupplyLens</div>
          <div style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.6, marginBottom: 18 }}>Generate CycloneDX SBOMs, inspect dependency ecosystems, and export component inventories with license and scope metadata.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <ActionBtn onClick={() => setPage("supplylens")} icon={ArrowRight} variant="primary" size="sm">Open SupplyLens</ActionBtn>
          </div>
        </motion.div>
      </div>

      {/* Latest Report Banner - shows the most recent completed scan with a report */}
      <LatestReportBanner scans={recentScans} setPage={setPage} onPreview={setSelectedScan} />


      <div style={{ ...dashboardSplitGridStyle, marginBottom: 20 }}>
          <Card>
            <CardHeader title="Recent Code Scans" sub="GET /scan/history | Latest 5"
              right={<ActionBtn onClick={() => setPage("scans")} icon={ArrowRight} variant="ghost" size="xs">View All</ActionBtn>} />
          <DataTable cols={["Scan", "Source", "Status", "Credits", "Started", "Action"]} loading={scanHistLoading} emptyTitle="No scans yet"
            rows={recentScans.map(s => [
              <div style={{ minWidth: 190 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getScanRunLabel(s)}</div>
                <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{getScanEngineMeta(s).label}</div>
              </div>,
              <div style={{ minWidth: 170 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{getScanDisplayName(s)}</div>
                <div style={{ fontSize: 11, color: "#9ca3af", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.type === "github" ? "GitHub repository" : "Uploaded ZIP package"}</div>
              </div>,
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <StatusPill status={s.status} />
                {(isLiveScanStatus(s?.status) || isLiveScanStatus(s?.progress_stage)) && <Spinner size={11} color="#ca8a04" />}
              </div>,
              s.credits_used != null ? <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12, fontWeight: 700, color: "#d97706" }}><ZapIcon size={10} />{s.credits_used}</span> : "-",
              renderCompactDateTime(s.started_at),
              <ActionBtn onClick={() => setSelectedScan(s.run_id)} icon={Eye} variant="blue" size="xs">
                {getScanReportMeta(s.result ?? {}).available ? "Report" : "Analysis"}
              </ActionBtn>,
            ])}
          />
        </Card>

        <Card>
          <CardHeader title="Recent Performance Runs" sub="GET /performance/history | Latest 5"
            right={<ActionBtn onClick={() => setPage("performance")} icon={ArrowRight} variant="ghost" size="xs">View All</ActionBtn>} />
          <DataTable cols={["Test Run", "Profile", "Status", "Started"]} loading={histLoading} emptyTitle="No runs yet"
            rows={recentRuns.map(r => [
              <div style={{ minWidth: 190 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getPerformanceRunLabel(r)}</div>
                <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{toRenderableText(r.display_name, getPerformanceRunHeadline(r))}</div>
              </div>,
              <ProfileBadge profile={r.test_profile ?? r.profile ?? "custom"} />,
              <StatusPill status={r.status} />,
              r.started_at ? new Date(r.started_at).toLocaleString() : "-",
            ])}
          />
        </Card>
      </div>

      <div style={{ ...dashboardRailGridStyle }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }} />

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card>
            <CardHeader title="Profile Distribution" sub="Test type breakdown" />
            <div style={{ padding: "18px 20px" }}>
              {donutSegs.length > 0 ? (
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
              ) : (
                <div style={{ padding: "24px 0", textAlign: "center" }}>
                  <BarChart2 size={28} color="#e5e7eb" style={{ margin: "0 auto 8px" }} />
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>No runs yet</div>
                </div>
              )}
            </div>
          </Card>
          <Card>
            <CardHeader title="Schedule" />
            <div style={{ padding: "16px 20px 20px" }}>
              <CalendarWidget
                events={[
                  ...recentScans.map((scan) => ({
                    date: scan.finished_at ?? scan.started_at,
                    title: `${(scan.status ?? "").toLowerCase() === "completed" ? "Scan completed" : "Scan activity"} | ${getScanDisplayName(scan)}`,
                    description: `${scan.type === "github" ? "GitHub" : "ZIP"} scan ${(scan.status ?? "").toLowerCase()}${scan.credits_used != null ? ` | ${scan.credits_used} credits used` : ""}.`,
                    color: ["failed", "error"].includes((scan.status ?? "").toLowerCase()) ? "#dc2626" : (scan.status ?? "").toLowerCase() === "running" ? "#d97706" : "#2563eb",
                  })),
                  ...recentRuns.map((run) => ({
                    date: run.finished_at ?? run.started_at,
                    title: `Performance run | ${getPerformanceRunLabel(run)}`,
                    description: `${run.test_profile ?? run.profile ?? "custom"} profile ${(run.status ?? "").toLowerCase()} on the pipeline.`,
                    color: ["failed", "error"].includes((run.status ?? "").toLowerCase()) ? "#dc2626" : "#16a34a",
                  })),
                ]}
              />
            </div>
          </Card>
          <Card>
            <CardHeader title="Coming Soon" />
            <div style={{ padding: "10px 16px 16px" }}>
              {[
                { name: "Pipeline",       icon: GitBranch, color: "#7c3aed", bg: "#f5f3ff" },
                { name: "Data Ingestion", icon: Database,  color: "#0891b2", bg: "#ecfeff" },
                { name: "AI Engine",      icon: Cpu,       color: "#d97706", bg: "#fffbeb" },
                { name: "Storage",        icon: Box,       color: "#16a34a", bg: "#f0fdf4" },
              ].map((m, i) => (
                <div key={m.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 3 ? "1px solid #f5f5f5" : "none" }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: m.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <m.icon size={15} color={m.color} />
                  </div>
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

//  Latest Report Banner (used in OverviewPage) 
function LatestReportBanner({ scans, setPage, onPreview }) {
  const [latestDetail, setLatestDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Find the most recent completed scan
  const latestCompleted = [...(scans ?? [])]
    .filter(s => (s.status ?? "").toLowerCase() === "completed")
    .sort((a, b) => new Date(b.started_at ?? 0) - new Date(a.started_at ?? 0))[0];

  useEffect(() => {
    if (!latestCompleted?.run_id) return;
    setDetailLoading(true);
    api.get(`/scan/${latestCompleted.run_id}`)
      .then(d => setLatestDetail(d))
      .catch(() => {})
      .finally(() => setDetailLoading(false));
  }, [latestCompleted?.run_id]);

  if (!latestCompleted && !detailLoading) return null;

  const result = latestDetail?.result ?? {};
  const summary = getScanSummary(result);
  const score = getSecurityScore(result);
  const hasReport = getScanReportMeta(result).available;
  const reportUrl = getScanReportMeta(result).url;
  const riskLevel = (summary.risk_level ?? "-").toUpperCase();
  const totalIssues = summary.issues_total ?? getScanIssues(result).length ?? 0;
  const critical = summary.critical_issues ?? 0;
  const major = summary.major_issues ?? 0;
  const riskColor = { CRITICAL: "#dc2626", HIGH: "#ea580c", MEDIUM: "#d97706", LOW: "#16a34a" }[riskLevel] ?? "#6b7280";
  const scoreColor = score !== null ? (score >= 80 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626") : "#6b7280";
  const sourceName = latestCompleted ? getScanDisplayName(latestCompleted) : "Latest scan";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        borderRadius: 18, padding: "20px 24px", marginBottom: 20,
        position: "relative", overflow: "hidden",
        boxShadow: "0 8px 32px rgba(15,23,42,0.18)",
      }}
    >
      {/* Rainbow accent bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #6366f1, #2563eb, #0891b2, #16a34a)" }} />
      {/* Glow orb */}
      <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        {/* Icon */}
        <div style={{ width: 48, height: 48, borderRadius: 14, background: "rgba(99,102,241,0.18)", border: "1px solid rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <FileText size={20} color="#818cf8" />
        </div>

        {/* Title + subtitle */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: "white", fontFamily: "'Sora', sans-serif" }}>Latest Audit Report</span>
            {riskLevel !== "-" && (
              <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 20, background: `${riskColor}22`, color: riskColor, border: `1px solid ${riskColor}40` }}>
                {riskLevel} RISK
              </span>
            )}
          </div>
          {detailLoading ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Spinner size={12} color="#6366f1" />
              <span style={{ fontSize: 12, color: "#64748b" }}>Loading report data...</span>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
              <div style={{ fontSize: 12, color: "#cbd5e1", maxWidth: 260, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {sourceName}
              </div>
              {score !== null && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: scoreColor, fontFamily: "'Sora', sans-serif" }}>{score}</span>
                  <span style={{ fontSize: 11, color: "#64748b" }}>/100 score</span>
                </div>
              )}
              <div style={{ fontSize: 12, color: "#94a3b8" }}>
                <span style={{ fontWeight: 700, color: "white" }}>{totalIssues}</span> issues
                {critical > 0 && <span style={{ color: "#f87171", marginLeft: 6, fontWeight: 700 }}>| {critical} critical</span>}
                {major > 0 && <span style={{ color: "#fbbf24", marginLeft: 6, fontWeight: 600 }}>| {major} major</span>}
              </div>
              <div style={{ fontSize: 11, color: "#475569" }}>
                {latestCompleted?.started_at ? new Date(latestCompleted.started_at).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : ""}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, flexShrink: 0, flexWrap: "wrap" }}>
          {hasReport && (
            <motion.button onClick={() => onPreview?.(latestCompleted?.run_id)} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #4f46e5)", border: "none", color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer", boxShadow: "0 3px 12px rgba(99,102,241,0.35)" }}>
              <Eye size={12} /> Report
            </motion.button>
          )}
          <motion.button onClick={() => setPage("reports")} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 10, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#e2e8f0", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            <FileText size={12} /> All Reports
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

//  Reports Page 
function ReportScoreRing({ score, size = 72 }) {
  const r = 28, cx = size / 2, cy = size / 2, circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score ?? 0));
  const dash = (pct / 100) * circ;
  const color = pct >= 80 ? "#16a34a" : pct >= 50 ? "#d97706" : "#dc2626";
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f3f4f6" strokeWidth="7" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="7"
        strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={circ / 4}
        strokeLinecap="round" style={{ transform: "rotate(-90deg)", transformOrigin: `${cx}px ${cy}px` }} />
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fill={color} fontSize="13" fontWeight="800" fontFamily="'Sora', sans-serif">{pct}</text>
    </svg>
  );
}

function ReportScanRow({ scan, onOpenReport }) {
  const result = scan.result ?? {};
  const summary = getScanSummary(result);
  const score = getSecurityScore(result);
  const engineMeta = getScanEngineMeta(scan);
  const riskLevel = (summary.risk_level ?? result.risk_level ?? "-").toUpperCase();
  const totalIssues = summary.issues_total ?? getScanIssues(result).length ?? null;
  const critical = summary.critical_issues ?? 0;
  const major = summary.major_issues ?? summary.high_issues ?? 0;
  const { available: hasReport, url: reportUrl } = getScanReportMeta(result);
  const riskColor = { CRITICAL: "#dc2626", HIGH: "#ea580c", MEDIUM: "#d97706", LOW: "#16a34a" }[riskLevel] ?? "#6b7280";
  const sourceName = getScanDisplayName(scan);
  const sourceContext = getScanSourceContext(scan);

  return (
    <motion.div
      whileHover={{ background: "#fafafa" }}
      style={{ padding: "16px 22px", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "center", gap: 16, cursor: "default", transition: "background 0.1s", flexWrap: "wrap" }}
    >
      {/* Score ring */}
      <div style={{ flexShrink: 0 }}>
        {score !== null ? (
          <ReportScoreRing score={score} size={64} />
        ) : (
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={22} color="#d1d5db" />
          </div>
        )}
      </div>

      {/* Main info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: "#6b7280", background: "#f3f4f6", padding: "2px 8px", borderRadius: 5 }}>{getScanRunLabel(scan)}</span>
          <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: scan.type === "github" ? "#eff6ff" : "#f5f3ff", color: scan.type === "github" ? "#2563eb" : "#7c3aed" }}>
            {scan.type === "github" ? "GitHub" : "ZIP"}
          </span>
          <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: engineMeta.bg, color: engineMeta.color, border: `1px solid ${engineMeta.border}` }}>
            {engineMeta.label}
          </span>
          <StatusPill status={scan.status} />
          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: hasReport ? "#ecfdf5" : "#fef2f2", color: hasReport ? "#15803d" : "#b91c1c", border: hasReport ? "1px solid #bbf7d0" : "1px solid #fecaca" }}>
            {hasReport ? "REPORT READY" : "REPORT MISSING"}
          </span>
          {riskLevel !== "-" && (
            <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 20, background: `${riskColor}15`, color: riskColor, border: `1px solid ${riskColor}25` }}>
              {riskLevel} RISK
            </span>
          )}
        </div>
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#111827", lineHeight: 1.4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{sourceName}</div>
          <div style={{ fontSize: 11, color: "#9ca3af", lineHeight: 1.4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{sourceContext}</div>
        </div>
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          {totalIssues !== null && (
            <div style={{ fontSize: 12, color: "#374151" }}>
              <span style={{ fontWeight: 700, color: "#111827" }}>{totalIssues}</span>
              <span style={{ color: "#9ca3af", marginLeft: 3 }}>issues</span>
            </div>
          )}
          {critical > 0 && (
            <div style={{ fontSize: 12, color: "#dc2626", display: "flex", alignItems: "center", gap: 3 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#dc2626", flexShrink: 0, display: "inline-block" }} />
              <span style={{ fontWeight: 700 }}>{critical}</span>
              <span style={{ color: "#9ca3af", marginLeft: 1 }}>critical</span>
            </div>
          )}
          {major > 0 && (
            <div style={{ fontSize: 12, color: "#d97706", display: "flex", alignItems: "center", gap: 3 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#d97706", flexShrink: 0, display: "inline-block" }} />
              <span style={{ fontWeight: 700 }}>{major}</span>
              <span style={{ color: "#9ca3af", marginLeft: 1 }}>major</span>
            </div>
          )}
          <div style={{ fontSize: 11, color: "#9ca3af" }}>
            {scan.started_at ? new Date(scan.started_at).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-"}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 8, flexShrink: 0, marginLeft: "auto", flexWrap: "wrap", justifyContent: "flex-end" }}>
        <motion.button
          onClick={() => onOpenReport(scan.run_id)}
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, background: hasReport ? "linear-gradient(135deg, #6366f1, #4f46e5)" : "#f0fdf4", border: hasReport ? "none" : "1px solid #bbf7d0", color: hasReport ? "white" : "#16a34a", fontSize: 12, fontWeight: 700, cursor: "pointer", boxShadow: hasReport ? "0 2px 8px rgba(99,102,241,0.25)" : "none" }}
        >
          <Eye size={11} /> {hasReport ? "Report" : "Analysis"}
        </motion.button>
        {reportUrl ? (
          <a
            href={api.downloadUrl(reportUrl)}
            download
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8", fontSize: 12, fontWeight: 700, textDecoration: "none" }}
          >
            <Download size={11} /> Download HTML
          </a>
        ) : null}
      </div>
    </motion.div>
  );
}

function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [activeReport, setActiveReport] = useState(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const [sourceData, heliosData] = await Promise.all([
        api.get("/helios/report-sources"),
        api.get("/helios/runs"),
      ]);
      const sourceReports = Array.isArray(sourceData?.reports) ? sourceData.reports.map((item) => ({ ...item, kind: "source" })) : [];
      const heliosReports = Array.isArray(heliosData?.runs)
        ? heliosData.runs.map((run) => ({
            ...run,
            kind: "helios",
            source_type: "helios",
            display_name: run.project_name || run.audit_id || run.run_id,
            subtitle: run.source_run_id ? `Source report ${run.source_run_id}` : "Generated AI insight report",
          }))
        : [];
      const combined = [...sourceReports, ...heliosReports].sort(
        (a, b) => new Date(getUnifiedReportTimestamp(b) || 0) - new Date(getUnifiedReportTimestamp(a) || 0)
      );
      setReports(combined);
      setError(null);
    } catch (e) {
      setError(getScanErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const reportsWithHtml = reports.filter((item) => Boolean(getUnifiedReportUrl(item)));
  const heliosReports = reports.filter((item) => item.kind === "helios");
  const performanceReports = reports.filter((item) => getUnifiedReportFamily(item) === "performance");
  const scanReports = reports.filter((item) => ["codescan", "security"].includes(getUnifiedReportFamily(item)));
  const securityReports = reports.filter((item) => getUnifiedReportFamily(item) === "security");

  const filteredReports = (() => {
    const base =
      filter === "codescan"
        ? reports.filter((item) => getUnifiedReportFamily(item) === "codescan")
        : filter === "security"
          ? securityReports
          : filter === "performance"
            ? performanceReports
            : filter === "helios"
              ? heliosReports
              : reports;

    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return base;
    return base.filter((item) => getUnifiedReportSearchText(item).includes(normalizedQuery));
  })();

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {activeReport ? (
          <HtmlReportModal
            title={getUnifiedReportTitle(activeReport)}
            subtitle={getUnifiedReportSubtitle(activeReport)}
            onClose={() => setActiveReport(null)}
            cacheKey={`${activeReport?.kind || "report"}:${activeReport?.run_id || activeReport?.report_key || activeReport?._id || activeReport?.display_name || "current"}`}
            loadHtml={() => getUnifiedReportHtml(activeReport)}
          />
        ) : null}
      </AnimatePresence>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #4f46e5, #6366f1)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(99,102,241,0.3)" }}>
              <FileText size={16} color="white" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", margin: 0, letterSpacing: "-0.02em" }}>Generated Reports</h1>
          </div>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: 0, fontWeight: 500 }}>One sorted catalog for code scan, security, performance, and Helios AI reports.</p>
        </div>
        <ActionBtn onClick={fetchReports} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
      </div>

      <div style={{ ...dashboardStatGridStyle, marginBottom: 24 }}>
        <StatCard label="HTML Reports" value={loading ? null : reportsWithHtml.length} loading={loading} icon={FileText} color="#4f46e5" sub="All report families" />
        <StatCard label="Scan + Security" value={loading ? null : scanReports.length} loading={loading} icon={Shield} color="#16a34a" sub="Code and dependency audits" />
        <StatCard label="Performance" value={loading ? null : performanceReports.length} loading={loading} icon={Activity} color="#2563eb" sub="JMeter outputs" />
        <StatCard label="Helios AI" value={loading ? null : heliosReports.length} loading={loading} icon={Sparkles} color="#0891b2" sub="Generated intelligence reports" />
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { id: "all", label: "All Reports", count: reports.length },
          { id: "codescan", label: "Code Scan", count: reports.filter((item) => getUnifiedReportFamily(item) === "codescan").length },
          { id: "security", label: "Security", count: securityReports.length },
          { id: "performance", label: "Performance", count: performanceReports.length },
          { id: "helios", label: "Helios", count: heliosReports.length },
        ].map(tab => (
          <motion.button key={tab.id} onClick={() => setFilter(tab.id)} whileTap={{ scale: 0.97 }}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "7px 16px",
              borderRadius: 10, border: filter === tab.id ? "none" : "1px solid #e5e7eb",
              background: filter === tab.id ? "#111827" : "white",
              color: filter === tab.id ? "white" : "#374151",
              fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}>
            {tab.label}
            <span style={{ fontSize: 11, padding: "1px 7px", borderRadius: 10, background: filter === tab.id ? "rgba(255,255,255,0.2)" : "#f3f4f6", color: filter === tab.id ? "white" : "#6b7280" }}>{tab.count}</span>
          </motion.button>
        ))}
      </div>

      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div style={{ minWidth: 260, flex: "1 1 320px" }}>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search reports by file name, repo, risk, or issue source"
            style={{ ...inputStyle, background: "white" }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#4f46e5", background: "#eef2ff", border: "1px solid #c7d2fe", padding: "4px 10px", borderRadius: 999 }}>
            {filteredReports.length} matches
          </span>
          <span style={{ fontSize: 11, color: "#9ca3af" }}>Sorted newest-first across scan, security, performance, and Helios AI.</span>
        </div>
      </div>

      <div style={{ marginBottom: 16, padding: "16px 18px", borderRadius: 16, background: "linear-gradient(135deg, #eff6ff, #f8fafc)", border: "1px solid #dbeafe", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Viewer integrity</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>{reportsWithHtml.length} reports are ready to open</div>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Each row keeps its native HTML route so reports stay stored and opened the same way as their original workflow.</div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Breakdown</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>{securityReports.length} security, {performanceReports.length} performance, {heliosReports.length} Helios</div>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Use the Helios button on scan, security, and performance rows to generate AI insights directly from that report.</div>
        </div>
      </div>

      <div style={{ background: "white", border: "1px solid #f0f0f0", borderRadius: 18, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
        <div style={{ padding: "14px 22px", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4f46e5" }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#111827", fontFamily: "'Sora', sans-serif" }}>
            {filteredReports.length} report{filteredReports.length !== 1 ? "s" : ""}
          </span>
          <span style={{ fontSize: 11, color: "#9ca3af", marginLeft: 4 }}>Open any HTML report directly or launch Helios analysis from source reports</span>
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 56, gap: 12 }}>
            <Spinner size={20} /><span style={{ fontSize: 13, color: "#9ca3af" }}>Loading report catalog...</span>
          </div>
        ) : error ? (
          <div style={{ padding: 24, color: "#dc2626", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={14} />{error}
          </div>
        ) : filteredReports.length === 0 ? (
          <div style={{ padding: "56px 24px", textAlign: "center" }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: "linear-gradient(135deg, #f5f3ff, #ede9fe)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "1px solid #ddd6fe" }}>
              <FileText size={24} color="#7c3aed" />
            </div>
            <div style={{ fontSize: 15, color: "#111827", fontWeight: 700, marginBottom: 6 }}>No reports yet</div>
            <div style={{ fontSize: 13, color: "#9ca3af" }}>
              No reports found matching this filter.
            </div>
          </div>
        ) : (
          filteredReports.map((item) => (
            <UnifiedReportRow
              key={`${item.kind || item.source_type}:${item.run_id || item._id}`}
              item={item}
              onOpenReport={(report) => setActiveReport(report)}
              onOpenHeliosSource={item.kind === "helios" ? null : (report) => {
                const sourceType = report.source_type === "performance" ? "performance" : "scan";
                const params = new URLSearchParams({
                  page: "helios",
                  sourceType,
                  sourceRunId: report.run_id,
                });
                window.history.pushState({}, "", `${window.location.pathname}?${params.toString()}`);
                window.dispatchEvent(new PopStateEvent("popstate"));
              }}
            />
          ))
        )}
      </div>

      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        style={{ marginTop: 16, padding: "14px 20px", background: "linear-gradient(135deg, #eff6ff, #ecfeff)", border: "1px solid #bfdbfe", borderRadius: 14, display: "flex", alignItems: "center", gap: 14 }}
      >
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", flexShrink: 0 }}>
          <Lightbulb size={16} color="#2563eb" />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1e40af", marginBottom: 2 }}>About BugAudit Reports</div>
          <div style={{ fontSize: 12, color: "#3b82f6", lineHeight: 1.6 }}>
            Reports stay in their original storage flow: scan and security HTML stays on the scan pipeline, performance HTML stays on the JMeter pipeline, and Helios keeps its generated AI reports in Helios history while still appearing in this shared catalog.
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function HeliosPage({ creditsData, onRefreshCredits }) {
  const readSourceHint = () => {
    const params = new URLSearchParams(window.location.search);
    return {
      sourceRunId: params.get("sourceRunId") || "",
      sourceType: params.get("sourceType") || "",
    };
  };
  const [sourceHint, setSourceHint] = useState(() => readSourceHint());
  const [selectedReportKey, setSelectedReportKey] = useState("");
  const [teamId, setTeamId] = useState(localStorage.getItem("bugaudit:active-team-id") || "");
  const [creditSource, setCreditSource] = useState("personal");
  const [reports, setReports] = useState([]);
  const [runs, setRuns] = useState([]);
  const [health, setHealth] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingReports, setLoadingReports] = useState(true);
  const [reportFilter, setReportFilter] = useState("all");
  const [reportQuery, setReportQuery] = useState("");
  const [error, setError] = useState("");
  const [activeReportRun, setActiveReportRun] = useState(null);
  const [heliosRefreshNonce, setHeliosRefreshNonce] = useState(0);
  const [activeIssueIndex, setActiveIssueIndex] = useState(0);
  const [liveStageIndex, setLiveStageIndex] = useState(0);
  const heliosCredits = Number(creditsData?.credit_allocations?.helios ?? 0);
  const teamWallets = Array.isArray(creditsData?.team_wallets) ? creditsData.team_wallets : [];
  const selectedReport = reports.find((report) => report.report_key === selectedReportKey) || null;
  const selectedSourceType = selectedReport?.source_type === "performance" ? "performance" : "scan";

  useEffect(() => {
    setReportFilter(sourceHint.sourceType === "performance" ? "performance" : "all");
  }, [sourceHint.sourceType]);

  useEffect(() => {
    const syncSourceHint = () => setSourceHint(readSourceHint());
    window.addEventListener("popstate", syncSourceHint);
    return () => window.removeEventListener("popstate", syncSourceHint);
  }, []);

  const fetchReports = useCallback(async () => {
    setLoadingReports(true);
    try {
      const res = await api.get("/helios/report-sources");
      const completedReports = Array.isArray(res?.reports) ? res.reports : [];
      const sortedReports = completedReports.sort(
        (a, b) => new Date(getUnifiedReportTimestamp(b) || 0) - new Date(getUnifiedReportTimestamp(a) || 0)
      );
      setReports(sortedReports);
      setSelectedReportKey((current) => {
        if (current && sortedReports.some((report) => report.report_key === current)) return current;
        if (sourceHint.sourceRunId) {
          const matched = sortedReports.find((report) => report.run_id === sourceHint.sourceRunId && (sourceHint.sourceType ? report.source_type === sourceHint.sourceType : true));
          if (matched) return matched.report_key;
        }
        return sortedReports[0]?.report_key || "";
      });
    } catch (err) {
      setError(err.message || "Could not load audit reports");
    } finally {
      setLoadingReports(false);
    }
  }, [sourceHint.sourceRunId, sourceHint.sourceType]);

  const fetchHelios = useCallback(async () => {
    try {
      const requests = [api.get("/helios/health"), api.get("/helios/runs")];
      if (teamId) {
        requests.push(api.get(`/helios/runs?team_id=${encodeURIComponent(teamId)}`));
      }
      const [healthData, personalRunsData, teamRunsData] = await Promise.all(requests);
      const mergedRuns = [...(personalRunsData?.runs ?? []), ...(teamRunsData?.runs ?? [])]
        .filter((run, index, list) => list.findIndex((candidate) => candidate.run_id === run.run_id) === index)
        .sort((a, b) => new Date(getUnifiedReportTimestamp(b) || 0) - new Date(getUnifiedReportTimestamp(a) || 0));
      setHealth(healthData);
      setRuns(mergedRuns);
    } catch (err) {
      setError(err.message || "Could not load Helios");
    }
  }, [teamId]);

  useEffect(() => { fetchReports(); }, [fetchReports]);
  useEffect(() => { fetchHelios(); }, [fetchHelios, heliosRefreshNonce]);
  const hasRunningHelios = runs.some((run) => String(run?.status || "").toLowerCase() === "running");

  useEffect(() => {
    if (!hasRunningHelios && !loading) return undefined;
    const intervalId = setInterval(() => {
      fetchHelios();
    }, 6000);
    return () => clearInterval(intervalId);
  }, [fetchHelios, hasRunningHelios, loading]);

  useEffect(() => {
    if (!loading && !hasRunningHelios) {
      setLiveStageIndex(0);
      return undefined;
    }
    const intervalId = setInterval(() => {
      setLiveStageIndex((current) => current + 1);
    }, 2200);
    return () => clearInterval(intervalId);
  }, [hasRunningHelios, loading]);

  const runHelios = async () => {
    if (!selectedReport?.run_id) return;
    setLoading(true);
    setError("");
    setResult({
      run_id: `pending-${selectedReport.run_id}`,
      status: "running",
      project_name: getUnifiedReportTitle(selectedReport),
      source_run_id: selectedReport.run_id,
      source_type: selectedReport.source_type,
      summary: "Helios is reviewing the selected report and building issue-level guidance.",
      risk_score: displayedResult?.risk_score ?? null,
      issues: displayedResult?.issues ?? [],
      priority_actions: displayedResult?.priority_actions ?? [],
      activity: {
        current_step: "Preparing Helios context",
        steps: getHeliosActivitySteps({}),
      },
    });
    try {
      const data = await api.post("/helios/analyze", {
        source_run_id: selectedReport.run_id,
        source_type: selectedReport.source_type === "performance" ? "performance" : "scan",
        credit_source: creditSource,
        team_id: creditSource === "team" ? teamId || null : null,
      });
      setResult(data);
      await onRefreshCredits?.();
      setHeliosRefreshNonce((value) => value + 1);
      if (data?.run_id) {
        setRuns((current) => {
          const next = [{ ...data, _id: data.run_id }, ...current.filter((run) => run.run_id !== data.run_id)];
          return next.sort((a, b) => new Date(getUnifiedReportTimestamp(b) || 0) - new Date(getUnifiedReportTimestamp(a) || 0));
        });
      }
    } catch (err) {
      setError(err.message || "Helios analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const openHeliosReport = async (run) => {
    if (!run?.run_id && !run?.id) return;
    setActiveReportRun(run);
  };

  const filteredReports = (() => {
    const base =
      reportFilter === "codescan"
        ? reports.filter((report) => getUnifiedReportFamily(report) === "codescan")
        : reportFilter === "security"
          ? reports.filter((report) => getUnifiedReportFamily(report) === "security")
          : reportFilter === "performance"
            ? reports.filter((report) => getUnifiedReportFamily(report) === "performance")
            : reports;
    const normalizedQuery = reportQuery.trim().toLowerCase();
    if (!normalizedQuery) return base;
    return base.filter((report) => getUnifiedReportSearchText(report).includes(normalizedQuery));
  })();

  const reportCounts = {
    all: reports.length,
    codescan: reports.filter((report) => getUnifiedReportFamily(report) === "codescan").length,
    security: reports.filter((report) => getUnifiedReportFamily(report) === "security").length,
    performance: reports.filter((report) => getUnifiedReportFamily(report) === "performance").length,
  };
  const selectedReportMeta = getUnifiedReportMeta(selectedReport || {});
  const latestHeliosRun = runs[0] || null;
  const latestRunForSelection = selectedReport
    ? runs.find((run) => {
        const runSourceType = run?.source_type === "performance" ? "performance" : "scan";
        return run?.source_run_id === selectedReport.run_id && runSourceType === selectedSourceType;
      }) || null
    : latestHeliosRun;
  const displayedResult = normalizeHeliosResult(result || latestRunForSelection || latestHeliosRun || null);
  const displayedIssues = Array.isArray(displayedResult?.issues) ? displayedResult.issues : [];
  const activeIssue = displayedIssues[activeIssueIndex] || displayedIssues[0] || null;
  const displayedStatusMeta = getHeliosStatusMeta(displayedResult || latestRunForSelection || latestHeliosRun || {});
  const liveActivitySteps = getHeliosActivitySteps(latestRunForSelection || latestHeliosRun || {});
  const currentLiveStage = liveActivitySteps[liveStageIndex % Math.max(liveActivitySteps.length, 1)];

  useEffect(() => {
    setActiveIssueIndex(0);
  }, [displayedResult?.run_id]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <AnimatePresence>
        {activeReportRun ? (
          <HtmlReportModal
            title={activeReportRun.project_name || activeReportRun.audit_id || "Helios AI Report"}
            subtitle={activeReportRun.source_run_id ? `Generated from ${activeReportRun.source_run_id}` : "Stored Helios intelligence report."}
            onClose={() => setActiveReportRun(null)}
            cacheKey={`helios:${activeReportRun?.run_id || activeReportRun?.report_key || activeReportRun?.audit_id || "current"}`}
            loadHtml={() => getUnifiedReportHtml({ ...activeReportRun, kind: "helios", source_type: "helios" })}
          />
        ) : null}
      </AnimatePresence>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 18, marginBottom: 18, alignItems: "start" }}>
        <div style={{ position: "relative", borderRadius: 22, overflow: "hidden", minHeight: 320, boxShadow: "0 20px 50px rgba(8,145,178,0.18)", background: "linear-gradient(145deg, #041018 0%, #0b2532 35%, #0f766e 100%)", padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 18% 18%, rgba(34,211,238,0.2), transparent 34%), radial-gradient(circle at 82% 20%, rgba(14,165,233,0.16), transparent 26%), radial-gradient(circle at 50% 100%, rgba(125,211,252,0.12), transparent 42%)" }} />
          <div style={{ position: "relative", display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap" }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 12px", borderRadius: 999, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a5f3fc" }}>
                <Sparkles size={13} />
                Helios Live Review
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: "white", marginTop: 16, fontFamily: "'Sora', sans-serif", lineHeight: 1.08 }}>
                Turn raw scans into guided findings, next actions, and delivery-ready insight.
              </div>
              <div style={{ fontSize: 14, color: "rgba(226,232,240,0.86)", marginTop: 12, lineHeight: 1.7, maxWidth: 720 }}>
                Helios now keeps a live review trail, stores fallback context instead of opaque failures, and makes the latest report readable enough to act on without opening the HTML export first.
              </div>
            </div>
            <div style={{ width: "min(100%, 260px)", borderRadius: 18, padding: 16, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)", backdropFilter: "blur(10px)" }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#67e8f9", marginBottom: 10 }}>Live activity</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "white", fontFamily: "'Sora', sans-serif" }}>
                {loading || hasRunningHelios ? "Reviewing" : displayedStatusMeta.label}
              </div>
              <div style={{ fontSize: 12, color: "rgba(226,232,240,0.8)", marginTop: 8, lineHeight: 1.6 }}>
                {loading || hasRunningHelios ? currentLiveStage : displayedResult?.summary || "Choose a report to start a Helios review."}
              </div>
            </div>
          </div>
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginTop: 18 }}>
            {[
              { label: "Queued reports", value: reports.length, sub: "Ready to review" },
              { label: "Helios runs", value: runs.length, sub: "Stored intelligence" },
              { label: "Latest risk", value: displayedResult?.risk_score != null ? `${displayedResult.risk_score}/10` : "-", sub: "Current insight" },
              { label: "Findings", value: displayedIssues.length, sub: "Issue-level guidance" },
            ].map((item) => (
              <div key={item.label} style={{ borderRadius: 18, padding: 16, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}>
                <div style={{ fontSize: 11, color: "rgba(165,243,252,0.88)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 800 }}>{item.label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: "white", marginTop: 8, fontFamily: "'Sora', sans-serif" }}>{item.value}</div>
                <div style={{ fontSize: 12, color: "rgba(226,232,240,0.72)", marginTop: 4 }}>{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 22, padding: 22, boxShadow: "0 1px 4px rgba(15,23,42,0.05)", minWidth: 0, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, background: "#ecfeff", display: "flex", alignItems: "center", justifyContent: "center" }}><Sparkles size={19} color="#0891b2" /></div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Helios AI</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>Helios reviews an existing audit report and stores the insight in history.</div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 14 }}>
            <div style={{ borderRadius: 14, background: "#ecfeff", padding: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#0891b2", textTransform: "uppercase", letterSpacing: "0.08em" }}>Personal Helios</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{heliosCredits.toLocaleString()}</div>
            </div>
            <div style={{ borderRadius: 14, background: health?.status === "ok" ? "#f0fdf4" : "#fffbeb", padding: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: health?.status === "ok" ? "#16a34a" : "#d97706", textTransform: "uppercase", letterSpacing: "0.08em" }}>Model</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginTop: 5 }}>{health?.model || "codellama:13b"}</div>
              <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{health?.status || "checking"}</div>
            </div>
          </div>
            <div style={{ display: "grid", gap: 10, minWidth: 0 }}>
              <DropdownComponent
                title="Audit report"
                options={filteredReports.map((report) => ({
                  id: report.report_key,
                  label: getUnifiedReportTitle(report),
                  description: `${getUnifiedReportMeta(report).label} - ${report.run_id}`,
                  badge: (report.credit_source || "personal").toUpperCase(),
                }))}
                value={selectedReportKey}
                placeholder={loadingReports ? "Loading reports..." : "Choose report"}
                currentSelectionLabel="Selected report"
                onSelect={(option) => setSelectedReportKey(String(option.id))}
              />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", minWidth: 0 }}>
                {[
                  { id: "all", label: "All", count: reportCounts.all },
                  { id: "codescan", label: "Scan", count: reportCounts.codescan },
                  { id: "security", label: "Security", count: reportCounts.security },
                  { id: "performance", label: "Performance", count: reportCounts.performance },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setReportFilter(tab.id)}
                    style={{ border: reportFilter === tab.id ? "1px solid #111827" : "1px solid #e5e7eb", background: reportFilter === tab.id ? "#111827" : "white", color: reportFilter === tab.id ? "white" : "#475569", borderRadius: 999, padding: "7px 11px", fontSize: 11, fontWeight: 800, cursor: "pointer" }}
                  >
                    {tab.label} {tab.count}
                  </button>
                ))}
              </div>
              <input
                value={reportQuery}
                onChange={(event) => setReportQuery(event.target.value)}
                placeholder="Search scan, security, and performance reports"
                style={{ ...inputStyle, background: "white", minWidth: 0, width: "100%" }}
              />
              {selectedReport ? (
                <div style={{ border: "1px solid #e5e7eb", borderRadius: 14, padding: 12, background: "#f8fafc", minWidth: 0, overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: selectedReportMeta.bg, color: selectedReportMeta.color, border: `1px solid ${selectedReportMeta.border}` }}>
                      {selectedReportMeta.label}
                    </span>
                    <span style={{ fontSize: 11, color: "#6b7280", background: "#f3f4f6", padding: "2px 8px", borderRadius: 5 }}>{selectedReport.run_id}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginTop: 8, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{getUnifiedReportTitle(selectedReport)}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                    {getUnifiedReportSubtitle(selectedReport)} - {Number(selectedReport.credits_used ?? 0).toLocaleString()} credits
                  </div>
                </div>
              ) : null}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, minWidth: 0 }}>
              <button onClick={() => setCreditSource("personal")} style={{ border: creditSource === "personal" ? "1px solid #111827" : "1px solid #e5e7eb", background: creditSource === "personal" ? "#111827" : "white", color: creditSource === "personal" ? "white" : "#475569", borderRadius: 12, padding: "10px 12px", fontWeight: 800, cursor: "pointer" }}>Personal</button>
              <button onClick={() => setCreditSource("team")} style={{ border: creditSource === "team" ? "1px solid #0891b2" : "1px solid #e5e7eb", background: creditSource === "team" ? "#ecfeff" : "white", color: "#0f766e", borderRadius: 12, padding: "10px 12px", fontWeight: 800, cursor: "pointer" }}>Team</button>
            </div>
            {creditSource === "team" ? (
              <DropdownComponent
                title="Team wallet"
                options={teamWallets.map((wallet) => ({
                  id: wallet.team_id,
                  label: wallet.team_name,
                  description: `${wallet.role} - ${Number(wallet.remaining?.helios ?? 0).toLocaleString()} Helios credits`,
                  badge: String(wallet.role || "").toUpperCase(),
                }))}
                value={teamId}
                placeholder="Select team wallet"
                onSelect={(option) => {
                  const nextTeamId = String(option.id);
                  setTeamId(nextTeamId);
                  localStorage.setItem("bugaudit:active-team-id", nextTeamId);
                }}
              />
            ) : null}
            <ActionBtn onClick={runHelios} icon={Sparkles} disabled={loading || !selectedReport?.run_id || (creditSource === "team" && !teamId)}>
              {loading ? "Helios is reviewing this report..." : "Review With Helios"}
            </ActionBtn>
            <div style={{ fontSize: 11, color: "#64748b" }}>
              Helios can review code scan, security audit, and performance HTML reports while storing the insight in Helios history.
            </div>
          </div>
          {error ? <div style={{ marginTop: 12, color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: 12, fontSize: 12 }}>{error}</div> : null}
        </div>
      </div>

      {displayedResult ? (
        <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 20, padding: 20, marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#111827" }}>Latest Helios insight</div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>
                {selectedReport ? getUnifiedReportTitle(selectedReport) : displayedResult.project_name || displayedResult.audit_id || "Stored analysis"}
              </div>
            </div>
            {(displayedResult?.run_id || latestHeliosRun) ? <ActionBtn onClick={() => openHeliosReport(displayedResult?.run_id ? displayedResult : latestHeliosRun)} icon={Eye} variant="ghost">View HTML Report</ActionBtn> : null}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <span style={{ borderRadius: 999, background: displayedStatusMeta.bg, color: displayedStatusMeta.color, border: `1px solid ${displayedStatusMeta.border}`, padding: "7px 11px", fontSize: 12, fontWeight: 800 }}>{displayedStatusMeta.label}</span>
            <span style={{ borderRadius: 999, background: "#ecfeff", color: "#0891b2", padding: "7px 11px", fontSize: 12, fontWeight: 800 }}>Risk {displayedResult.risk_score}/10</span>
            <span style={{ borderRadius: 999, background: "#f8fafc", color: "#475569", padding: "7px 11px", fontSize: 12, fontWeight: 800 }}>{displayedIssues.length} AI issues</span>
            {displayedResult?.analysis_mode ? <span style={{ borderRadius: 999, background: "#f8fafc", color: "#64748b", padding: "7px 11px", fontSize: 12, fontWeight: 800 }}>{displayedResult.analysis_mode}</span> : null}
          </div>
          <div style={{ fontSize: 13, color: "#64748b", lineHeight: 1.7, marginBottom: 14 }}>{displayedResult.summary}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 14 }}>
            <div style={{ borderRadius: 16, border: "1px solid #e5e7eb", padding: 16, background: "#f8fafc" }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", marginBottom: 10 }}>Priority actions</div>
              <div style={{ display: "grid", gap: 8 }}>
                {(displayedResult.priority_actions || []).slice(0, 5).map((action, index) => (
                  <div key={`${action}-${index}`} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12, color: "#475569", lineHeight: 1.6 }}>
                    <span style={{ width: 20, height: 20, borderRadius: 999, background: "#ecfeff", color: "#0891b2", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, flexShrink: 0 }}>{index + 1}</span>
                    <span>{action}</span>
                  </div>
                ))}
                {!displayedResult.priority_actions?.length ? <div style={{ fontSize: 12, color: "#94a3b8" }}>Helios will surface remediation actions once a report is ready.</div> : null}
              </div>
            </div>
            <div style={{ borderRadius: 16, border: "1px solid #e5e7eb", padding: 16, background: "white" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>Issue spotlight</div>
                {activeIssue ? <span style={{ fontSize: 10, fontWeight: 800, padding: "4px 8px", borderRadius: 999, background: "#f8fafc", color: "#475569" }}>{activeIssue.severity || "medium"}</span> : null}
              </div>
              {activeIssue ? (
                <>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                    {displayedIssues.slice(0, 6).map((issue, index) => (
                      <button
                        key={`${issue.issue || issue.title || index}-${index}`}
                        onClick={() => setActiveIssueIndex(index)}
                        style={{
                          borderRadius: 999,
                          border: index === activeIssueIndex ? "1px solid #0891b2" : "1px solid #e5e7eb",
                          background: index === activeIssueIndex ? "#ecfeff" : "white",
                          color: index === activeIssueIndex ? "#0f766e" : "#64748b",
                          padding: "6px 10px",
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Finding {index + 1}
                      </button>
                    ))}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", marginBottom: 8 }}>{activeIssue.issue || activeIssue.title || "Finding"}</div>
                  <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.7, marginBottom: 10 }}>{activeIssue.explanation || activeIssue.message || "No issue explanation available."}</div>
                  {activeIssue.risk_context ? <div style={{ fontSize: 12, color: "#0f766e", background: "#ecfeff", border: "1px solid #a5f3fc", borderRadius: 12, padding: "10px 12px", marginBottom: 10 }}>{activeIssue.risk_context}</div> : null}
                  <div style={{ display: "grid", gap: 8 }}>
                    {(activeIssue.fixes || []).slice(0, 2).map((fix, index) => (
                      <div key={`${fix.description || fix}-${index}`} style={{ borderRadius: 12, border: "1px solid #e5e7eb", padding: "10px 12px", background: "#f8fafc", fontSize: 12, color: "#475569" }}>
                        {fix.description || fix}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div style={{ fontSize: 12, color: "#94a3b8" }}>No issue guidance is available for this Helios run yet.</div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 20, padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div><div style={{ fontSize: 16, fontWeight: 800, color: "#111827" }}>Helios history</div><div style={{ fontSize: 12, color: "#64748b" }}>Stored AI insights with credit source tracking.</div></div>
          <ActionBtn onClick={() => setHeliosRefreshNonce((value) => value + 1)} icon={RefreshCw} variant="ghost">Refresh</ActionBtn>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {runs.length ? runs.map((run) => (
            <div key={run._id} style={{ border: "1px solid #e5e7eb", borderRadius: 14, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div style={{ minWidth: 0, flex: "1 1 280px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{run.project_name || run.audit_id || "Helios analysis"}</div>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: getHeliosStatusMeta(run).bg, color: getHeliosStatusMeta(run).color, border: `1px solid ${getHeliosStatusMeta(run).border}` }}>
                    {getHeliosStatusMeta(run).label}
                  </span>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: run.source_type === "performance" ? "#eff6ff" : "#f0fdf4", color: run.source_type === "performance" ? "#2563eb" : "#15803d", border: run.source_type === "performance" ? "1px solid #bfdbfe" : "1px solid #bbf7d0" }}>
                    {run.source_type === "performance" ? "PERFORMANCE SOURCE" : "SCAN SOURCE"}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{run.source_run_id || "audit report"} - {run.credit_source} credits</div>
                {run.degradation_reason ? <div style={{ fontSize: 11, color: "#b45309", marginTop: 6, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{run.degradation_reason}</div> : null}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#0891b2" }}>{Number(run.credits_used ?? 0).toLocaleString()} Helios</div>
                <ActionBtn onClick={() => openHeliosReport(run)} icon={Eye} variant="ghost" size="xs">Report</ActionBtn>
              </div>
            </div>
          )) : <div style={{ color: "#64748b", fontSize: 13 }}>No Helios reports yet. Choose an audit report above to generate one.</div>}
        </div>
      </div>
    </motion.div>
  );
}

function UnifiedReportRow({ item, onOpenHeliosSource, onOpenReport }) {
  const meta = getUnifiedReportMeta(item);
  const Icon = meta.icon;
  const family = getUnifiedReportFamily(item);
  const url = getUnifiedReportUrl(item);
  const title = getUnifiedReportTitle(item);
  const subtitle = getUnifiedReportSubtitle(item);
  const timestamp = getUnifiedReportTimestamp(item);

  return (
    <motion.div
      whileHover={{ background: "#fafafa" }}
      style={{ padding: "16px 22px", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}
    >
      <div style={{ width: 58, height: 58, borderRadius: 18, background: meta.bg, border: `1px solid ${meta.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={24} color={meta.color} />
      </div>

      <div style={{ flex: 1, minWidth: 260 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: "#6b7280", background: "#f3f4f6", padding: "2px 8px", borderRadius: 5 }}>{item.run_id || "report"}</span>
          <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}>
            {meta.label}
          </span>
          <StatusPill status={item.status || "completed"} />
          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: url ? "#ecfdf5" : "#fef2f2", color: url ? "#15803d" : "#b91c1c", border: url ? "1px solid #bbf7d0" : "1px solid #fecaca" }}>
            {url ? "REPORT READY" : "REPORT MISSING"}
          </span>
        </div>

        <div style={{ fontSize: 14, fontWeight: 800, color: "#111827", lineHeight: 1.4, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{title}</div>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, lineHeight: 1.5, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>{subtitle}</div>

        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 10 }}>
          <div style={{ fontSize: 12, color: "#374151" }}>
            <span style={{ fontWeight: 700, color: "#111827" }}>{Number(item.credits_used ?? 0).toLocaleString()}</span>
            <span style={{ color: "#9ca3af", marginLeft: 3 }}>
              {family === "helios" ? "Helios credits" : "credits"}
            </span>
          </div>
          <div style={{ fontSize: 12, color: "#374151" }}>
            <span style={{ fontWeight: 700, color: "#111827" }}>{String(item.credit_source || "personal").toUpperCase()}</span>
            <span style={{ color: "#9ca3af", marginLeft: 3 }}>wallet</span>
          </div>
          <div style={{ fontSize: 11, color: "#9ca3af" }}>
            {timestamp ? new Date(timestamp).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-"}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexShrink: 0, marginLeft: "auto", flexWrap: "wrap", justifyContent: "flex-end" }}>
        {item?.kind !== "helios" && onOpenHeliosSource ? (
          <motion.button
            onClick={() => onOpenHeliosSource(item)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, background: "#ecfeff", border: "1px solid #a5f3fc", color: "#0891b2", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
          >
            <Sparkles size={11} /> Helios
          </motion.button>
        ) : null}
        {url && onOpenReport ? (
          <motion.button
            onClick={() => onOpenReport(item)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
          >
            <Eye size={11} /> Open HTML
          </motion.button>
        ) : null}
      </div>
    </motion.div>
  );
}

function LockedWorkspacePage({ toolId, currentPlan, creditsData, onUpgrade, onOpenTeamDashboard, onRequestTeamCredits }) {
  const requiredPlanName = getRequiredPlanName(toolId);
  const accessContext = getToolAccessContext(creditsData, toolId);
  const accessMessage = getToolAccessMessage(creditsData, toolId);
  const showTeamAction = accessContext.canManageTeamCredits || accessContext.canRequestTeamCredits;
  return (
    <div style={{ padding: 24 }}>
      <div style={{ maxWidth: 720, margin: "0 auto", background: "white", border: "1px solid #e5e7eb", borderRadius: 24, padding: "28px 30px", boxShadow: "0 12px 36px rgba(15,23,42,0.05)" }}>
        <div style={{ width: 56, height: 56, borderRadius: 18, background: "#fff7ed", border: "1px solid #fed7aa", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
          <Lock size={22} color="#c2410c" />
        </div>
        <div style={{ fontSize: 12, fontWeight: 800, color: "#c2410c", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Upgrade Required</div>
        <h1 style={{ fontSize: 28, lineHeight: 1.1, color: "#111827", fontWeight: 800, fontFamily: "'Sora', sans-serif", margin: 0 }}>
          {TOOL_DISPLAY_NAMES[toolId] || "This workspace"} is locked on {getPlanDisplayName(currentPlan)}
        </h1>
        <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.75, margin: "14px 0 22px" }}>
          {accessMessage || `${TOOL_DISPLAY_NAMES.codescan} and ${TOOL_DISPLAY_NAMES.performance} stay available on Individual. ${getPlanDisplayName(currentPlan)} needs ${requiredPlanName} to unlock ${TOOL_DISPLAY_NAMES[toolId] || "this workspace"}.`}
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {showTeamAction ? (
            <ActionBtn
              onClick={accessContext.canManageTeamCredits ? onOpenTeamDashboard : onRequestTeamCredits}
              icon={accessContext.canManageTeamCredits ? Users : Sparkles}
              variant="primary"
            >
              {accessContext.canManageTeamCredits ? "Open Team Dashboard" : "Request Team Credits"}
            </ActionBtn>
          ) : (
            <ActionBtn onClick={onUpgrade} icon={Sparkles} variant="primary">Upgrade to {requiredPlanName}</ActionBtn>
          )}
          <div style={{ fontSize: 12, color: "#64748b", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "10px 14px", display: "inline-flex", alignItems: "center" }}>
            {showTeamAction ? "Team workspace detected" : `Suggested plan: ${requiredPlanName}`}
          </div>
        </div>
      </div>
    </div>
  );
}

//  NavItem 
function NavItem({ icon: Icon, label, active, onClick, soon, badge, locked, iconColor = "#6b7280", iconBg = "#f3f4f6" }) {
  return (
    <motion.button onClick={!soon ? onClick : undefined}
      whileHover={!soon ? { background: "#f8fafc" } : {}}
      style={{ display: "flex", alignItems: "center", gap: 11, padding: "7px 10px", borderRadius: 11, cursor: soon ? "not-allowed" : "pointer", fontSize: 13.5, color: active ? "#111827" : "#374151", background: active ? "#f1f5f9" : "transparent", border: "none", width: "100%", textAlign: "left", opacity: soon ? 0.55 : 1, fontWeight: active ? 700 : 500, transition: "background 0.15s", fontFamily: "'Manrope', sans-serif", marginBottom: 2 }}>
      <div style={{ width: 32, height: 32, borderRadius: 9, background: active ? "#111827" : iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.15s" }}>
        <Icon size={15} color={active ? "white" : iconColor} strokeWidth={2} />
      </div>
      <span style={{ flex: 1 }}>{label}</span>
      {badge && <span style={{ fontSize: 10, fontWeight: 700, background: "#ef4444", color: "white", padding: "2px 7px", borderRadius: 20 }}>{badge}</span>}
      {locked && <span style={{ fontSize: 9, fontWeight: 800, color: "#b45309", background: "#fffbeb", padding: "2px 7px", borderRadius: 999, border: "1px solid #fde68a" }}>UPGRADE</span>}
      {soon && <span style={{ fontSize: 9, fontWeight: 700, color: "#94a3b8", background: "#f1f5f9", padding: "2px 7px", borderRadius: 5, border: "1px solid #e2e8f0" }}>SOON</span>}
    </motion.button>
  );
}

//  Dashboard Root 
function CommandPalette({ open, query, setQuery, actions, onClose }) {
  const inputRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setSelectedIndex(0);
    const timeout = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(timeout);
  }, [open, query]);

  useEffect(() => {
    if (!open) return;
    const handler = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (!actions.length) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelectedIndex((current) => (current + 1) % actions.length);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((current) => (current - 1 + actions.length) % actions.length);
      } else if (event.key === "Enter") {
        const selectedAction = actions[selectedIndex] ?? actions[0];
        if (!selectedAction) return;
        event.preventDefault();
        selectedAction.run();
        onClose();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [actions, onClose, open, selectedIndex]);

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        background: "rgba(15, 23, 42, 0.35)",
        backdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "72px 20px 20px",
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        style={{
          width: "min(720px, 100%)",
          background: "rgba(255,255,255,0.96)",
          border: "1px solid rgba(226,232,240,0.9)",
          borderRadius: 22,
          boxShadow: "0 24px 70px rgba(15,23,42,0.24)",
          overflow: "hidden",
        }}
      >
        <div style={{ padding: 18, borderBottom: "1px solid #eef2f7" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 2px 10px" }}>
            <div style={{ width: 36, height: 36, borderRadius: 12, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Command size={16} color="#4f46e5" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", fontFamily: "'Sora', sans-serif" }}>Quick Actions</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Jump anywhere, start scans faster, or manage your workspace.</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#64748b", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "4px 7px" }}>Enter</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#64748b", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "4px 7px" }}>Esc</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 14, padding: "12px 14px" }}>
            <Search size={16} color="#94a3b8" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search pages, scans, reports, billing, logout..."
              style={{ flex: 1, border: "none", background: "transparent", fontSize: 14, color: "#111827" }}
            />
          </div>
        </div>

        <div style={{ maxHeight: "60vh", overflowY: "auto", padding: 12 }}>
          {actions.length ? (
            actions.map((action, index) => {
              const Icon = action.icon;
              const active = index === selectedIndex;
              return (
                <motion.button
                  key={action.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(index)}
                  onClick={() => {
                    action.run();
                    onClose();
                  }}
                  whileHover={{ x: 3 }}
                  style={{
                    width: "100%",
                    border: "none",
                    background: active ? "#f8fafc" : "transparent",
                    borderRadius: 16,
                    padding: "12px 14px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    textAlign: "left",
                    cursor: "pointer",
                    marginBottom: 6,
                    outline: active ? "1px solid #dbeafe" : "none",
                  }}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 12, background: active ? "#e0e7ff" : "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={16} color={active ? "#4f46e5" : "#475569"} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{action.label}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{action.description}</div>
                  </div>
                  {action.shortcut && (
                    <span style={{ fontSize: 10, fontWeight: 700, color: "#64748b", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "4px 7px", flexShrink: 0 }}>
                      {action.shortcut}
                    </span>
                  )}
                </motion.button>
              );
            })
          ) : (
            <div style={{ padding: "28px 12px", textAlign: "center" }}>
              <div style={{ width: 54, height: 54, borderRadius: 18, background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", border: "1px solid #e2e8f0" }}>
                <Search size={20} color="#94a3b8" />
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginBottom: 4 }}>No matching actions</div>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>Try searching for reports, scans, billing, or dashboard.</div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState("overview");
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [showPricing, setShowPricing] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [scanModalEngine, setScanModalEngine] = useState("codescan");
  const [globalScanToast, setGlobalScanToast] = useState(null);
  const [user, setUser] = useState(null);
  const [credits, setCredits] = useState(0);
  const [creditsData, setCreditsData] = useState(null);
  const [creditsLoading, setCreditsLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [teamFocusRunId, setTeamFocusRunId] = useState(null);
  const [globalSelectedRunId, setGlobalSelectedRunId] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const seenNotificationIdsRef = useRef(new Set());
  const [activeTeamId, setActiveTeamId] = useState(() => localStorage.getItem("bugaudit:active-team-id") || "");

  useEffect(() => {
    document.body.classList.add("dashboard-shell");
    return () => document.body.classList.remove("dashboard-shell");
  }, []);

  const promptToolUpgrade = useCallback(async (toolId) => {
    const accessContext = getToolAccessContext(creditsData, toolId);
    if (accessContext.canManageTeamCredits) {
      if (accessContext.suggestedTeamId) setActiveTeamId(accessContext.suggestedTeamId);
      setGlobalScanToast({ message: getToolAccessMessage(creditsData, toolId), type: "warning" });
      setPage("teams");
      setShowCommandPalette(false);
      setCommandQuery("");
      return;
    }
    if (accessContext.canRequestTeamCredits) {
      try {
        await api.post("/team/credits/request", {
          team_id: accessContext.suggestedTeamId || activeTeamId || null,
          bucket: accessContext.bucket,
          amount: 25,
          reason: `Requested from ${TOOL_DISPLAY_NAMES[toolId] || toolId} workspace`,
        });
        if (accessContext.suggestedTeamId) setActiveTeamId(accessContext.suggestedTeamId);
        setGlobalScanToast({ message: `Requested more ${TOOL_DISPLAY_NAMES[toolId] || toolId} credits from your team admin.`, type: "success" });
        setPage("teams");
        setShowCommandPalette(false);
        setCommandQuery("");
      } catch (error) {
        setGlobalScanToast({ message: getScanErrorMessage(error), type: "warning" });
      }
      return;
    }
    setGlobalScanToast({ message: getUpgradeMessage(toolId), type: "warning" });
    setShowPricing(true);
  }, [activeTeamId, creditsData]);

  const changePage = useCallback((nextPage) => {
    if (!isDashboardPage(nextPage)) return;
    const requiredTool = getPageAccessTool(nextPage);
    if (requiredTool && creditsData && !hasToolAccess(creditsData, requiredTool)) {
      promptToolUpgrade(requiredTool);
      return;
    }
    setPage(nextPage);
    setShowCommandPalette(false);
    setCommandQuery("");
  }, [creditsData, promptToolUpgrade]);

  const openCodeScanModal = useCallback(() => {
    setScanModalEngine("codescan");
    setShowScanModal(true);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("bugaudit:dashboard-page");
    navigate("/login");
  }, [navigate]);

  const openSecurityScanModal = useCallback(() => {
    if (creditsData && !hasToolAccess(creditsData, "security")) {
      promptToolUpgrade("security");
      return;
    }
    setScanModalEngine("security");
    setShowScanModal(true);
  }, [creditsData, promptToolUpgrade]);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const response = await fetch(`${BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) return;
      const nextUser = await response.json();
      setUser(nextUser);
      localStorage.setItem("user", JSON.stringify(nextUser));
    } catch (_) {}
  }, []);

  useEffect(() => {
    const queryPage = searchParams.get("page");
    const storedPage = localStorage.getItem("bugaudit:dashboard-page");
    const preferredPage = isDashboardPage(queryPage)
      ? queryPage
      : isDashboardPage(storedPage)
        ? storedPage
        : "overview";

    if (preferredPage !== page) {
      setPage(preferredPage);
    }
  }, []);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    const paymentStatus = searchParams.get("payment");
    if (!sessionId || paymentStatus !== "success") return;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("session_id");
    nextParams.delete("payment");
    if (!nextParams.get("page")) {
      nextParams.set("page", page);
    }
    setSearchParams(nextParams, { replace: true });

    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`${BASE_URL}/payment/history`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(payments => {
        const match = Array.isArray(payments)
          ? payments.find(p => p.stripe_session_id === sessionId)
          : null;
        setPaymentSuccess(match ?? { item_type: "plan", item_id: "pro" });
        fetchCredits();
      })
      .catch(() => {
        setPaymentSuccess({ item_type: "plan", item_id: "pro" });
      });
  }, []);

  const fetchCredits = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setCreditsLoading(true);
    try {
      const data = await api.get("/payment/credits");
      setCredits(data?.scan_credits ?? data?.credits ?? 0);
      setCreditsData(data ?? null);
    } catch (_) {
      setCredits(0);
      setCreditsData(null);
    } finally { setCreditsLoading(false); }
  }, []);

  const fetchNotificationsSummary = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const data = await api.get("/notifications");
      setUnreadNotifications(Number(data?.unread_count ?? 0));
      const items = Array.isArray(data?.items) ? data.items : [];
      const nextIds = new Set(items.map((item) => String(item?.id || "")));
      const newestUnread = items.find((item) => !item?.read && !seenNotificationIdsRef.current.has(String(item?.id || "")));
      if (seenNotificationIdsRef.current.size > 0 && newestUnread) {
        setGlobalScanToast({
          message: newestUnread.title || newestUnread.message || "A new notification is ready",
          type: newestUnread.level === "warning" ? "warning" : newestUnread.level === "error" ? "error" : "info",
        });
      }
      seenNotificationIdsRef.current = nextIds;
    } catch (_) {
      setUnreadNotifications(0);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try { setUser(JSON.parse(storedUser)); } catch (e) {}
    }
    fetchUser();
    fetchCredits();
    fetchNotificationsSummary();
  }, [fetchCredits, fetchNotificationsSummary, fetchUser]);

  useEffect(() => {
    const pollNotifications = () => {
      if (document.visibilityState === "hidden") return;
      fetchNotificationsSummary();
    };
    const intervalId = setInterval(pollNotifications, 12000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchNotificationsSummary();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [fetchNotificationsSummary]);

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

  useEffect(() => {
    localStorage.setItem("bugaudit:dashboard-page", page);
    const nextParams = new URLSearchParams(searchParams);
    if (nextParams.get("page") !== page) {
      nextParams.set("page", page);
      setSearchParams(nextParams, { replace: true });
    }
  }, [page, searchParams, setSearchParams]);

  useEffect(() => {
    const handler = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setShowCommandPalette(true);
      } else if (event.key === "/") {
        const tagName = event.target?.tagName?.toLowerCase();
        const isTyping = tagName === "input" || tagName === "textarea" || event.target?.isContentEditable;
        if (!isTyping) {
          event.preventDefault();
          setShowCommandPalette(true);
        }
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const handler = (event) => {
      if (event?.data?.type !== "bugaudit-assign-developer") return;
      const runId = event?.data?.runId;
      if (runId) {
        setTeamFocusRunId(runId);
      }
      changePage("teams");
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [changePage]);

  const pageLabel = DASHBOARD_PAGE_META[page]?.label ?? page;
  const activePlan = creditsData?.active_plan;
  const planMeta = activePlan ? PLAN_META[activePlan] : null;
  const activePageTool = getPageAccessTool(page);
  const isActivePageLocked = Boolean(activePageTool && creditsData && !hasToolAccess(creditsData, activePageTool));
  const personalCredits = Number(creditsData?.personal_wallet?.remaining ?? creditsData?.scan_credits ?? credits ?? 0);
  const teamWallets = Array.isArray(creditsData?.team_wallets) ? creditsData.team_wallets : [];
  const activeTeamWallet = teamWallets.find((wallet) => wallet.team_id === activeTeamId) || teamWallets[0] || null;
  const isTeamDashboard = page === "teams";
  const teamCredits = activeTeamWallet
    ? Object.values(activeTeamWallet.remaining || {}).reduce((sum, value) => sum + Number(value ?? 0), 0)
    : teamWallets.reduce((sum, wallet) => sum + Object.values(wallet?.remaining || {}).reduce((inner, value) => inner + Number(value ?? 0), 0), 0);
  const notificationBadge = unreadNotifications > 99 ? "99+" : unreadNotifications > 0 ? String(unreadNotifications) : null;
  const commandActions = [
    ...Object.entries(DASHBOARD_PAGE_META).map(([key, meta]) => ({
      id: `page-${key}`,
      label: meta.label,
      description: `Jump to the ${meta.label.toLowerCase()} workspace`,
      shortcut: key === page ? "Current" : "Go",
      icon: meta.icon,
      keywords: meta.keywords,
      run: () => changePage(key),
    })),
    {
      id: "new-scan",
      label: "Start New Scan",
      description: "Open the GitHub or ZIP code scan modal",
      shortcut: "Ctrl+K",
      icon: Shield,
      keywords: "scan new github zip upload security",
      run: () => {
        openCodeScanModal();
        changePage("scans");
      },
    },
    {
      id: "new-security-audit",
      label: "Start Security Audit",
      description: "Open the dedicated Snyk and OSV.dev audit flow",
      shortcut: "Audit",
      icon: ScanLine,
      keywords: "security audit snyk osv dependency vulnerabilities",
      run: () => {
        openSecurityScanModal();
        changePage("security");
      },
    },
    {
      id: "open-codepulse",
      label: "Open CodePulse",
      description: "Jump into project health analysis and recent baselines",
      shortcut: "Pulse",
      icon: Radar,
      keywords: "codepulse health duplication complexity risk project",
      run: () => changePage("codepulse"),
    },
    {
      id: "open-supplylens",
      label: "Open SupplyLens",
      description: "Review SBOM generation, dependencies, and CycloneDX exports",
      shortcut: "SBOM",
      icon: Package,
      keywords: "supplylens sbom dependencies purl cyclonedx licenses",
      run: () => changePage("supplylens"),
    },
    {
      id: "view-plans",
      label: "Open Pricing",
      description: "Review plans and buy more credits",
      shortcut: "Plan",
      icon: Sparkles,
      keywords: "pricing plans upgrade credits billing buy",
      run: () => setShowPricing(true),
    },
    {
      id: "go-home",
      label: "Back To Landing Page",
      description: "Return to the marketing site and home screen",
      shortcut: "Home",
      icon: Home,
      keywords: "home landing page welcome",
      run: () => navigate("/"),
    },
    {
      id: "logout",
      label: "Log Out",
      description: "Clear this session and return to the login page",
      shortcut: "Exit",
      icon: LogOut,
      keywords: "logout sign out session exit",
      run: handleLogout,
    },
  ].filter((action) => {
    const haystack = `${action.label} ${action.description} ${action.keywords}`.toLowerCase();
    const needle = commandQuery.trim().toLowerCase();
    return !needle || haystack.includes(needle);
  });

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
        input:focus, select:focus { outline:none; }
        select {
          appearance: none;
          background-image:
            linear-gradient(45deg, transparent 50%, #64748b 50%),
            linear-gradient(135deg, #64748b 50%, transparent 50%),
            linear-gradient(to right, transparent, transparent);
          background-position:
            calc(100% - 18px) calc(50% - 3px),
            calc(100% - 12px) calc(50% - 3px),
            calc(100% - 2.5rem) 0.4rem;
          background-size: 6px 6px, 6px 6px, 1px 70%;
          background-repeat: no-repeat;
          padding-right: 40px;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
        }
        select:hover {
          border-color: #cbd5e1;
          box-shadow: 0 10px 24px rgba(15,23,42,0.06);
        }
        input[type=range] { -webkit-appearance: none; appearance: none; }
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%;
          background: #111827; cursor: pointer; border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.25);
          transition: transform 0.1s;
        }
        input[type=range]::-webkit-slider-thumb:hover { transform: scale(1.15); }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { opacity: 1; }
      `}</style>

      <AnimatePresence>
        {paymentSuccess && (
          <PaymentSuccessToast payment={paymentSuccess} onClose={() => { setPaymentSuccess(null); fetchCredits(); }} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {globalScanToast && (
          <ScanToast message={globalScanToast.message} type={globalScanToast.type} onClose={() => setGlobalScanToast(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {globalSelectedRunId && (
          <ScanDetailModal
            runId={globalSelectedRunId}
            currentUser={user}
            onIssueAssigned={() => {
              fetchNotificationsSummary();
            }}
            onClose={() => {
              setGlobalSelectedRunId(null);
              fetchNotificationsSummary();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showScanModal && (
          <NewScanModal
            onClose={() => setShowScanModal(false)}
            defaultEngine={scanModalEngine}
            onSuccess={(result) => {
              setShowScanModal(false);
              fetchCredits();
              const engineMeta = SCAN_ENGINE_META[result?.engine === "security" ? "security" : "codescan"];
              const sourceLabel = result?.display_name || engineMeta.label;
              if (result?.status === "completed") {
                setGlobalScanToast({ message: `${engineMeta.label} completed for ${sourceLabel} - ${result.credits_used ?? 0} credits used`, type: "success" });
              } else {
                setGlobalScanToast({ message: `${engineMeta.label} queued for ${sourceLabel}`, type: "running" });
              }
              changePage(result?.engine === "security" ? "security" : "scans");
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPricing && <PricingModal open={showPricing} onClose={() => { setShowPricing(false); fetchCredits(); }} />}
      </AnimatePresence>

      <AnimatePresence>
        {showCommandPalette && (
          <CommandPalette
            open={showCommandPalette}
            query={commandQuery}
            setQuery={setCommandQuery}
            actions={commandActions}
            onClose={() => {
              setShowCommandPalette(false);
              setCommandQuery("");
            }}
          />
        )}
      </AnimatePresence>

      <div style={{ display: "flex", minHeight: "100vh", background: "#f5f6fa", fontFamily: "'Manrope', sans-serif", overflow: "hidden" }}>

        {/*  SIDEBAR  */}
        <nav style={{ width: 248, minWidth: 248, background: "white", borderRight: "1px solid #e5e7eb", display: "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto", boxShadow: "0 0 0 1px rgba(148,163,184,0.06)", height: "100%" }}>

          <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid #f5f5f5" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: "white", border: "1.5px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", padding: 3, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                <BugAuditLogo size={32} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif", letterSpacing: "-0.02em" }}>BugAudit-Engines</div>
                <div style={{ fontSize: 9, color: "#9ca3af", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, marginTop: 1 }}>Engine - v3.0</div>
              </div>
            </div>
          </div>

          <div style={{ padding: "12px 14px", borderBottom: "1px solid #f9fafb" }}>
            <div onClick={() => setShowCommandPalette(true)} style={{ display: "flex", alignItems: "center", gap: 8, background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 10, padding: "8px 12px", cursor: "pointer" }}>
              <Search size={13} color="#94a3b8" />
              <span style={{ fontSize: 12.5, color: "#94a3b8", fontWeight: 500, flex: 1 }}>Search anything...</span>
              <span style={{ fontSize: 10, color: "#cbd5e1", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 5, padding: "1px 6px", fontFamily: "monospace" }}>K</span>
            </div>
          </div>

          <div style={{ padding: "10px 14px 2px" }}>
            <motion.button onClick={() => navigate('/')} whileHover={{ background: "#eff6ff" }}
              style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 12px", borderRadius: 10, cursor: "pointer", fontSize: 12.5, color: "#2563eb", background: "transparent", border: "none", width: "100%", textAlign: "left", fontWeight: 600, fontFamily: "'Manrope', sans-serif" }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Home size={12} color="#2563eb" />
              </div>
              Back to Home
            </motion.button>
          </div>

          <div style={{ padding: "10px 14px 4px" }}>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", color: "#cbd5e1", textTransform: "uppercase", marginBottom: 8, paddingLeft: 10 }}>Workspace</div>
            <NavItem icon={LayoutDashboard} label="Dashboard"    active={page === "overview"}    onClick={() => changePage("overview")}    iconColor="#2563eb" iconBg="#eff6ff" />
            <NavItem icon={Users}           label="Team Dashboard" active={page === "teams"} onClick={() => changePage("teams")} iconColor="#0f766e" iconBg="#ecfeff" />
            <NavItem icon={FileText}        label="Reports"      active={page === "reports"} onClick={() => changePage("reports")} iconColor="#6b7280" iconBg="#f9fafb" />
            <NavItem icon={Bell}            label="Notifications" active={page === "notifications"} onClick={() => changePage("notifications")} badge={notificationBadge} iconColor="#dc2626" iconBg="#fef2f2" />
          </div>

          <div style={{ padding: "4px 14px" }}>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", color: "#cbd5e1", textTransform: "uppercase", marginBottom: 8, paddingLeft: 10 }}>Engines</div>
            <NavItem icon={Activity}        label="Performance"  active={page === "performance"} onClick={() => changePage("performance")} locked={Boolean(creditsData && !hasToolAccess(creditsData, "performance"))} iconColor="#0891b2" iconBg="#ecfeff" />
            <NavItem icon={Shield}          label="Code Scans"   active={page === "scans"}       onClick={() => changePage("scans")}       locked={Boolean(creditsData && !hasToolAccess(creditsData, "codescan"))} iconColor="#16a34a" iconBg="#f0fdf4" />
            <NavItem icon={ScanLine}        label="Security"     active={page === "security"}    onClick={() => changePage("security")}    locked={Boolean(creditsData && !hasToolAccess(creditsData, "security"))} iconColor="#0f766e" iconBg="#ecfeff" />
            <NavItem icon={Radar}           label="Beta CodePulse"    active={page === "codepulse"}   onClick={() => changePage("codepulse")}   locked={Boolean(creditsData && !hasToolAccess(creditsData, "codepulse"))} iconColor="#0f766e" iconBg="#ecfeff" />
            <NavItem icon={Package}         label="Beta SupplyLens"   active={page === "supplylens"}  onClick={() => changePage("supplylens")}  locked={Boolean(creditsData && !hasToolAccess(creditsData, "supplylens"))} iconColor="#c2410c" iconBg="#fff7ed" />
            <NavItem icon={Sparkles}        label="Helios AI"    active={page === "helios"}      onClick={() => changePage("helios")}      locked={Boolean(creditsData && !hasToolAccess(creditsData, "helios"))} iconColor="#0891b2" iconBg="#ecfeff" />
          </div>

          <div style={{ padding: "4px 14px 12px" }}>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", color: "#cbd5e1", textTransform: "uppercase", marginBottom: 8, paddingLeft: 10 }}>Account</div>
            <NavItem icon={CreditCard} label="Billing & Credits" active={page === "billing"} onClick={() => changePage("billing")} iconColor="#7c3aed" iconBg="#f5f3ff" />
          </div>

          <CreditsWidget credits={credits} loading={creditsLoading} activePlan={activePlan} creditsData={creditsData} />

          <div style={{ margin: "0 14px 14px", padding: "10px 14px", borderRadius: 12, background: health ? "#f0fdf4" : "#fef2f2", border: `1px solid ${health ? "#bbf7d0" : "#fecaca"}`, display: "flex", alignItems: "center", gap: 8 }}>
            <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 2 }}
              style={{ width: 7, height: 7, borderRadius: "50%", background: health ? "#16a34a" : "#dc2626" }} />
            <span style={{ fontSize: 11, color: health ? "#15803d" : "#dc2626", fontWeight: 700 }}>
              {healthLoading ? "Checking..." : health ? "Backend Online" : "Backend Offline"}
            </span>
            <button onClick={checkHealth} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#9ca3af", display: "flex", padding: 0 }}>
              <RefreshCw size={11} />
            </button>
          </div>

          <div style={{ padding: "14px", borderTop: "1px solid #f5f5f5" }}>
            <motion.div whileHover={{ background: "#f8fafc" }}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 11, cursor: "pointer", marginBottom: 10 }}>
              {getUserAvatar(user) ? (
                <img src={getUserAvatar(user)} alt="profile" style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
              ) : (
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #0891b2)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
                  {getUserDisplay(user, "U")[0] ?? "U"}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{getUserDisplay(user)}</div>
                {activePlan && planMeta ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                    <planMeta.icon size={10} color={planMeta.color} />
                    <span style={{ fontSize: 10, color: planMeta.color, fontWeight: 700 }}>{planMeta.name} Plan</span>
                  </div>
                ) : (
                  <div style={{ fontSize: 11, color: "#9ca3af", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{getUserEmail(user)}</div>
                )}
              </div>
              <MoreHorizontal size={14} color="#9ca3af" />
            </motion.div>

            {!activePlan ? (
              <div style={{ background: "linear-gradient(135deg, #111827, #1e293b)", borderRadius: 14, padding: "14px 16px", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: "rgba(93,223,255,0.07)" }} />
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
                <div style={{ fontSize: 10, color: "#6b7280", lineHeight: 1.5, marginBottom: 10 }}>
                  {credits.toLocaleString()} scan credits remaining
                </div>
                <motion.button onClick={() => changePage("billing")} whileHover={{ opacity: 0.9 }} whileTap={{ scale: 0.97 }}
                  style={{ width: "100%", padding: "8px 0", borderRadius: 9, background: planMeta.color, border: "none", color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                  Manage Billing
                </motion.button>
              </div>
            )}
          </div>
        </nav>

        {/*  MAIN  */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          <div style={{
            minHeight: 72, background: "white", borderBottom: "1px solid #f0f0f0",
            display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center",
            padding: "12px 20px", gap: 12,
            flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.04)"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>BugAudit-Engines</span>
              <ChevronRight size={13} color="#d1d5db" />
              <span style={{ fontSize: 13, color: "#111827", fontWeight: 700, fontFamily: "'Sora', sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{pageLabel}</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "flex-end", justifySelf: "end", minWidth: 0, maxWidth: "100%" }}>
              
              {isTeamDashboard ? (
                <motion.button onClick={() => changePage("teams")} whileHover={{ scale: 1.02 }}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "7px 12px", cursor: "pointer" }}>
                  <Users size={12} color="#2563eb" />
                  <span style={{ fontSize: 12, color: "#1d4ed8", fontWeight: 700, fontFamily: "'Sora', sans-serif" }}>
                    {creditsLoading ? "..." : teamCredits.toLocaleString()}
                  </span>
                  <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>team credits</span>
                </motion.button>
              ) : (
                <motion.button onClick={() => changePage("billing")} whileHover={{ scale: 1.02 }}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "7px 12px", cursor: "pointer" }}>
                  <ZapIcon size={12} color="#16a34a" />
                  <span style={{ fontSize: 12, color: "#15803d", fontWeight: 700, fontFamily: "'Sora', sans-serif" }}>
                    {creditsLoading ? "..." : personalCredits.toLocaleString()}
                  </span>
                  <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>personal credits</span>
                </motion.button>
              )}

              {isTeamDashboard && teamWallets.length > 0 ? (
                <div style={{ width: 220, flexShrink: 0 }}>
                  <DropdownComponent
                    title=""
                    options={teamWallets.map((wallet) => ({
                      id: wallet.team_id,
                      label: wallet.team_name || "Team workspace",
                      description: `${wallet.role || "member"} - ${Object.values(wallet.remaining || {}).reduce((sum, value) => sum + Number(value ?? 0), 0).toLocaleString()} credits`,
                      badge: String(wallet.role || "").toUpperCase(),
                    }))}
                    value={activeTeamWallet?.team_id || activeTeamId}
                    placeholder="Switch team"
                    currentSelectionLabel="Active team"
                    descriptionText="Keep the current team workspace visible while you move through the dashboard."
                    searchPlaceholder="Search team workspaces..."
                    emptyTitle="No team workspaces"
                    emptyBody="Create or join a workspace to start using team credits."
                    onSelect={(option) => {
                      const nextTeamId = String(option.id);
                      setActiveTeamId(nextTeamId);
                      localStorage.setItem("bugaudit:active-team-id", nextTeamId);
                      changePage("teams");
                    }}
                  />
                </div>
              ) : null}

              {activePlan && planMeta && (
                <motion.button onClick={() => changePage("billing")} whileHover={{ scale: 1.02 }}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: `${planMeta.color}12`, border: `1px solid ${planMeta.color}30`, borderRadius: 10, padding: "7px 12px", cursor: "pointer" }}>
                  <planMeta.icon size={12} color={planMeta.color} />
                  <span style={{ fontSize: 12, color: planMeta.color, fontWeight: 700 }}>{planMeta.name}</span>
                </motion.button>
              )}

              <motion.button onClick={() => changePage("teams")} whileHover={{ scale: 1.02 }}
                style={{ display: "flex", alignItems: "center", gap: 6, background: "#ecfeff", border: "1px solid #a5f3fc", borderRadius: 10, padding: "7px 12px", cursor: "pointer" }}>
                <Users size={12} color="#0f766e" />
                <span style={{ fontSize: 12, color: "#0f766e", fontWeight: 700 }}>Team Dashboard</span>
              </motion.button>

              <div style={{ display: "flex", alignItems: "center", gap: 6, background: health ? "#f0fdf4" : "#fef2f2", border: `1px solid ${health ? "#bbf7d0" : "#fecaca"}`, borderRadius: 10, padding: "7px 12px" }}>
                {health ? <Wifi size={13} color="#16a34a" /> : <WifiOff size={13} color="#dc2626" />}
                <span style={{ fontSize: 11, color: health ? "#15803d" : "#dc2626", fontWeight: 600 }}>
                  {healthLoading ? "Checking" : health ? "Online" : "Offline"}
                </span>
              </div>

              <motion.button onClick={() => changePage("notifications")} whileHover={{ scale: 1.05 }} style={{ position: "relative", width: 38, height: 38, borderRadius: 11, background: "#f8fafc", border: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
                <Bell size={16} color="#6b7280" />
                {unreadNotifications > 0 && (
                  <span style={{ position: "absolute", top: 4, right: 4, minWidth: 16, height: 16, borderRadius: 999, background: "#ef4444", border: "2px solid white", color: "white", fontSize: 9, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px" }}>
                    {notificationBadge}
                  </span>
                )}
              </motion.button>

              <motion.button onClick={handleLogout} whileHover={{ scale: 1.02 }}
                style={{ display: "flex", alignItems: "center", gap: 7, background: "#fff7ed", border: "1px solid #fdba74", borderRadius: 10, padding: "8px 12px", cursor: "pointer", flexShrink: 0 }}>
                <LogOut size={13} color="#c2410c" />
                <span style={{ fontSize: 12, color: "#9a3412", fontWeight: 800 }}>Logout</span>
              </motion.button>

              <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "5px 12px 5px 5px", background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 12, cursor: "pointer", flexShrink: 0, maxWidth: "min(100%, 240px)" }}>
                {getUserAvatar(user) ? (
                  <img src={getUserAvatar(user)} alt="profile" style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #0891b2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "white", flexShrink: 0 }}>
                    {getUserDisplay(user, "U")[0] ?? "U"}
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 100 }}>{getUserDisplay(user)}</div>
                  <div style={{ fontSize: 10, color: "#9ca3af", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 100 }}>{getUserEmail(user)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "24px clamp(16px, 2vw, 28px)" }}>
            <div style={dashboardContentShellStyle}>
              <AnimatePresence mode="wait">
                {isActivePageLocked && (
                  <LockedWorkspacePage
                    key={`locked-${page}`}
                    toolId={activePageTool}
                    currentPlan={activePlan}
                    creditsData={creditsData}
                    onUpgrade={() => setShowPricing(true)}
                    onOpenTeamDashboard={() => {
                      const accessContext = getToolAccessContext(creditsData, activePageTool);
                      if (accessContext?.suggestedTeamId) setActiveTeamId(accessContext.suggestedTeamId);
                      setPage("teams");
                    }}
                    onRequestTeamCredits={() => promptToolUpgrade(activePageTool)}
                  />
                )}
                {!isActivePageLocked && page === "overview" && (
                  <OverviewPage
                    key="overview"
                    setPage={changePage}
                    health={health}
                    healthLoading={healthLoading}
                    setShowPricing={setShowPricing}
                    user={user}
                    credits={credits}
                    creditsData={creditsData}
                    creditsLoading={creditsLoading}
                    currentUser={user}
                    onToolBlocked={promptToolUpgrade}
                  />
                )}
                {!isActivePageLocked && page === "teams" && (
                  <TeamDashboard
                    key="teams"
                    creditsData={creditsData}
                    onRefreshUser={fetchUser}
                    onRefreshCredits={fetchCredits}
                    preferredTeamId={activeTeamId}
                    onTeamChange={setActiveTeamId}
                    focusRunId={teamFocusRunId}
                    onConsumedFocusRunId={() => setTeamFocusRunId(null)}
                    onOpenScanDetail={(runId) => {
                      setGlobalSelectedRunId(runId);
                      fetchNotificationsSummary();
                    }}
                  />
                )}
                {!isActivePageLocked && page === "performance" && <PerfHistoryPage key="performance" />}
                {!isActivePageLocked && page === "scans" && (
                  <ScanHistoryPage key="scans" onNewScan={openCodeScanModal} onRefreshCredits={fetchCredits} currentUser={user} />
                )}
                {!isActivePageLocked && page === "security" && (
                  <SecurityPage key="security" onNewAudit={openSecurityScanModal} onRefreshCredits={fetchCredits} currentUser={user} />
                )}
                {!isActivePageLocked && page === "codepulse" && (
                  <CodePulsePage key="codepulse" creditsData={creditsData} onRefreshCredits={fetchCredits} />
                )}
                {!isActivePageLocked && page === "supplylens" && (
                  <SupplyLensPage key="supplylens" creditsData={creditsData} onRefreshCredits={fetchCredits} />
                )}
                {!isActivePageLocked && page === "helios" && (
                  <HeliosPage key="helios" creditsData={creditsData} onRefreshCredits={fetchCredits} />
                )}
                {!isActivePageLocked && page === "billing" && (
                  <BillingPage
                    key="billing"
                    credits={credits}
                    creditsData={creditsData}
                    creditsLoading={creditsLoading}
                    onRefreshCredits={fetchCredits}
                    onUpgrade={() => setShowPricing(true)}
                    onOpenScans={() => changePage("scans")}
                  />
                )}
                {!isActivePageLocked && page === "reports" && <ReportsPage key="reports" currentUser={user} />}
                {!isActivePageLocked && page === "notifications" && (
                  <NotificationsPage
                    key="notifications"
                    onUnreadCountChange={setUnreadNotifications}
                    onNavigate={(nextPage) => changePage(nextPage)}
                    onOpenScanDetail={(runId) => {
                      changePage("teams");
                      setGlobalSelectedRunId(runId);
                    }}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

