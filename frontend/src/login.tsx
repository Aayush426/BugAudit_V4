import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Github, Gitlab, LockKeyhole, ShieldCheck, Sparkles, Zap, Radar, Package, ScanLine } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function BugAuditLogo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none">
      <circle cx="100" cy="100" r="38" stroke="#0D2040" strokeWidth="8" fill="white" />
      <path d="M82 28Q100 20 118 28M148 52Q162 68 158 88M158 112Q162 132 148 148M118 172Q100 180 82 172M52 148Q38 132 42 112M42 88Q38 68 52 52" stroke="#0D2040" strokeWidth="11" strokeLinecap="round" />
      <path d="M100 40L141 62V138L100 160L59 138V62L100 40Z" stroke="#0D2040" strokeWidth="2.5" />
      {[["100","40"],["141","62"],["141","138"],["100","160"],["59","138"],["59","62"]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="14" fill="#0D2040" />
      ))}
      <circle cx="100" cy="100" r="22" fill="url(#loginGlow)" />
      <defs>
        <linearGradient id="loginGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5DDFFF" />
          <stop offset="100%" stopColor="#1E8FFF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function OAuthButton({ children, onClick, primary = false }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      style={{
        width: "100%",
        minHeight: 46,
        borderRadius: 12,
        border: primary ? "1px solid #111827" : "1px solid #e2e8f0",
        background: primary ? "#111827" : "#ffffff",
        color: primary ? "#ffffff" : "#111827",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        fontSize: 14,
        fontWeight: 800,
        fontFamily: "'Manrope', sans-serif",
        boxShadow: primary ? "0 12px 26px rgba(17,24,39,0.18)" : "0 1px 4px rgba(15,23,42,0.05)",
      }}
    >
      {children}
    </motion.button>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const goOAuth = (provider: "google" | "github" | "gitlab") => {
    window.location.href = `${API_URL}/auth/login/${provider}`;
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f6fa", fontFamily: "'Manrope', sans-serif", color: "#111827" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');`}</style>
      <header style={{ minHeight: 72, background: "white", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 clamp(18px, 5vw, 72px)" }}>
        <button onClick={() => navigate("/")} style={{ display: "flex", alignItems: "center", gap: 12, border: "none", background: "transparent", cursor: "pointer" }}>
          <span style={{ width: 42, height: 42, borderRadius: 12, background: "white", border: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(15,23,42,0.06)" }}>
            <BugAuditLogo size={32} />
          </span>
          <span style={{ textAlign: "left" }}>
            <span style={{ display: "block", fontSize: 16, fontWeight: 800, fontFamily: "'Sora', sans-serif" }}>BugAudit</span>
            <span style={{ display: "block", fontSize: 10, color: "#94a3b8", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase" }}>Engine v3.0</span>
          </span>
        </button>
        <button onClick={() => navigate("/")} style={{ border: "1px solid #e2e8f0", background: "#fff", borderRadius: 10, padding: "9px 13px", display: "flex", gap: 8, alignItems: "center", cursor: "pointer", color: "#475569", fontWeight: 700 }}>
          <ArrowLeft size={14} /> Home
        </button>
      </header>

      <main style={{ minHeight: "calc(100vh - 72px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: 0 }}>
        <section style={{ padding: "clamp(36px, 6vw, 86px)", display: "flex", alignItems: "center" }}>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 720 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, border: "1px solid #bfdbfe", background: "#eff6ff", color: "#2563eb", borderRadius: 999, padding: "7px 12px", fontSize: 12, fontWeight: 800, marginBottom: 24 }}>
              <LockKeyhole size={14} /> OAuth-only access
            </div>
            <h1 style={{ fontSize: "clamp(2.4rem, 5vw, 4.8rem)", lineHeight: 1.02, letterSpacing: 0, margin: "0 0 22px", fontFamily: "'Sora', sans-serif", fontWeight: 800, color: "#0f172a" }}>
              Secure sign-in for audit teams.
            </h1>
            <p style={{ maxWidth: 610, fontSize: 18, lineHeight: 1.75, color: "#334155", marginBottom: 30, fontWeight: 600 }}>
              For security purposes, BugAudit only supports login through OAuth. Password fields are disabled across the product to reduce credential risk and manual account handling.
            </p>
            <div style={{ background: "linear-gradient(135deg, #111827, #1e293b)", borderRadius: 24, padding: "20px 22px", color: "white", boxShadow: "0 18px 40px rgba(15,23,42,0.12)", marginBottom: 22 }}>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#93c5fd", marginBottom: 10 }}>Plan Access Snapshot</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
                {[
                  { title: "Individual", detail: "Code Scans + Performance", Icon: Zap, tone: "#fde68a", text: "#fef3c7" },
                  { title: "Pro", detail: "Adds Security + Helios AI", Icon: ScanLine, tone: "#93c5fd", text: "#dbeafe" },
                  { title: "Team", detail: "Unlocks CodePulse + SupplyLens", Icon: Radar, tone: "#86efac", text: "#dcfce7" },
                ].map(({ title, detail, Icon, tone, text }) => (
                  <div key={title} style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", padding: 16 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                      <Icon size={17} color={tone} />
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 800, fontFamily: "'Sora', sans-serif", marginBottom: 5, color: "#ffffff" }}>{title}</div>
                    <div style={{ fontSize: 12, lineHeight: 1.65, color: "#e5e7eb", fontWeight: 700 }}>{detail}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12 }}>
              {[
                ["Verified identity", "OAuth provider checks the account before BugAudit creates the session.", ShieldCheck],
                ["No stored passwords", "Password fields stay disabled, which reduces credential storage and reset overhead.", LockKeyhole],
                ["Team-ready sessions", "The same login works across personal workspaces, Pro lanes, and shared team dashboards.", Sparkles],
                ["Upgrade path is visible", "You can review Individual, Pro, Team, and Enterprise access before entering the dashboard.", Package],
              ].map(([label, body, Icon]) => (
                <div key={String(label)} style={{ background: "white", border: "1px solid #dbe4f0", borderRadius: 18, padding: 16, display: "flex", alignItems: "flex-start", gap: 12, boxShadow: "0 8px 20px rgba(15,23,42,0.04)" }}>
                  <span style={{ width: 40, height: 40, borderRadius: 12, background: "#ecfeff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={17} color="#0891b2" />
                  </span>
                  <span>
                    <span style={{ display: "block", fontSize: 13, color: "#0f172a", fontWeight: 800, marginBottom: 4 }}>{String(label)}</span>
                    <span style={{ display: "block", fontSize: 12.5, color: "#334155", lineHeight: 1.65, fontWeight: 600 }}>{String(body)}</span>
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        <section style={{ padding: "clamp(24px, 5vw, 70px)", display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff", borderLeft: "1px solid #e5e7eb" }}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} style={{ width: "100%", maxWidth: 430 }}>
            <div style={{ border: "1px solid #e5e7eb", borderRadius: 20, padding: 24, boxShadow: "0 18px 45px rgba(15,23,42,0.08)", background: "#fff" }}>
              <div style={{ width: 46, height: 46, borderRadius: 14, background: "#111827", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                <ShieldCheck size={21} color="#fff" />
              </div>
              <h2 style={{ margin: "0 0 8px", fontSize: 26, fontWeight: 800, fontFamily: "'Sora', sans-serif", letterSpacing: 0, color: "#111827" }}>Sign in</h2>
              <p style={{ margin: "0 0 20px", color: "#334155", fontSize: 14, lineHeight: 1.6, fontWeight: 600 }}>Choose your identity provider to continue to the dashboard.</p>
              <div style={{ display: "grid", gap: 8, marginBottom: 18 }}>
                {[
                  "Individual unlocks Code Scans and Performance.",
                  "Pro adds Security and Helios AI.",
                  "Team unlocks CodePulse, SupplyLens, and shared workspaces.",
                ].map((item) => (
                  <div key={item} style={{ borderRadius: 12, background: "#f8fafc", border: "1px solid #e2e8f0", padding: "10px 12px", fontSize: 12.5, color: "#334155", fontWeight: 700, lineHeight: 1.5 }}>
                    {item}
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                <OAuthButton primary onClick={() => goOAuth("google")}><GoogleIcon /> Continue with Google</OAuthButton>
                <OAuthButton onClick={() => goOAuth("github")}><Github size={18} /> Continue with GitHub</OAuthButton>
                <OAuthButton onClick={() => goOAuth("gitlab")}><Gitlab size={18} color="#FC6D26" /> Continue with GitLab</OAuthButton>
              </div>
              <div style={{ marginTop: 18, border: "1px solid #bbf7d0", background: "#f0fdf4", borderRadius: 14, padding: 13, display: "flex", gap: 10, color: "#166534", fontSize: 12, lineHeight: 1.55, fontWeight: 700 }}>
                <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                Registration is handled automatically after your OAuth provider verifies your account.
              </div>
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  );
}
