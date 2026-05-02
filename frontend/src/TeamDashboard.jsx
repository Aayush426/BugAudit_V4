import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  Copy,
  Crown,
  ExternalLink,
  FileText,
  Filter,
  Layers3,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Package,
  Radar,
  Users,
  Zap,
  ScanLine,
  Activity,
} from "lucide-react";
import DropdownComponent from "./components/ui/dropdown-01";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseResponse(response) {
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
    const message = typeof data === "string" ? data : data?.detail?.message ?? data?.detail ?? data?.error ?? "Request failed";
    throw new Error(message);
  }
  return data;
}

const api = {
  get: (path) => fetch(`${BASE_URL}${path}`, { headers: getAuthHeaders() }).then(parseResponse),
  post: (path, body) =>
    fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(body),
    }).then(parseResponse),
  put: (path, body) =>
    fetch(`${BASE_URL}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(body),
    }).then(parseResponse),
};

const bucketMeta = {
  codescan: { label: "Code", icon: Shield, color: "#2563eb", bg: "#eff6ff" },
  codepulse: { label: "CodePulse", icon: Radar, color: "#0f766e", bg: "#ecfeff" },
  supplylens: { label: "SupplyLens", icon: Package, color: "#c2410c", bg: "#fff7ed" },
  security: { label: "Security", icon: ScanLine, color: "#16a34a", bg: "#f0fdf4" },
  performance: { label: "Performance", icon: Activity, color: "#d97706", bg: "#fffbeb" },
  helios: { label: "Helios", icon: Sparkles, color: "#0891b2", bg: "#ecfeff" },
};

const cardStyle = {
  background: "white",
  border: "1px solid #e5e7eb",
  borderRadius: 20,
  padding: 20,
  boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
};

const inputStyle = {
  width: "100%",
  border: "1px solid #dbe1ea",
  borderRadius: 12,
  padding: "11px 14px",
  fontSize: 13,
  color: "#111827",
  outline: "none",
  background: "white",
  fontFamily: "'Manrope', sans-serif",
};

const buttonBase = {
  borderRadius: 10,
  border: "none",
  cursor: "pointer",
  fontSize: 12,
  fontWeight: 700,
  padding: "10px 14px",
  fontFamily: "'Manrope', sans-serif",
};

function ActionButton({ children, onClick, variant = "primary", disabled = false, icon: Icon }) {
  const style =
    variant === "ghost"
      ? { background: "#f8fafc", border: "1px solid #e2e8f0", color: "#334155" }
      : variant === "success"
        ? { background: "#dcfce7", color: "#166534" }
        : variant === "danger"
          ? { background: "#dc2626", color: "white" }
          : { background: "#111827", color: "white" };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...buttonBase, ...style, opacity: disabled ? 0.55 : 1, display: "inline-flex", alignItems: "center", gap: 8 }}>
      {Icon ? <Icon size={13} /> : null}
      {children}
    </button>
  );
}

function StatCard({ label, value, sub, icon: Icon, color }) {
  return (
    <div style={{ ...cardStyle, padding: 18 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#94a3b8" }}>{label}</div>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={15} color={color} />
        </div>
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{value}</div>
      <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function BucketBars({ values, labelPrefix = "", emphasize = false }) {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {Object.entries(bucketMeta).map(([bucket, meta]) => {
        const value = Number(values?.[bucket] ?? 0);
        const Icon = meta.icon;
        return (
          <div key={bucket} style={{ background: meta.bg, border: `1px solid ${meta.color}25`, borderRadius: 12, padding: "10px 12px", boxShadow: emphasize ? `inset 0 0 0 1px ${meta.color}14` : "none" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon size={13} color={meta.color} />
                <span style={{ fontSize: 12, fontWeight: 700, color: "#334155" }}>{labelPrefix}{meta.label}</span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 800, color: meta.color }}>{value.toLocaleString()}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function getReviewTone(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "approved") return { bg: "#f0fdf4", color: "#166534", label: "Approved" };
  if (normalized === "rejected") return { bg: "#fef2f2", color: "#b91c1c", label: "Rejected" };
  if (normalized === "pending") return { bg: "#fffbeb", color: "#a16207", label: "Awaiting Review" };
  return { bg: "#f8fafc", color: "#475569", label: "Not Requested" };
}

export default function TeamDashboard({
  creditsData,
  onRefreshUser,
  onRefreshCredits,
  preferredTeamId,
  onTeamChange,
  focusRunId,
  onConsumedFocusRunId,
  onOpenScanDetail,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyKey, setBusyKey] = useState("");
const [createName, setCreateName] = useState("");
const [teamNames, setTeamNames] = useState([""]);
  const [showCreatePanel, setShowCreatePanel] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeTeamId, setActiveTeamId] = useState("");
  const [reportFilter, setReportFilter] = useState("all");
  const [reportQuery, setReportQuery] = useState("");
  const [reviewNotes, setReviewNotes] = useState({});
  const reportRefs = useRef({});

  const switchTeam = useCallback((teamId) => {
    const nextTeamId = String(teamId || "");
    setActiveTeamId(nextTeamId);
    if (nextTeamId) localStorage.setItem("bugaudit:active-team-id", nextTeamId);
    onTeamChange?.(nextTeamId);
  }, [onTeamChange]);

  const fetchDashboard = useCallback(async (teamId = "") => {
    setLoading(true);
    try {
      const requestedTeamId = teamId || localStorage.getItem("bugaudit:active-team-id") || "";
      const response = await api.get(requestedTeamId ? `/team/dashboard?team_id=${encodeURIComponent(requestedTeamId)}` : "/team/dashboard");
      setData(response);
      const resolvedTeamId = response?.active_team_id || requestedTeamId || "";
      switchTeam(resolvedTeamId);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load the team dashboard");
    } finally {
      setLoading(false);
    }
  }, [switchTeam]);

  useEffect(() => {
    fetchDashboard(localStorage.getItem("bugaudit:active-team-id") || "");
  }, [fetchDashboard]);

  useEffect(() => {
    if (!preferredTeamId || preferredTeamId === activeTeamId) return;
    fetchDashboard(preferredTeamId);
  }, [activeTeamId, fetchDashboard, preferredTeamId]);

  useEffect(() => {
    if (!focusRunId) return;
    const timer = setTimeout(() => {
      const target = reportRefs.current[focusRunId];
      if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
      onConsumedFocusRunId?.();
    }, 250);
    return () => clearTimeout(timer);
  }, [focusRunId, data, onConsumedFocusRunId]);

  const handleAction = useCallback(
    async (key, action) => {
      setBusyKey(key);
      try {
        await action();
        await onRefreshUser?.();
        await onRefreshCredits?.();
        await fetchDashboard(activeTeamId);
      } catch (err) {
        setError(err.message || "Action failed");
      } finally {
        setBusyKey("");
      }
    },
    [activeTeamId, fetchDashboard, onRefreshCredits, onRefreshUser]
  );

  const teams = data?.teams ?? [];
  const team = data?.team;
  const teamWallets = data?.team_wallets ?? [];
  const pendingJoinRequests = data?.pending_join_requests ?? [];
  const isAdmin = Boolean(team?.is_admin);
  const reports = team?.reports ?? [];
  const members = team?.members ?? [];
  const creditRequests = team?.credit_requests ?? [];
  const myCreditRequests = team?.my_credit_requests ?? [];

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const haystack = `${report.display_name} ${report.owner_name} ${report.owner_email} ${report.summary?.risk_level}`.toLowerCase();
      const matchesQuery = !reportQuery.trim() || haystack.includes(reportQuery.trim().toLowerCase());
      if (!matchesQuery) return false;
      if (reportFilter === "pending") return report.approval_status === "pending";
      if (reportFilter === "critical") return Number(report.summary?.critical_issues ?? 0) > 0;
      if (reportFilter === "assigned") return Boolean(report.assigned_to_current_user) || Number(report.issue_assignment_count ?? 0) > 0;
      return true;
    });
  }, [reportFilter, reportQuery, reports]);

  const issueAssignmentCount = reports.reduce((sum, report) => sum + Number(report.issue_assignment_count ?? 0), 0);
  const criticalReports = reports.filter((report) => Number(report.summary?.critical_issues ?? 0) > 0).length;
  const pendingReports = reports.filter((report) => report.approval_status === "pending").length;
  const activeWallet = teamWallets.find((wallet) => wallet.team_id === activeTeamId);

  const copyJoinCode = async () => {
    if (!team?.join_code) return;
    await navigator.clipboard.writeText(team.join_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const scrollToMember = (memberId) => {
    const target = document.querySelector(`[data-member-card-id="${memberId}"]`);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  if (loading) {
    return <div style={{ ...cardStyle, textAlign: "center", color: "#64748b" }}>Loading team workspace...</div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 40, height: 40, borderRadius: 14, background: "linear-gradient(135deg, #0f172a, #0f766e)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Layers3 size={18} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>Team Workspaces</div>
              <div style={{ fontSize: 13, color: "#64748b" }}>Run multiple teams from one account, keep team credits separate, and review reports without leaving the dashboard.</div>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {data?.plan?.can_create_team && (
            <ActionButton onClick={() => setShowCreatePanel((value) => !value)} icon={Users}>
              + Create Team
            </ActionButton>
          )}
          <ActionButton onClick={() => fetchDashboard(activeTeamId)} variant="ghost" icon={RefreshCw}>Refresh</ActionButton>
        </div>
      </div>

      {error ? (
        <div style={{ ...cardStyle, marginBottom: 16, borderColor: "#fecaca", background: "#fef2f2", color: "#b91c1c", display: "flex", alignItems: "center", gap: 8 }}>
          <AlertTriangle size={15} /> {error}
        </div>
      ) : null}

      {showCreatePanel ? (
        <div style={{ ...cardStyle, marginBottom: 18, borderColor: "#bfdbfe", background: "linear-gradient(135deg, #ffffff, #eff6ff)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 12, alignItems: "end" }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#111827", marginBottom: 6 }}>Create a team workspace</div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10 }}>
                {data?.plan?.team_limit === "Unlimited" ? "Your Team plan supports unlimited team workspaces." : `You can create ${data?.plan?.teams_remaining ?? 0} more team workspace(s).`}
              </div>
              <input value={createName} onChange={(event) => setCreateName(event.target.value)} placeholder="e.g. Platform Security" style={inputStyle} />
            </div>
            <ActionButton
              onClick={async () => {
                const name = createName.trim();
                if (!name) return;
                await handleAction("create-team", () => api.post("/team/create", { name }));
                setCreateName("");
                setShowCreatePanel(false);
              }}
              disabled={!createName.trim() || busyKey === "create-team"}
              icon={Users}
            >
              {busyKey === "create-team" ? "Creating..." : "Create Team"}
            </ActionButton>
          </div>
        </div>
      ) : null}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 18 }}>
        <StatCard label="Joined Teams" value={teams.length} sub={teams.length ? "Switch between any workspace below" : "Create or join your first team"} icon={Users} color="#0f766e" />
        <StatCard label="Teams as Admin" value={teams.filter((t) => t.is_admin).length} sub={data?.plan?.team_limit === "Unlimited" ? "Unlimited teams - Team plan" : `Max: ${data?.plan?.team_limit || 1}`} icon={Crown} color="#7c3aed" />
        <StatCard label="Pending Reviews" value={pendingReports} sub={isAdmin ? "Awaiting your decision" : "Shared reports waiting on admin"} icon={Bell} color="#d97706" />
        <StatCard label="Assigned Issues" value={issueAssignmentCount} sub="Issue-level developer routing" icon={Sparkles} color="#7c3aed" />
        <StatCard label="Critical Reports" value={criticalReports} sub="Reports with high-priority findings" icon={AlertTriangle} color="#dc2626" />
      </div>

      {teams.length > 0 && (
        <div style={{ ...cardStyle, marginBottom: 18, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>Team selector</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Switch teams instantly. Your last selected workspace is remembered across dashboard pages.</div>
            </div>
            <div style={{ minWidth: 280, width: "min(420px, 100%)" }}>
              <DropdownComponent
                title="Active workspace"
                descriptionText="Switch teams quickly and keep the current workspace pinned across dashboard pages."
                options={teams.map((item) => ({
                  id: item.id,
                  label: item.name,
                  description: item.is_admin ? `${(item.member_count ?? 0)} members - admin workspace` : `${(item.member_count ?? 0)} members - member workspace`,
                  badge: item.is_admin ? "ADMIN" : "MEMBER",
                }))}
                value={activeTeamId}
                selectedLabel={teams.find((item) => item.id === activeTeamId)?.name}
                onSelect={(option) => {
                  switchTeam(String(option.id));
                  fetchDashboard(String(option.id));
                }}
showAddNew={Boolean(data?.plan?.can_create_team)}
addNewLabel="+ Create New Team"
addNewPlaceholder="e.g. Platform Security"
onAddNew={async (name) => {
  await handleAction("create-team", () =>
    api.post("/team/create", { name })
  );
}}
                currentSelectionLabel="Active team"
                searchPlaceholder="Search team workspaces..."
                emptyTitle="No team matches"
                emptyBody="Search by workspace name or clear the search to browse every team."
                className="shadow-none"
              />
            </div>
            <div style={{ display: "none" }}>
              <select value={activeTeamId} onChange={(event) => { setActiveTeamId(event.target.value); fetchDashboard(event.target.value); }} style={{ ...inputStyle, paddingRight: 38 }}>
                {teams.map((item) => (
                  <option key={item.id} value={item.id}>{item.name} {item.is_admin ? "- Admin" : "- Member"}</option>
                ))}
              </select>
              <ChevronDown size={14} color="#94a3b8" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            {teams.map((item) => (
              <button
                key={item.id}
                onClick={() => { switchTeam(item.id); fetchDashboard(item.id); }}
                style={{
                  textAlign: "left",
                  borderRadius: 16,
                  border: item.id === activeTeamId ? "1px solid #111827" : "1px solid #e5e7eb",
                  background: item.id === activeTeamId ? "#111827" : "white",
                  color: item.id === activeTeamId ? "white" : "#111827",
                  padding: "14px 16px",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
                  <div style={{ fontSize: 14, fontWeight: 800 }}>{item.name}</div>
                  <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: item.id === activeTeamId ? "#cbd5e1" : item.is_admin ? "#0f766e" : "#7c3aed" }}>
                    {item.is_admin ? "Admin" : "Member"}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: item.id === activeTeamId ? "#cbd5e1" : "#64748b" }}>{item.member_count} members - {item.pending_count} pending</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {!team ? (
        <>
          {pendingJoinRequests.length ? (
            <div style={{ ...cardStyle, marginBottom: 18, background: "#fffbeb", borderColor: "#fde68a" }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#92400e", marginBottom: 8 }}>Pending team access</div>
              <div style={{ display: "grid", gap: 8 }}>
                {pendingJoinRequests.map((request) => (
                  <div key={request.team_id} style={{ borderRadius: 14, background: "white", border: "1px solid #fcd34d", padding: "12px 14px" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>{request.team_name}</div>
                    <div style={{ fontSize: 12, color: "#a16207", marginTop: 4 }}>Requested on {request.requested_at ? new Date(request.requested_at).toLocaleString() : "recently"}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
           <div style={cardStyle}>
  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
    <Crown size={16} color="#7c3aed" />
    <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>Create new teams</div>
  </div>
  <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, marginBottom: 12 }}>
    {data?.plan?.team_limit === "Unlimited" 
      ? `You have ${data?.plan?.team_limit} team creation slots. Add multiple names below - each gets its own invite code and member allocations.`
      : `You can create up to ${data?.plan?.team_limit || 1} team(s). Currently created: ${teams.filter((t) => t.is_admin).length}/${data?.plan?.team_limit || 1}.`}
  </div>
  {data?.plan?.team_limit === "Unlimited" && (
    <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "10px 12px", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#86efac", display: "flex", alignItems: "center", justifyContent: "center", color: "#166534", fontWeight: 800, fontSize: 12 }}>OK</div>
      <span style={{ fontSize: 11, fontWeight: 700, color: "#166534" }}>Unlimited team creation - {data?.plan?.active_plan_name} plan</span>
    </div>
  )}

  {teamNames.map((name, index) => (
    <div key={index} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 8, marginBottom: 8 }}>
      <input
        value={name}
        onChange={(e) => setTeamNames((prev) => prev.map((n, i) => i === index ? e.target.value : n))}
        placeholder={`Team name ${index + 1}`}
        style={inputStyle}
      />
      {teamNames.length > 1 && (
        <button
          onClick={() => setTeamNames((prev) => prev.filter((_, i) => i !== index))}
          style={{ ...buttonBase, background: "#fef2f2", color: "#dc2626", padding: "10px 12px" }}
        >
          ✕
        </button>
      )}
    </div>
  ))}

  <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
    <button
      onClick={() => setTeamNames((prev) => [...prev, ""])}
      style={{ ...buttonBase, background: "#f8fafc", border: "1px solid #e2e8f0", color: "#334155" }}
    >
      + Add Another
    </button>
    <ActionButton
      onClick={async () => {
        const validNames = teamNames.map((n) => n.trim()).filter(Boolean);
        if (!validNames.length) return;
        await handleAction("create-team", async () => {
          const results = [];
          for (const name of validNames) {
            const result = await api.post("/team/create", { name });
            results.push(result);
          }
          setTeamNames([""]);
          return results[results.length - 1];
        });
      }}
      disabled={!data?.plan?.can_create_team || !teamNames.some((n) => n.trim()) || busyKey === "create-team"}
      icon={Users}
    >
      {!data?.plan?.can_create_team
        ? "Upgrade to Team"
        : busyKey === "create-team"
          ? `Creating ${teamNames.filter((n) => n.trim()).length} team(s)...`
          : `Create ${teamNames.filter((n) => n.trim()).length > 1 ? teamNames.filter((n) => n.trim()).length + " Teams" : "Team"}`}
    </ActionButton>
  </div>
</div>

            <div style={cardStyle}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <ArrowRight size={16} color="#0891b2" />
                <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>Join with invite code</div>
              </div>
              <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, marginBottom: 14 }}>
                Users can join as many teams as they need. Each request is tracked separately and notifications go to the relevant admin.
              </div>
              <input value={joinCode} onChange={(event) => setJoinCode(event.target.value.toUpperCase())} placeholder="AB12CD34" style={{ ...inputStyle, marginBottom: 12, letterSpacing: "0.12em", textTransform: "uppercase" }} />
              <ActionButton
                onClick={() => handleAction("join-team", () => api.post("/team/join", { code: joinCode }))}
                disabled={!joinCode.trim() || busyKey === "join-team"}
                icon={ArrowRight}
              >
                {busyKey === "join-team" ? "Sending..." : "Request Access"}
              </ActionButton>
            </div>
          </div>
        </>
      ) : (
        <>
          <div style={{ ...cardStyle, marginBottom: 18, background: "#f0fdf4", borderColor: "#bbf7d0", border: "1.5px solid #bbf7d0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Layers3 size={18} color="#16a34a" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#166534" }}>Team Allocation Summary</div>
                <div style={{ fontSize: 12, color: "#15803d", marginTop: 2 }}>Your plan and current team usage</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
              <div style={{ background: "white", borderRadius: 12, border: "1px solid #bbf7d0", padding: "12px 14px" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#7c3aed", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Created Teams</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#166534", fontFamily: "'Sora', sans-serif" }}>{teams.filter((t) => t.is_admin).length}</div>
                <div style={{ fontSize: 11, color: "#15803d", marginTop: 4, fontWeight: 600 }}>As workspace admin</div>
              </div>
              <div style={{ background: "white", borderRadius: 12, border: "1px solid #bbf7d0", padding: "12px 14px" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#0891b2", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Team Limit</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#166534", fontFamily: "'Sora', sans-serif" }}>{data?.plan?.team_limit || "Unlimited"}</div>
                <div style={{ fontSize: 11, color: "#15803d", marginTop: 4, fontWeight: 600 }}>{data?.plan?.team_limit === "Unlimited" ? "Unlimited creation" : `${data?.plan?.teams_remaining || 0} remaining`}</div>
              </div>
              <div style={{ background: "white", borderRadius: 12, border: "1px solid #bbf7d0", padding: "12px 14px" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#16a34a", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Plan</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#166534", fontFamily: "'Sora', sans-serif" }}>{data?.plan?.active_plan_name || "Free"}</div>
                <div style={{ fontSize: 11, color: "#15803d", marginTop: 4, fontWeight: 600 }}>Active billing plan</div>
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 380px) minmax(0, 1fr)", gap: 18, marginBottom: 18 }}>
            <div style={cardStyle}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>Wallet split</div>
                {isAdmin ? <ActionButton onClick={copyJoinCode} variant="ghost" icon={Copy}>{copied ? "Copied" : "Copy code"}</ActionButton> : null}
              </div>
              <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, marginBottom: 12 }}>
                {isAdmin ? `Invite teammates with ${team.join_code}. Team credits stay separate from every member's personal wallet.` : "This card shows the credits available to you inside the selected team, separate from your personal billing wallet."}
              </div>
              <BucketBars values={activeWallet?.remaining || team.current_wallet?.remaining || team.unallocated_pool} emphasize />
              {isAdmin ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginTop: 14, paddingTop: 14, borderTop: "1px solid #e5e7eb" }}>
                  <div style={{ borderRadius: 12, background: "#f8fafc", padding: "12px 14px" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Admin Pool</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", marginTop: 8, fontFamily: "'Sora', sans-serif" }}>
                      {Object.values(team.pool || {}).reduce((sum, value) => sum + Number(value ?? 0), 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Credits owned by the admin wallet</div>
                  </div>
                  <div style={{ borderRadius: 12, background: "#f8fafc", padding: "12px 14px" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Unallocated</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", marginTop: 8, fontFamily: "'Sora', sans-serif" }}>
                      {Object.values(team.unallocated_pool || {}).reduce((sum, value) => sum + Number(value ?? 0), 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Still available to assign</div>
                  </div>
                </div>
              ) : null}
            </div>

            <div style={cardStyle}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>{team.name}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{isAdmin ? "You manage this workspace" : `Managed by ${team.admin_name}`}</div>
                </div>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#7c3aed", background: "#f5f3ff", borderRadius: 999, padding: "6px 10px" }}>{isAdmin ? "Admin View" : "Member View"}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                <div style={{ borderRadius: 14, background: "#f8fafc", padding: "14px 16px" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Live reports</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#111827", fontFamily: "'Sora', sans-serif" }}>{reports.length}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>All reports tied to this workspace</div>
                </div>
                <div style={{ borderRadius: 14, background: "#fffbeb", padding: "14px 16px" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Open approvals</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#a16207", fontFamily: "'Sora', sans-serif" }}>{pendingReports}</div>
                  <div style={{ fontSize: 12, color: "#92400e", marginTop: 4 }}>Requests waiting for a decision</div>
                </div>
                <div style={{ borderRadius: 14, background: "#eff6ff", padding: "14px 16px" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Issue routing</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#2563eb", fontFamily: "'Sora', sans-serif" }}>{issueAssignmentCount}</div>
                  <div style={{ fontSize: 12, color: "#1d4ed8", marginTop: 4 }}>Assignments tracked at issue level</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ ...cardStyle, marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>Team Credit Allocation</div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                  {isAdmin
                    ? "Split your total credits across as many teams as you need, then route that team budget down to members."
                    : "This workspace shows the team-only allocations available to each member."}
                </div>
              </div>
            </div>
            <div style={{ border: "1px solid #e5e7eb", borderRadius: 16, padding: 16, background: "#fcfcff", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>Workspace budget</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                    {isAdmin
                      ? "This is the top-level credit split for the selected team. Example: if you own 3 credits, you can keep 2 here and 1 in another team."
                      : "This shows the total team budget your admin reserved for this workspace."}
                  </div>
                </div>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#2563eb", background: "#eff6ff", borderRadius: 999, padding: "6px 10px" }}>
                  {Object.values(team?.team_credit_allocation || {}).reduce((sum, value) => sum + Number(value ?? 0), 0).toLocaleString()} assigned to this team
                </div>
              </div>
              <div data-team-allocation="workspace">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10 }}>
                  {Object.entries(bucketMeta).map(([bucket, meta]) => (
                    <div key={`team-budget-${bucket}`} style={{ background: meta.bg, border: `1px solid ${meta.color}20`, borderRadius: 12, padding: "10px 12px" }}>
                      <div style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "#64748b", marginBottom: 6 }}>{meta.label}</div>
                      <div style={{ fontSize: 11, color: "#475569", marginBottom: 8 }}>
                        Wallet {Number(team?.pool?.[bucket] ?? 0).toLocaleString()}
                      </div>
                      <input
                        type="number"
                        min="0"
                        defaultValue={team?.team_credit_allocation?.[bucket] ?? team?.pool?.[bucket] ?? 0}
                        disabled={!isAdmin}
                        data-team-field={bucket}
                        style={inputStyle}
                        aria-label={`${meta.label} team budget`}
                      />
                    </div>
                  ))}
                </div>
                {isAdmin ? (
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 12, alignItems: "center", flexWrap: "wrap" }}>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      Member allocations inside this team cannot exceed the numbers you save here.
                    </div>
                    <ActionButton
                      onClick={(event) => {
                        const container = event.currentTarget.closest("[data-team-allocation]");
                        const payload = {};
                        Object.keys(bucketMeta).forEach((bucket) => {
                          const input = container?.querySelector(`[data-team-field="${bucket}"]`);
                          payload[bucket] = Number(input?.value ?? 0);
                        });
                        handleAction("team-budget", () => api.put(`/team/allocation?team_id=${encodeURIComponent(activeTeamId)}`, payload));
                      }}
                      disabled={busyKey === "team-budget"}
                      icon={Zap}
                    >
                      {busyKey === "team-budget" ? "Saving split..." : "Save Team Budget"}
                    </ActionButton>
                  </div>
                ) : null}
              </div>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {members.map((member) => (
                <div key={member.id} data-member-card-id={member.id} style={{ border: "1px solid #e5e7eb", borderRadius: 16, padding: 16, background: member.team_role === "admin" ? "#fcfcff" : "white" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>{member.name || member.email || "Unnamed member"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        {member.email || member.role}
                        {member.team_role !== "admin" ? ` - ${Number(member.assignment_load ?? 0).toLocaleString()} active assignments` : ""}
                      </div>
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: member.team_role === "admin" ? "#7c3aed" : "#0891b2", background: member.team_role === "admin" ? "#f5f3ff" : "#ecfeff", borderRadius: 999, padding: "5px 10px" }}>
                      {member.team_role === "admin" ? "Admin" : "Member"}
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 10 }}>
                    {Object.entries(bucketMeta).map(([bucket, meta]) => (
                      <div key={bucket} style={{ background: meta.bg, borderRadius: 12, padding: "10px 12px", border: `1px solid ${meta.color}20` }}>
                        <div style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "#64748b", marginBottom: 4 }}>{meta.label}</div>
                        <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>
                          {member.remaining?.[bucket]?.toLocaleString() ?? 0}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>
                          {member.usage?.[bucket]?.toLocaleString() ?? 0} used / {member.allocation?.[bucket]?.toLocaleString() ?? 0} allocated
                        </div>
                      </div>
                    ))}
                  </div>
                  {isAdmin && member.team_role !== "admin" ? (
                    <div data-member-id={member.id}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8, alignItems: "end" }}>
                        {Object.keys(bucketMeta).map((bucket) => (
                          <input
                            key={`${member.id}-${bucket}-${member.allocation?.[bucket] ?? 0}`}
                            type="number"
                            min="0"
                            defaultValue={member.allocation?.[bucket] ?? 0}
                            style={inputStyle}
                            aria-label={`${bucketMeta[bucket]?.label || bucket} allocation`}
                            data-member-field={bucket}
                          />
                        ))}
                      </div>
                      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
                        <ActionButton
                          onClick={(event) => {
                            const container = event.currentTarget.closest("[data-member-id]");
                            const payload = {};
                            Object.keys(bucketMeta).forEach((bucket) => {
                              const input = container?.querySelector(`[data-member-field="${bucket}"]`);
                              payload[bucket] = Number(input?.value ?? 0);
                            });
                            handleAction(`alloc-${member.id}`, () => api.put(`/team/members/${member.id}/allocation?team_id=${encodeURIComponent(activeTeamId)}`, payload));
                          }}
                          disabled={busyKey === `alloc-${member.id}`}
                          icon={Zap}
                        >
                          {busyKey === `alloc-${member.id}` ? "Saving..." : "Save Allocation"}
                        </ActionButton>
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          {isAdmin && creditRequests.length ? (
            <div style={{ ...cardStyle, marginBottom: 18 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#111827", marginBottom: 6 }}>Pending credit requests</div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 14 }}>Allocate more credits to the teammate below, then save their allocation. Requests auto-clear once the new total is met.</div>
              <div style={{ display: "grid", gap: 12 }}>
                {creditRequests.map((request) => (
                  <div key={request.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 14, border: "1px solid #e5e7eb", borderRadius: 16 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>{request.name || request.email || request.user_id}</div>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                        Requested +{Number(request.amount ?? 0).toLocaleString()} {bucketMeta[request.bucket]?.label || request.bucket} credits
                      </div>
                      {request.reason ? <div style={{ fontSize: 12, color: "#475569", marginTop: 6 }}>{request.reason}</div> : null}
                    </div>
                    <ActionButton onClick={() => scrollToMember(request.user_id)} icon={ArrowRight}>
                      Review Allocation
                    </ActionButton>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {!isAdmin && myCreditRequests.length ? (
            <div style={{ ...cardStyle, marginBottom: 18, background: "#fffbeb", border: "1px solid #fde68a" }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#111827", marginBottom: 6 }}>Your pending credit requests</div>
              <div style={{ fontSize: 12, color: "#92400e", marginBottom: 14 }}>These requests are waiting for the team admin to raise your allocation.</div>
              <div style={{ display: "grid", gap: 10 }}>
                {myCreditRequests.map((request) => (
                  <div key={request.id} style={{ padding: 12, borderRadius: 14, background: "rgba(255,255,255,0.72)", border: "1px solid #fcd34d" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>
                      +{Number(request.amount ?? 0).toLocaleString()} {bucketMeta[request.bucket]?.label || request.bucket} credits requested
                    </div>
                    <div style={{ fontSize: 12, color: "#92400e", marginTop: 4 }}>
                      Current allocation: {Number(request.allocation_snapshot ?? 0).toLocaleString()} | Requested total: {Number(request.requested_total ?? 0).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {isAdmin && team.pending_requests.length ? (
            <div style={{ ...cardStyle, marginBottom: 18 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#111827", marginBottom: 14 }}>Pending join requests</div>
              <div style={{ display: "grid", gap: 12 }}>
                {team.pending_requests.map((request) => (
                  <div key={request.user_id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 14, border: "1px solid #e5e7eb", borderRadius: 16 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>{request.name || request.email || request.user_id}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{request.email}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <ActionButton onClick={() => handleAction(`approve-${request.user_id}`, () => api.post(`/team/requests/${request.user_id}/approve?team_id=${encodeURIComponent(activeTeamId)}`, {}))} disabled={busyKey === `approve-${request.user_id}`} icon={CheckCircle2}>
                        Approve
                      </ActionButton>
                      <ActionButton onClick={() => handleAction(`reject-${request.user_id}`, () => api.post(`/team/requests/${request.user_id}/reject?team_id=${encodeURIComponent(activeTeamId)}`, {}))} disabled={busyKey === `reject-${request.user_id}`} variant="danger" icon={AlertTriangle}>
                        Reject
                      </ActionButton>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div style={cardStyle}>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>Reports in this workspace</div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                  {isAdmin ? "Admins review the exact same report view users see, and assignments happen inside issue detail instead of at whole-report level." : "Share reports for approval and follow assignment status from the same feed."}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[
                  { id: "all", label: "All" },
                  { id: "pending", label: "Pending" },
                  { id: "critical", label: "Critical" },
                  { id: "assigned", label: "Assigned" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setReportFilter(tab.id)}
                    style={{
                      borderRadius: 999,
                      border: reportFilter === tab.id ? "1px solid #111827" : "1px solid #e5e7eb",
                      background: reportFilter === tab.id ? "#111827" : "white",
                      color: reportFilter === tab.id ? "white" : "#475569",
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
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 10, marginBottom: 16 }}>
              <div style={{ position: "relative" }}>
                <Search size={14} color="#94a3b8" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                <input value={reportQuery} onChange={(event) => setReportQuery(event.target.value)} placeholder="Search by report name, owner, or risk level" style={{ ...inputStyle, paddingLeft: 36 }} />
              </div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, borderRadius: 12, border: "1px solid #e5e7eb", padding: "0 12px", color: "#64748b", fontSize: 12, fontWeight: 700 }}>
                <Filter size={13} /> {filteredReports.length} visible
              </div>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              {filteredReports.length === 0 ? (
                <div style={{ borderRadius: 16, border: "1px dashed #cbd5e1", background: "#f8fafc", padding: "18px 20px", color: "#64748b", fontSize: 13 }}>
                  No reports match this view yet. Try clearing the filters, open a team scan, or assign an issue so it appears here with the next step highlighted.
                </div>
              ) : (
                filteredReports.map((report) => {
                  const highlight = focusRunId && report.run_id === focusRunId;
                  const reviewTone = getReviewTone(report.approval_status);
                  return (
                    <div
                      key={report.run_id}
                      ref={(node) => {
                        reportRefs.current[report.run_id] = node;
                      }}
                      style={{
                        border: highlight ? "2px solid #2563eb" : "1px solid #e5e7eb",
                        boxShadow: highlight ? "0 0 0 4px rgba(37,99,235,0.12)" : "none",
                        borderRadius: 18,
                        padding: 18,
                        background: highlight ? "#eff6ff" : "white",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
                        <div>
                          <div style={{ fontSize: 16, fontWeight: 800, color: "#111827" }}>{report.display_name}</div>
                          <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                            {report.owner_name || report.owner_email || "Unknown owner"} - {report.engine === "security" ? "Security Audit" : "Code Scan"} - {report.status} - {report.credit_source === "team" ? "Team credits" : "Personal credits"}
                          </div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                            {report.assigned_to_current_user ? (
                              <span style={{ fontSize: 11, fontWeight: 800, color: "#166534", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 999, padding: "5px 10px" }}>
                                Assigned to you
                              </span>
                            ) : null}
                            <span style={{ fontSize: 11, fontWeight: 800, color: "#475569", background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 999, padding: "5px 10px" }}>
                              Next step: {report.primary_action || "Open report"}
                            </span>
                            {isAdmin && report.recommended_developer_name ? (
                              <span style={{ fontSize: 11, fontWeight: 800, color: "#1d4ed8", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 999, padding: "5px 10px" }}>
                                Suggested assignee: {report.recommended_developer_name}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <ActionButton
                            onClick={() => onOpenScanDetail?.(report.run_id)}
                            variant="ghost"
                            icon={ExternalLink}
                            disabled={!report.has_report}
                          >
                            {report.has_report ? "Open Report" : "No HTML Report"}
                          </ActionButton>
                          {!isAdmin ? (
                            <ActionButton
                              onClick={() => handleAction(`share-${report.run_id}`, () => api.post(`/team/reports/${report.run_id}/share`, { team_id: activeTeamId }))}
                              disabled={report.approval_status === "pending" || busyKey === `share-${report.run_id}`}
                              icon={ArrowRight}
                            >
                              {report.approval_status === "pending" ? "Awaiting Review" : "Share for Approval"}
                            </ActionButton>
                          ) : null}
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginBottom: 12 }}>
                        <div style={{ background: reviewTone.bg, borderRadius: 14, padding: 14 }}>
                          <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Review State</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: reviewTone.color }}>{reviewTone.label}</div>
                          {report.approval_note ? <div style={{ fontSize: 12, color: "#475569", marginTop: 6, lineHeight: 1.5 }}>{report.approval_note}</div> : null}
                        </div>
                        <div style={{ background: "#f8fafc", borderRadius: 14, padding: 14 }}>
                          <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Findings</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>{report.summary?.critical_issues ?? 0} critical / {report.summary?.issues_total ?? 0} total</div>
                          <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Risk: {report.summary?.risk_level ?? "LOW"}</div>
                        </div>
                        <div style={{ background: "#eff6ff", borderRadius: 14, padding: 14 }}>
                          <div style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Issue Assignments</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: "#2563eb" }}>{report.issue_assignment_count ?? 0}</div>
                          <div style={{ fontSize: 12, color: "#1d4ed8", marginTop: 4 }}>Assign developers from inside the report issue panel</div>
                        </div>
                      </div>

                      {report.issue_assignments?.length ? (
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                          {report.issue_assignments.map((assignment) => (
                            <div key={assignment.issue_key} style={{ borderRadius: 999, background: "#f8fafc", border: "1px solid #e5e7eb", padding: "8px 12px", fontSize: 12 }}>
                              <span style={{ fontWeight: 800, color: "#111827" }}>{assignment.developer_name}</span>
                              <span style={{ color: "#64748b" }}> - {assignment.issue_title || "Assigned issue"}</span>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {isAdmin ? (
                        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 10, alignItems: "end" }}>
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Review note</div>
                            <textarea
                              value={reviewNotes[report.run_id] ?? report.approval_note ?? ""}
                              onChange={(event) => setReviewNotes((prev) => ({ ...prev, [report.run_id]: event.target.value }))}
                              placeholder="Leave meaningful guidance for the owner and the assigned developer"
                              rows={3}
                              style={{ ...inputStyle, minHeight: 94, resize: "vertical" }}
                            />
                          </div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                            <ActionButton onClick={() => onOpenScanDetail?.(report.run_id)} variant="ghost" icon={Sparkles}>
                              Open Issue Assignment
                            </ActionButton>
                            <ActionButton
                              onClick={() => handleAction(`approve-report-${report.run_id}`, () => api.post(`/team/reports/${report.run_id}/review`, { team_id: activeTeamId, decision: "approved", note: reviewNotes[report.run_id] ?? report.approval_note ?? "" }))}
                              disabled={busyKey === `approve-report-${report.run_id}`}
                              variant="success"
                              icon={CheckCircle2}
                            >
                              Approve
                            </ActionButton>
                            <ActionButton
                              onClick={() => handleAction(`reject-report-${report.run_id}`, () => api.post(`/team/reports/${report.run_id}/review`, { team_id: activeTeamId, decision: "rejected", note: reviewNotes[report.run_id] ?? report.approval_note ?? "" }))}
                              disabled={busyKey === `reject-report-${report.run_id}`}
                              variant="danger"
                              icon={AlertTriangle}
                            >
                              Reject
                            </ActionButton>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}

