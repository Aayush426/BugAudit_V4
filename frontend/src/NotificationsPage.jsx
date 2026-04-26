import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  Shield,
  TriangleAlert,
  Users,
  Activity,
  RefreshCw,
} from "lucide-react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseResponse(response) {
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(data?.detail || "Request failed");
  return data;
}

const api = {
  get: (path) => fetch(`${BASE_URL}${path}`, { headers: getAuthHeaders() }).then(parseResponse),
  post: (path, body = {}) =>
    fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(body),
    }).then(parseResponse),
};

const levelMeta = {
  success: { color: "#16a34a", bg: "#f0fdf4", icon: CheckCircle2 },
  warning: { color: "#d97706", bg: "#fffbeb", icon: TriangleAlert },
  info: { color: "#2563eb", bg: "#eff6ff", icon: Bell },
};

const kindIcon = {
  scan_completed: Shield,
  scan_failed: TriangleAlert,
  issue_assigned: Users,
  report_review_requested: FileText,
  report_review_completed: CheckCircle2,
  performance_completed: Activity,
  performance_finished: Clock3,
  team_join_request: Users,
  team_join_approved: Users,
  team_join_rejected: TriangleAlert,
  team_created: Users,
};

function notificationHref(item) {
  if (item?.action?.type === "open_scan" && item?.action?.run_id) {
    return `/dashboard?page=teams&run=${encodeURIComponent(item.action.run_id)}`;
  }
  if (item?.action?.type === "open_team") {
    return "/dashboard?page=teams";
  }
  if (item?.action?.type === "open_performance") {
    return "/dashboard?page=performance";
  }
  return null;
}

export default function NotificationsPage({ onOpenScanDetail, onNavigate, onUnreadCountChange }) {
  const [data, setData] = useState({ unread_count: 0, items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/notifications");
      setData(response || { unread_count: 0, items: [] });
      onUnreadCountChange?.(Number(response?.unread_count ?? 0));
      setError("");
    } catch (err) {
      setError(err.message || "Could not load notifications");
    } finally {
      setLoading(false);
    }
  }, [onUnreadCountChange]);

  const markRead = useCallback(async (notificationId) => {
    if (!notificationId) return;
    try {
      await api.post(`/notifications/${notificationId}/read`);
    } catch (_) {}
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const items = Array.isArray(data?.items) ? data.items : [];
  const filtered = useMemo(() => {
    if (filter === "unread") return items.filter((item) => !item.read);
    if (filter === "team") return items.filter((item) => String(item.kind || "").includes("team") || String(item.kind || "").includes("issue"));
    return items;
  }, [filter, items]);

  const markAllRead = async () => {
    await api.post("/notifications/read-all");
    onUnreadCountChange?.(0);
    await load();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginBottom: 22, flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg, #f97316, #dc2626)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bell size={18} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Notifications Center</div>
              <div style={{ fontSize: 13, color: "#64748b" }}>Approvals, assignments, scan completions, and team events now land in one feed.</div>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={load} style={{ borderRadius: 10, border: "1px solid #e2e8f0", background: "white", padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#334155", display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={markAllRead} style={{ borderRadius: 10, border: "none", background: "#111827", padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "white", display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <CheckCheck size={13} /> Mark All Read
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 18 }}>
        {[
          { label: "Unread", value: data?.unread_count ?? 0, color: "#dc2626", bg: "#fef2f2" },
          { label: "Team Events", value: items.filter((item) => String(item.kind || "").includes("team") || String(item.kind || "").includes("issue")).length, color: "#0891b2", bg: "#ecfeff" },
          { label: "Completed Scans", value: items.filter((item) => item.kind === "scan_completed").length, color: "#16a34a", bg: "#f0fdf4" },
        ].map((card) => (
          <div key={card.label} style={{ borderRadius: 18, border: "1px solid #e5e7eb", background: card.bg, padding: "18px 20px" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{card.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: card.color, fontFamily: "'Sora', sans-serif" }}>{card.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { id: "all", label: "All Activity" },
          { id: "unread", label: "Unread" },
          { id: "team", label: "Team & Assignments" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            style={{
              borderRadius: 999,
              border: filter === tab.id ? "1px solid #111827" : "1px solid #e5e7eb",
              background: filter === tab.id ? "#111827" : "white",
              color: filter === tab.id ? "white" : "#475569",
              padding: "8px 12px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 20, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>Loading notifications...</div>
        ) : error ? (
          <div style={{ padding: 20, color: "#dc2626" }}>{error}</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 36, textAlign: "center", color: "#64748b" }}>No notifications in this view yet.</div>
        ) : (
          filtered.map((item, index) => {
            const level = levelMeta[item.level] || levelMeta.info;
            const AccentIcon = kindIcon[item.kind] || level.icon;
            const href = notificationHref(item);
            return (
              <div key={item.id || index} style={{ padding: "16px 20px", borderBottom: index < filtered.length - 1 ? "1px solid #f1f5f9" : "none", background: item.read ? "white" : "#fcfcff" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 14, background: level.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <AccentIcon size={17} color={level.color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>{item.title}</div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{item.created_at ? new Date(item.created_at).toLocaleString() : ""}</div>
                    </div>
                    <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.65, marginBottom: 10 }}>{item.message}</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {item?.action?.run_id && (
                        <button
                          onClick={async () => {
                            await markRead(item.id);
                            onNavigate?.("teams");
                            onOpenScanDetail?.(item.action.run_id);
                            await load();
                          }}
                          style={{ borderRadius: 10, border: "none", background: "#111827", color: "white", padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                        >
                          Open Report
                        </button>
                      )}
                      {href && !item?.action?.run_id && (
                        <button
                          onClick={async () => {
                            await markRead(item.id);
                            onNavigate?.(href.includes("performance") ? "performance" : "teams");
                            await load();
                          }}
                          style={{ borderRadius: 10, border: "1px solid #e5e7eb", background: "white", color: "#334155", padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
                        >
                          <ExternalLink size={12} /> Open Workspace
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
