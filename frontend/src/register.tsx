import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase, Code2, Building, Mail, Lock, User, Github,
  Hash, Eye, EyeOff, ArrowRight, ChevronRight, Shield,
  Terminal, CheckCircle2, Rocket, Zap, Globe, ArrowUpRight,
  Sparkles, ShieldCheck, Cpu
} from 'lucide-react';

// ─── Theme ────────────────────────────────────────────────────────────────────
const T = {
  bg: '#f3f4f6',
  surface: '#ffffff',
  card: '#ffffff',
  border: '#e5e7eb',
  primary: '#2563eb',
  secondary: '#16a34a',
  tertiary: '#7c3aed',
  text: '#111827',
  muted: '#6b7280',
  mutedLight: '#9ca3af',
  navBg: 'rgba(255,255,255,0.97)',
  accent1: '#d97706',
  accent2: '#0891b2',
  accent3: '#dc2626',
};

// ─── BugAudit Logo SVG ────────────────────────────────────────────────────────
function BugAuditLogo({ size = 36 }: { size?: number }) {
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
      <circle cx="100" cy="22" r="12" fill="url(#blueGlowAuth)"/>
      <circle cx="159" cy="57" r="17" fill="#0D2040"/>
      <circle cx="159" cy="57" r="12" fill="url(#blueGlowAuth)"/>
      <circle cx="159" cy="143" r="17" fill="#0D2040"/>
      <circle cx="159" cy="143" r="12" fill="url(#blueGlowAuth)"/>
      <circle cx="100" cy="178" r="17" fill="#0D2040"/>
      <circle cx="100" cy="178" r="12" fill="url(#blueGlowAuth)"/>
      <circle cx="41" cy="143" r="17" fill="#0D2040"/>
      <circle cx="41" cy="143" r="12" fill="url(#blueGlowAuth)"/>
      <circle cx="41" cy="57" r="17" fill="#0D2040"/>
      <circle cx="41" cy="57" r="12" fill="url(#blueGlowAuth)"/>
      <defs>
        <linearGradient id="blueGlowAuth" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5DDFFF"/>
          <stop offset="100%" stopColor="#1E8FFF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── Google Icon SVG ──────────────────────────────────────────────────────────
function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

// ─── GitHub Icon SVG ──────────────────────────────────────────────────────────
function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

// ─── GitLab Icon SVG ──────────────────────────────────────────────────────────
function GitLabIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 01-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 014.82 2a.43.43 0 01.58 0 .42.42 0 01.11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0118.6 2a.43.43 0 01.58 0 .42.42 0 01.11.18l2.44 7.51 1.22 3.78a.84.84 0 01-.3.92z" fill="#FC6D26"/>
    </svg>
  );
}

// ─── OAuth Button ─────────────────────────────────────────────────────────────
function OAuthButton({
  icon,
  label,
  onClick,
  borderColor,
  hoverBg,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  borderColor?: string;
  hoverBg?: string;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '11px 12px',
        borderRadius: 8,
        border: `1.5px solid ${hovered ? (borderColor || T.border) : T.border}`,
        background: hovered ? (hoverBg || '#f9fafb') : '#ffffff',
        cursor: 'pointer',
        fontSize: '0.85rem',
        fontWeight: 600,
        color: T.text,
        fontFamily: "'Manrope', sans-serif",
        transition: 'all 0.18s ease',
        whiteSpace: 'nowrap',
      }}
    >
      {icon}
      {label}
    </button>
  );
}

// ─── Role Config ──────────────────────────────────────────────────────────────
type Role = 'employee' | 'developer' | 'institute';

const ROLES: {
  id: Role;
  label: string;
  description: string;
  Icon: React.ElementType;
  color: string;
  dynamicField: { label: string; placeholder: string; Icon: React.ElementType };
}[] = [
  {
    id: 'employee',
    label: 'Employee',
    description: 'Access security audits for your organization',
    Icon: Briefcase,
    color: T.primary,
    dynamicField: { label: 'Company Name', placeholder: 'Acme Corp', Icon: Building },
  },
  {
    id: 'developer',
    label: 'Developer',
    description: 'Scan repositories and integrate with CI/CD',
    Icon: Code2,
    color: T.tertiary,
    dynamicField: { label: 'GitHub Profile', placeholder: 'https://github.com/username', Icon: Github },
  },
  {
    id: 'institute',
    label: 'Institute',
    description: 'Manage institution-wide security programs',
    Icon: Building,
    color: T.secondary,
    dynamicField: { label: 'Institute ID', placeholder: 'INST-2024-XXXX', Icon: Hash },
  },
];

// ─── Left Side Feature Card ───────────────────────────────────────────────────
function FeatureCard({ icon: Icon, title, delay }: { icon: React.ElementType; title: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div style={{
        width: 36,
        height: 36,
        borderRadius: 10,
        background: 'rgba(93, 223, 255, 0.15)',
        border: '1px solid rgba(93, 223, 255, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Icon size={18} color="#5DDFFF" strokeWidth={2} />
      </div>
      <span style={{
        fontSize: '0.9rem',
        color: 'rgba(255, 255, 255, 0.9)',
        fontWeight: 500,
        fontFamily: "'Manrope', sans-serif",
      }}>
        {title}
      </span>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('employee');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [dynamicValue, setDynamicValue] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const selectedRole = ROLES.find(r => r.id === role)!;

 const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
console.log("🔥 THIS FILE IS RUNNING");
console.log("API URL:", API_URL);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  console.log("🚀 BUTTON CLICKED");

  try {
     console.log("📡 Sending request...");

    // 1. Signup
    const res = await fetch(`${API_URL}/auth/signup`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        name: fullName,
        role,
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Signup failed");

    const token = data.token;
    localStorage.setItem("token", token);

    // 2. Create org (employee)
    if (role === "employee") {
      await fetch(`${API_URL}/org/create`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: dynamicValue,
        }),
      });
    }

    // 3. Join org
    if (role === "developer" || role === "institute") {
      await fetch(`${API_URL}/org/join`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          invite_code: dynamicValue,
        }),
      });
    }

    navigate("/dashboard");

  } catch (err: any) {
    console.error(err);
    alert("Failed to connect backend");
  }
};
 // or use env

    const handleGoogleSignUp = () => { window.location.href = `${API_URL}/auth/login/google`; };
    const handleGitHubSignUp = () => { window.location.href = `${API_URL}/auth/login/github`; };
    const handleGitLabSignUp = () => { window.location.href = `${API_URL}/auth/login/gitlab`; };
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      fontFamily: "'Manrope', sans-serif",
      overflow: 'hidden',
    }}>
      {/* ─── LEFT SIDE ────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        style={{
          flex: 1,
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '64px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Animated background orbs */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: 'absolute', top: '10%', right: '-10%',
            width: 400, height: 400, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(37, 99, 235, 0.3) 0%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          style={{
            position: 'absolute', bottom: '20%', left: '-10%',
            width: 350, height: 350, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(93, 223, 255, 0.25) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 10, maxWidth: 480 }}>
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}
          >
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(10px)',
            }}>
              <BugAuditLogo size={36} />
            </div>
            <div>
              <div style={{
                fontSize: '1.3rem', fontWeight: 800, color: '#ffffff',
                letterSpacing: '-0.02em', fontFamily: "'Sora', sans-serif",
              }}>BugAudit</div>
              <div style={{
                fontSize: '0.7rem', color: '#5DDFFF', fontWeight: 600,
                letterSpacing: '0.15em', textTransform: 'uppercase',
              }}>Security Engine</div>
            </div>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{
              fontSize: '3.2rem', fontWeight: 800, color: '#ffffff',
              lineHeight: 1.15, letterSpacing: '-0.03em',
              marginBottom: 24, fontFamily: "'Sora', sans-serif",
            }}
          >
            Secure your entire{' '}
            <span style={{ color: '#5DDFFF' }}>stack</span> in one place.
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{
              fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.6)',
              lineHeight: 1.7, marginBottom: 48, maxWidth: 400,
            }}
          >
            From static analysis to live penetration testing — BugAudit Engine gives every team the tools to ship safely.
          </motion.p>

          {/* Feature Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <FeatureCard icon={ShieldCheck} title="Enterprise-grade vulnerability scanning" delay={0.3} />
            <FeatureCard icon={Cpu} title="CI/CD pipeline integrations built-in" delay={0.4} />
            <FeatureCard icon={CheckCircle2} title="OWASP Top 10 compliance reporting" delay={0.5} />
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            style={{
              display: 'flex', gap: 40, marginTop: 48,
              paddingTop: 32, borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', fontFamily: "'Sora', sans-serif" }}>10K+</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', marginTop: 4 }}>Active Users</div>
            </div>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', fontFamily: "'Sora', sans-serif" }}>99.9%</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', marginTop: 4 }}>Uptime SLA</div>
            </div>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', fontFamily: "'Sora', sans-serif" }}>6</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', marginTop: 4 }}>Scan Engines</div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* ─── RIGHT SIDE - Register Form ─────────────────────────────────────── */}
      <div style={{
        flex: 1, background: '#f9fafb',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '48px',
        overflowY: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: 420, paddingTop: 24, paddingBottom: 24 }}>
          {/* Rocket Icon */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ width: 48, height: 48, position: 'relative' }}>
              <div style={{
                position: 'absolute', top: 4, left: 20, width: 16, height: 32,
                background: '#3b82f6', borderRadius: '16px 16px 4px 4px',
              }} />
              <div style={{
                position: 'absolute', top: 4, left: 24, width: 8, height: 24,
                background: '#2563eb', borderRadius: '8px 8px 2px 2px',
              }} />
              <div style={{
                position: 'absolute', top: 24, left: 8, width: 8, height: 12,
                background: '#60a5fa', transform: 'rotate(-30deg)', borderRadius: '2px',
              }} />
              <div style={{
                position: 'absolute', top: 24, right: 8, width: 8, height: 12,
                background: '#60a5fa', transform: 'rotate(30deg)', borderRadius: '2px',
              }} />
              <div style={{
                position: 'absolute', bottom: 2, left: 18, width: 4, height: 8,
                background: '#f97316', borderRadius: '2px',
              }} />
              <div style={{
                position: 'absolute', bottom: 0, left: 24, width: 4, height: 12,
                background: '#ef4444', borderRadius: '2px',
              }} />
              <div style={{
                position: 'absolute', bottom: 2, right: 18, width: 4, height: 8,
                background: '#eab308', borderRadius: '2px',
              }} />
            </div>
          </div>

          {/* Header */}
          <div style={{ marginBottom: 24 }}>
            <h2 style={{
              fontSize: '1.875rem', fontWeight: 800, color: T.text,
              marginBottom: 8, fontFamily: "'Sora', sans-serif",
            }}>
              Join Us Today
            </h2>
            <p style={{ fontSize: '1rem', color: T.muted, margin: 0 }}>
              Welcome to BugAudit — Start your secure journey
            </p>
          </div>

          {/* ── OAuth Buttons ───────────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {/* Google */}
            <OAuthButton
              icon={<GoogleIcon size={18} />}
              label="Sign up with Google"
              onClick={handleGoogleSignUp}
              borderColor="#4285F4"
              hoverBg="#f0f6ff"
            />
            {/* GitHub + GitLab side by side */}
            <div style={{ display: 'flex', gap: 10 }}>
              <OAuthButton
                icon={<GitHubIcon size={18} />}
                label="GitHub"
                onClick={handleGitHubSignUp}
                borderColor="#1a1a1a"
                hoverBg="#f6f6f6"
              />
              <OAuthButton
                icon={<GitLabIcon size={18} />}
                label="GitLab"
                onClick={handleGitLabSignUp}
                borderColor="#FC6D26"
                hoverBg="#fff6f0"
              />
            </div>
          </div>

          {/* ── Divider ──────────────────────────────────────────────────────── */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20,
          }}>
            <div style={{ flex: 1, height: 1, background: T.border }} />
            <span style={{ fontSize: '0.8rem', color: T.mutedLight, fontWeight: 500 }}>
              or sign up with email
            </span>
            <div style={{ flex: 1, height: 1, background: T.border }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Role Selector */}
            <div>
              <label style={{
                fontSize: '0.875rem', fontWeight: 500, color: T.text,
                marginBottom: 8, display: 'block',
              }}>
                Account Type
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {ROLES.map((r) => {
                  const isSelected = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => { setRole(r.id); setDynamicValue(''); }}
                      style={{
                        flex: 1, padding: '10px 12px', borderRadius: 8,
                        border: `1px solid ${isSelected ? r.color : T.border}`,
                        background: isSelected ? r.color : '#ffffff',
                        color: isSelected ? '#ffffff' : T.text,
                        cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600,
                        fontFamily: "'Manrope', sans-serif", transition: 'all 0.2s ease',
                      }}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
              <p style={{ fontSize: '0.75rem', color: selectedRole.color, marginTop: 8, marginBottom: 0 }}>
                {selectedRole.description}
              </p>
            </div>

            {/* Full Name */}
            <div>
              <label style={{
                fontSize: '0.875rem', fontWeight: 500, color: T.text,
                marginBottom: 6, display: 'block',
              }}>
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Smith"
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: 8,
                  border: `1px solid ${T.border}`, background: '#ffffff',
                  fontSize: '1rem', color: T.text, fontFamily: "'Manrope', sans-serif",
                  outline: 'none', transition: 'all 0.2s ease', boxSizing: 'border-box',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = `1px solid ${T.primary}`;
                  e.currentTarget.style.boxShadow = `0 0 0 3px rgba(37, 99, 235, 0.1)`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = `1px solid ${T.border}`;
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Email */}
            <div>
              <label style={{
                fontSize: '0.875rem', fontWeight: 500, color: T.text,
                marginBottom: 6, display: 'block',
              }}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: 8,
                  border: `1px solid ${T.border}`, background: '#ffffff',
                  fontSize: '1rem', color: T.text, fontFamily: "'Manrope', sans-serif",
                  outline: 'none', transition: 'all 0.2s ease', boxSizing: 'border-box',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = `1px solid ${T.primary}`;
                  e.currentTarget.style.boxShadow = `0 0 0 3px rgba(37, 99, 235, 0.1)`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = `1px solid ${T.border}`;
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Password */}
            <div>
              <label style={{
                fontSize: '0.875rem', fontWeight: 500, color: T.text,
                marginBottom: 6, display: 'block',
              }}>
                Create password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  maxLength={72} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  style={{
                    width: '100%', padding: '12px 44px 12px 16px', borderRadius: 8,
                    border: `1px solid ${T.border}`, background: '#ffffff',
                    fontSize: '1rem', color: T.text, fontFamily: "'Manrope', sans-serif",
                    outline: 'none', transition: 'all 0.2s ease', boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.border = `1px solid ${T.primary}`;
                    e.currentTarget.style.boxShadow = `0 0 0 3px rgba(37, 99, 235, 0.1)`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.border = `1px solid ${T.border}`;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 12, top: '50%',
                    transform: 'translateY(-50%)', background: 'none', border: 'none',
                    cursor: 'pointer', color: T.mutedLight,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Dynamic Field */}
            <AnimatePresence mode="wait">
              <motion.div
                key={role + '-field'}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden' }}
              >
                <div>
                  <label style={{
                    fontSize: '0.875rem', fontWeight: 500, color: T.text,
                    marginBottom: 6, display: 'block',
                  }}>
                    {selectedRole.dynamicField.label}
                  </label>
                  <input
                    type="text"
                    value={dynamicValue}
                    onChange={(e) => setDynamicValue(e.target.value)}
                    placeholder={selectedRole.dynamicField.placeholder}
                    style={{
                      width: '100%', padding: '12px 16px', borderRadius: 8,
                      border: `1px solid ${T.border}`, background: '#ffffff',
                      fontSize: '1rem', color: T.text, fontFamily: "'Manrope', sans-serif",
                      outline: 'none', transition: 'all 0.2s ease', boxSizing: 'border-box',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.border = `1px solid ${T.primary}`;
                      e.currentTarget.style.boxShadow = `0 0 0 3px rgba(37, 99, 235, 0.1)`;
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.border = `1px solid ${T.border}`;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Submit Button */}
            <button
              type="submit"
              style={{
                width: '100%', padding: '14px 24px', background: '#f97316',
                color: '#ffffff', border: 'none', borderRadius: 8,
                fontSize: '1rem', fontWeight: 600, fontFamily: "'Manrope', sans-serif",
                cursor: 'pointer', transition: 'background 0.2s ease', marginTop: 4,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#ea580c'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#f97316'; }}
            >
              Create a new account
            </button>

            {/* Login Link */}
            <div style={{ textAlign: 'center', marginTop: 4 }}>
              <span style={{ fontSize: '0.875rem', color: T.muted }}>
                Already have account?{' '}
              </span>
              <button
                type="button"
                onClick={() => navigate('/login')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: '0.875rem', color: T.text, fontWeight: 700,
                  fontFamily: "'Manrope', sans-serif", padding: 0,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#f97316'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = T.text; }}
              >
                Login
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Manrope:wght@400;450;500;600;700&display=swap');
        @media (max-width: 1024px) {
          .auth-container { flex-direction: column !important; }
        }
      `}</style>
    </div>
  );
}