import { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useMotionValue, AnimatePresence } from 'framer-motion';
import {
  Terminal, Shield, Activity, Code2, Cpu, Box, Play, Lock,
  Zap, Link as LinkIcon, ArrowRight, GitBranch, Database, Globe,
  Bell, Settings, BarChart2, Key, X, ChevronRight,
  FileText, Users, CreditCard, Scale, Mail, AlertTriangle, Command, LayoutDashboard
} from 'lucide-react';

// ─── SonarQube Logo (Official SonarQube brand logo with text and waves) ─────────
const SONARQUBE_LOGO = 'https://kimi-web-img.moonshot.cn/img/upload.wikimedia.org/9eefde1020b849bc34bc819b84073504110a30b8.png';

const ENGINE_LOGOS: Record<number, string> = {
  1: SONARQUBE_LOGO,
  2: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2MwMzkyYiIgcng9IjEyIi8+CiAgPHRleHQgeD0iNTAiIHk9IjM4IiBmb250LWZhbWlseT0iQXJpYWwgQmxhY2ssc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMSIgZm9udC13ZWlnaHQ9IjkwMCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkFQQUNIRTwvdGV4dD4KICA8dGV4dCB4PSI1MCIgeT0iNTgiIGZvbnQtZmFtaWx5PSJBcmlhbCBCbGFjayxzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmb250LXdlaWdodD0iOTAwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+Sk1ldGVyPC90ZXh0PgogIDxsaW5lIHgxPSIyMCIgeTE9IjY4IiB4Mj0iODAiIHkyPSI2OCIgc3Ryb2tlPSIjZmY2YjZiIiBzdHJva2Utd2lkdGg9IjIiLz4KICA8cG9seWxpbmUgcG9pbnRzPSIyMCw4MCAzNSw2NSA1MCw3MiA2NSw1OCA4MCw3MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmY5OTk5IiBzdHJva2Utd2lkdGg9IjIuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+Cjwvc3ZnPg==',
  3: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzAwODk3YiIgcng9IjEyIi8+CiAgPHRleHQgeD0iNTAiIHk9IjM1IiBmb250LWZhbWlseT0iQXJpYWwgQmxhY2ssc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMyIgZm9udC13ZWlnaHQ9IjkwMCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPk9XQVNQPC90ZXh0PgogIDx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIEJsYWNrLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjIiIGZvbnQtd2VpZ2h0PSI5MDAiIGZpbGw9IiM4MGNiYzQiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlpBUDwvdGV4dD4KICA8cGF0aCBkPSJNMzAsNzAgTDUwLDYyIEw3MCw3MCBMNTAsNzggWiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjODBjYmM0IiBzdHJva2Utd2lkdGg9IjIiLz4KICA8Y2lyY2xlIGN4PSI1MCIgY3k9IjcwIiByPSIzIiBmaWxsPSIjODBjYmM0Ii8+Cjwvc3ZnPg==',
  4: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzAyNzdiZCIgcng9IjEyIi8+CiAgPHRleHQgeD0iNTAiIHk9IjQyIiBmb250LWZhbWlseT0iQXJpYWwgQmxhY2ssc2Fucy1zZXJpZiIgZm9udC1zaXplPSIyMCIgZm9udC13ZWlnaHQ9IjkwMCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPnRyaXZ5PC90ZXh0PgogIDxyZWN0IHg9IjI1IiB5PSI1MiIgd2lkdGg9IjUwIiBoZWlnaHQ9IjMwIiByeD0iNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjODFkNGZhIiBzdHJva2Utd2lkdGg9IjIuNSIvPgogIDxsaW5lIHgxPSIyNSIgeTE9IjYyIiB4Mj0iNzUiIHkyPSI2MiIgc3Ryb2tlPSIjODFkNGZhIiBzdHJva2Utd2lkdGg9IjEuNSIvPgogIDxwYXRoIGQ9Ik0zNyw2MiBMMzcsODIiIHN0cm9rZT0iIzgxZDRmYSIgc3Ryb2tlLXdpZHRoPSIxLjUiLz4KICA8cGF0aCBkPSJNNTAsNjIgTDUwLDgyIiBzdHJva2U9IiM4MWQ0ZmEiIHN0cm9rZS13aWR0aD0iMS41Ii8+CiAgPHBhdGggZD0iTTYzLDYyIEw2Myw4MiIgc3Ryb2tlPSIjODFkNGZhIiBzdHJva2Utd2lkdGg9IjEuNSIvPgo8L3N2Zz4=',
  5: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzRhMTQ4YyIgcng9IjEyIi8+CiAgPHRleHQgeD0iNTAiIHk9IjcwIiBmb250LWZhbWlseT0iQXJpYWwgQmxhY2ssc2Fucy1zZXJpZiIgZm9udC1zaXplPSIyMiIgZm9udC13ZWlnaHQ9IjkwMCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPnNueWs8L3RleHQ+CiAgPHBhdGggZD0iTTUwLDE1IEM1MCwxNSAzMCwyNSAzMCw0MiBDMzAsNTUgMzksNjMgNTAsNjUgQzYxLDYzIDcwLDU1IDcwLDQyIEM3MCwyNSA1MCwxNSA1MCwxNSBaIiBmaWxsPSIjY2U5M2Q4IiBvcGFjaXR5PSIwLjgiLz4KICA8cGF0aCBkPSJNNTAsMjIgQzUwLDIyIDM2LDMwIDM2LDQzIEMzNiw1MyA0Miw1OSA1MCw2MSBDNTgsNTkgNjQsNTMgNjQsNDMgQzY0LDMwIDUwLDIyIDUwLDIyIFoiIGZpbGw9IiM5YzI3YjAiLz4KPC9zdmc+',
  6: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2U2NTEwMCIgcng9IjEyIi8+CiAgPHBhdGggZD0iTTUwLDE1IEw4NSwzNSBMODUsNjUgTDUwLDg1IEwxNSw2NSBMMTUsMzUgWiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZjYzgwIiBzdHJva2Utd2lkdGg9IjMiLz4KICA8cGF0aCBkPSJNNTAsMjggTDczLDQxIEw3Myw1OSBMNTAsNzIgTDI3LDU5IEwyNyw0MSBaIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmNjODAiIHN0cm9rZS13aWR0aD0iMiIvPgogIDx0ZXh0IHg9IjUwIiB5PSI1NiIgZm9udC1mYW1pbHk9IkFyaWFsIEJsYWNrLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTEiIGZvbnQtd2VpZ2h0PSI5MDAiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5DWDwvdGV4dD4KPC9zdmc+',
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
      <circle cx="100" cy="22" r="12" fill="url(#blueGlowL)"/>
      <circle cx="159" cy="57" r="17" fill="#0D2040"/>
      <circle cx="159" cy="57" r="12" fill="url(#blueGlowL)"/>
      <circle cx="159" cy="143" r="17" fill="#0D2040"/>
      <circle cx="159" cy="143" r="12" fill="url(#blueGlowL)"/>
      <circle cx="100" cy="178" r="17" fill="#0D2040"/>
      <circle cx="100" cy="178" r="12" fill="url(#blueGlowL)"/>
      <circle cx="41" cy="143" r="17" fill="#0D2040"/>
      <circle cx="41" cy="143" r="12" fill="url(#blueGlowL)"/>
      <circle cx="41" cy="57" r="17" fill="#0D2040"/>
      <circle cx="41" cy="57" r="12" fill="url(#blueGlowL)"/>
      <defs>
        <linearGradient id="blueGlowL" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5DDFFF"/>
          <stop offset="100%" stopColor="#1E8FFF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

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

// ─── T&C Sections ─────────────────────────────────────────────────────────────
const TC_SECTIONS = [
  { id: 'acceptance',    icon: FileText,      label: '1. Acceptance of Terms' },
  { id: 'definitions',   icon: Globe,         label: '2. Definitions' },
  { id: 'permitted',     icon: Shield,        label: '3. Permitted Use' },
  { id: 'prohibited',    icon: X,             label: '4. Prohibited Use' },
  { id: 'data-privacy',  icon: Lock,          label: '5. Data & Privacy' },
  { id: 'vulnerability', icon: AlertTriangle, label: '6. Vulnerability Disclosure' },
  { id: 'ip',            icon: FileText,      label: '7. Intellectual Property' },
  { id: 'accounts',      icon: Users,         label: '8. Accounts & Access' },
  { id: 'payment',       icon: CreditCard,    label: '9. Payment & Billing' },
  { id: 'liability',     icon: Scale,         label: '10. Liability & Disclaimers' },
  { id: 'termination',   icon: X,             label: '11. Termination' },
  { id: 'governing',     icon: Scale,         label: '12. Governing Law' },
  { id: 'changes',       icon: FileText,      label: '13. Changes to Terms' },
  { id: 'contact',       icon: Mail,          label: '14. Contact Us' },
];

// ─── T&C Modal ────────────────────────────────────────────────────────────────
function TCModal({ onClose }: { onClose: () => void }) {
  const [activeId, setActiveId] = useState('acceptance');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      const sections = TC_SECTIONS.map(s => ({ id: s.id, el: el.querySelector(`#tc-${s.id}`) as HTMLElement | null }));
      for (let i = sections.length - 1; i >= 0; i--) {
        const sec = sections[i].el;
        if (sec && sec.getBoundingClientRect().top <= 160) { setActiveId(sections[i].id); break; }
      }
    };
    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = scrollRef.current?.querySelector(`#tc-${id}`) as HTMLElement | null;
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveId(id);
  };

  const P = ({ children }: { children: React.ReactNode }) => (
    <p style={{ margin: '0 0 0.9rem', color: T.muted, fontSize: '0.875rem', lineHeight: 1.8, fontFamily: "'Manrope', sans-serif" }}>{children}</p>
  );
  const Ul = ({ items }: { items: string[] }) => (
    <ul style={{ margin: '0 0 0.9rem', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      {items.map((item, i) => <li key={i} style={{ color: T.muted, fontSize: '0.875rem', lineHeight: 1.7, fontFamily: "'Manrope', sans-serif" }}>{item}</li>)}
    </ul>
  );
  const Sub = ({ children }: { children: React.ReactNode }) => (
    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: T.text, margin: '1.25rem 0 0.4rem', fontFamily: "'Sora', sans-serif" }}>{children}</h4>
  );
  const Highlight = ({ children }: { children: React.ReactNode }) => (
    <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '0.85rem 1rem', margin: '0.75rem 0', fontSize: '0.825rem', color: T.text, lineHeight: 1.7, fontFamily: "'Manrope', sans-serif" }}>{children}</div>
  );
  const Warn = ({ children }: { children: React.ReactNode }) => (
    <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '0.85rem 1rem', margin: '0.75rem 0', fontSize: '0.825rem', color: T.muted, lineHeight: 1.7, display: 'flex', gap: 8, fontFamily: "'Manrope', sans-serif" }}>
      <AlertTriangle size={14} color="#d97706" style={{ flexShrink: 0, marginTop: 2 }} />
      <span>{children}</span>
    </div>
  );
  const Sec = ({ id, title, icon: Icon, children }: { id: string; title: string; icon: React.ElementType; children: React.ReactNode }) => (
    <div id={`tc-${id}`} style={{ marginBottom: '2.5rem', scrollMarginTop: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: `1px solid ${T.border}` }}>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={15} color={T.primary} />
        </div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: T.text, margin: 0, letterSpacing: '-0.02em', fontFamily: "'Sora', sans-serif" }}>{title}</h3>
      </div>
      {children}
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{`.tc-scroll::-webkit-scrollbar{width:4px}.tc-scroll::-webkit-scrollbar-thumb{background:#e5e7eb;border-radius:3px}`}</style>
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 20, width: '100%', maxWidth: 960, height: '88vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale size={16} color={T.primary} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: T.text, fontFamily: "'Sora', sans-serif" }}>Terms & Conditions</div>
              <div style={{ fontSize: 11, color: T.mutedLight, fontFamily: 'monospace' }}>Last updated: March 21, 2026 · v1.0.0</div>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${T.border}`, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: T.muted }}>
            <X size={14} />
          </button>
        </div>
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <div className="tc-scroll" style={{ width: 220, flexShrink: 0, borderRight: `1px solid ${T.border}`, padding: '12px', overflowY: 'auto', background: '#f9fafb' }}>
            <div style={{ fontSize: 10, color: T.mutedLight, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 8, paddingLeft: 4, fontFamily: "'Manrope', sans-serif" }}>Sections</div>
            {TC_SECTIONS.map(s => {
              const isActive = activeId === s.id;
              const Icon = s.icon;
              return (
                <button key={s.id} onClick={() => scrollTo(s.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 7, width: '100%', padding: '8px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: '0.75rem', fontWeight: isActive ? 600 : 400, color: isActive ? T.primary : T.muted, background: isActive ? '#eff6ff' : 'transparent', transition: 'all 0.15s', marginBottom: 2, fontFamily: "'Manrope', sans-serif" }}>
                  <Icon size={11} style={{ flexShrink: 0 }} />
                  <span style={{ lineHeight: 1.3, flex: 1 }}>{s.label}</span>
                  {isActive && <ChevronRight size={10} style={{ flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>
          <div ref={scrollRef} className="tc-scroll" style={{ flex: 1, overflowY: 'auto', padding: '24px 32px' }}>
            <div style={{ marginBottom: '2rem', padding: '12px 16px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10 }}>
              <p style={{ margin: 0, fontSize: '0.85rem', color: T.muted, lineHeight: 1.7, fontFamily: "'Manrope', sans-serif" }}>By accessing or using the BugAudit Engine web platform, you agree to be bound by these Terms. Please read them carefully before using our Service.</p>
            </div>
            <Sec id="acceptance" title="1. Acceptance of Terms" icon={FileText}>
              <P>By accessing, browsing, or using the BugAudit Engine web platform ("Service") operated by Kinetic Archive, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions and our Privacy Policy.</P>
              <P>These Terms constitute a legally binding agreement between you ("User") and Kinetic Archive. If you are using the Service on behalf of an organization, you represent that you have the authority to bind that organization to these Terms.</P>
              <Highlight>You must be at least 18 years of age to use this Service. Continued use of the platform after changes are posted constitutes your acceptance of those changes.</Highlight>
            </Sec>
            <Sec id="definitions" title="2. Definitions" icon={Globe}>
              <P>"BugAudit Engine" or "Platform" refers to the web-based security auditing tool and all associated APIs and services. "Scan" means automated analysis of source code or repositories. "Engine" refers to any scanning tool integrated into the Platform (SonarQube, JMeter, OWASP ZAP, Trivy, Snyk, Checkmarx). "Target" means any codebase or system submitted for scanning. "Authorized Target" means a Target for which the User has explicit permission to conduct security testing.</P>
              <Ul items={['"Service" — all features provided through the BugAudit Engine web platform.','"Report" — output generated following a Scan containing vulnerability findings.','"Workspace" — a collaborative environment for teams to share Scans and Reports.','"Personal Data" — information relating to an identified or identifiable natural person.','"API" — the Application Programming Interface provided for programmatic access.']} />
            </Sec>
            <Sec id="permitted" title="3. Permitted Use" icon={Shield}>
              <P>BugAudit Engine is provided exclusively as a web-based security auditing tool to help developers and organizations identify and remediate vulnerabilities in software they own or are authorized to test.</P>
              <Sub>You may use BugAudit Engine to:</Sub>
              <Ul items={['Scan source code repositories you own personally or that belong to your organization.','Audit web applications and APIs hosted by you or your organization.','Analyze open-source projects for which you are an authorized contributor.','Test staging, development, and production environments under your control.','Integrate the Platform into your CI/CD pipelines for automated security testing.','Generate and share vulnerability reports with your team.','Conduct security research on systems for which you have written permission.']} />
              <Highlight>Before scanning any Target, you must have legal ownership, explicit written authorization, or a valid bug bounty scope that includes the Target.</Highlight>
            </Sec>
            <Sec id="prohibited" title="4. Prohibited Use" icon={AlertTriangle}>
              <Warn>Violations may result in immediate account termination and reporting to law enforcement under applicable laws including the IT Act 2000 (India) and CFAA (USA).</Warn>
              <Sub>You must NOT use BugAudit Engine to:</Sub>
              <Ul items={['Scan or test any system you do not own or lack explicit written permission to test.','Conduct penetration testing on third-party systems without authorization.','Exploit vulnerabilities identified through scans in any unauthorized manner.','Develop, test, or deploy malware, ransomware, or any malicious software.','Conduct denial-of-service attacks using the Platform.','Attempt to access other users\' accounts or workspace data.','Reverse engineer, decompile, or disassemble any part of the Platform.','Resell or redistribute access to the Platform without written authorization.','Create multiple accounts to circumvent usage limits or after being banned.','Use the Platform in any way that violates applicable laws or regulations.']} />
            </Sec>
            <Sec id="data-privacy" title="5. Data & Privacy" icon={Lock}>
              <Sub>Data We Collect</Sub>
              <Ul items={['Account Information: Name, email address, organization name, credentials.','Scan Data: Source code snippets and repository metadata submitted for scanning.','Scan Results: Vulnerability findings and remediation recommendations.','Usage Data: Log files, IP addresses, pages visited, session duration.','Payment Information: Billing details processed via PCI-DSS compliant provider.','Integration Credentials: OAuth tokens stored encrypted.']} />
              <Sub>Data Retention</Sub>
              <Ul items={['Scan Results: 90 days (free), 1 year (paid), deleted on request.','Account Information: Duration of account + 30 days after deletion.','Usage Logs: 12 months for security/debugging purposes.','Payment Records: 7 years as required by financial regulations.']} />
              <Sub>Security Measures</Sub>
              <Ul items={['AES-256 encryption for data at rest.','TLS 1.3 encryption for all data in transit.','Role-based access controls limiting data access.','Regular security audits of our own infrastructure.']} />
              <Warn>We do not sell, rent, or share your source code or scan results with any third parties for commercial purposes. Your code is your code.</Warn>
            </Sec>
            <Sec id="vulnerability" title="6. Vulnerability Disclosure" icon={AlertTriangle}>
              <P>You are solely responsible for acting on vulnerability findings identified through BugAudit Engine scans. For Critical and High severity vulnerabilities, we recommend remediation within 24–72 hours.</P>
              <Sub>Your Responsibilities</Sub>
              <Ul items={['Prioritize and remediate vulnerabilities in systems under your control.','Follow responsible disclosure if you find issues in third-party systems.','Never exploit any vulnerability found through our scans for unauthorized purposes.']} />
              <Sub>Our Responsibilities</Sub>
              <Ul items={['We strive for accurate detection but do not guarantee 100% vulnerability coverage.','We do not retain your source code beyond the agreed retention period.','We will notify affected users within 72 hours of any critical platform vulnerability.']} />
              <Highlight><strong>Disclaimer:</strong> A clean scan report does not certify your system is vulnerability-free. Always combine automated scanning with manual security reviews.</Highlight>
              <P>Report vulnerabilities in BugAudit Engine itself to <strong>security@bugaudit.io</strong>. We acknowledge within 24 hours and provide fix timelines within 7 days.</P>
            </Sec>
            <Sec id="ip" title="7. Intellectual Property" icon={FileText}>
              <P>The BugAudit Engine platform, including its web interface, algorithms, databases, trademarks, and all associated content is owned by Kinetic Archive and protected by intellectual property laws. You receive a limited, non-exclusive, non-transferable license to use the Service for its intended purpose.</P>
              <Sub>Your IP</Sub>
              <P>You retain full ownership of all source code and content submitted for scanning. We claim no intellectual property rights over your code. We do not use your source code to train machine learning models without explicit consent.</P>
            </Sec>
            <Sec id="accounts" title="8. Accounts & Access" icon={Users}>
              <Ul items={['You must provide accurate information during registration.','Each individual must maintain their own account — sharing is prohibited.','You are responsible for all activity that occurs under your account.','Enable two-factor authentication (2FA) for enhanced security.','Notify security@bugaudit.io immediately if you suspect unauthorized access.']} />
              <Sub>Workspace Roles</Sub>
              <Ul items={['Owner: Full control including billing and member management.','Administrator: Manage members, configure integrations, access all scans.','Developer: Initiate scans, view reports, manage own projects.','Viewer: Read-only access to shared reports and scan results.']} />
              <Warn>Workspace Owners are responsible for ensuring all members comply with these Terms. Violations by any member may result in workspace suspension.</Warn>
            </Sec>
            <Sec id="payment" title="9. Payment & Billing" icon={CreditCard}>
              <Sub>Subscription Plans</Sub>
              <Ul items={['Free Plan: Limited scans/month, basic detection, 90-day retention. No payment required.','Pro Plan: Unlimited scans, full engine access, 1-year retention, priority support.','Enterprise Plan: Custom limits, dedicated infrastructure, SLA guarantees, custom pricing.']} />
              <Sub>Refund Policy</Sub>
              <Ul items={['Monthly: No refunds for current period. Cancel anytime, access until period ends.','Annual: Pro-rated refunds within 30 days of purchase. No refunds after 30 days.','Enterprise: Governed by individual contract terms.']} />
            </Sec>
            <Sec id="liability" title="10. Liability & Disclaimers" icon={Scale}>
              <Warn>Please read this section carefully as it limits BugAudit Engine's liability to you.</Warn>
              <P>THE SERVICE IS PROVIDED "AS IS" WITHOUT ANY WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT THE SERVICE WILL IDENTIFY ALL VULNERABILITIES, BE UNINTERRUPTED, OR BE ERROR-FREE.</P>
              <P>TO THE MAXIMUM EXTENT PERMITTED BY LAW, KINETIC ARCHIVE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES. OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT PAID BY YOU IN THE PRECEDING 12 MONTHS.</P>
              <Sub>Indemnification</Sub>
              <P>You agree to indemnify Kinetic Archive against claims arising from your violation of these Terms, unauthorized use of the Service, or scanning systems without proper authorization.</P>
            </Sec>
            <Sec id="termination" title="11. Termination" icon={X}>
              <Sub>You may terminate your account at any time. Upon termination:</Sub>
              <Ul items={['Access to the Platform is revoked immediately.','Scan results and reports are deleted within 30 days.','Outstanding subscription payments are non-refundable per our refund policy.']} />
              <Sub>We may terminate your account immediately for:</Sub>
              <Ul items={['Violation of any provision of these Terms.','Engaging in fraudulent, illegal, or harmful activity.','Non-payment of applicable fees.','Extended inactivity (12+ months on free plans with advance notice).','Request by law enforcement or government authorities.']} />
            </Sec>
            <Sec id="governing" title="12. Governing Law" icon={Scale}>
              <P>These Terms are governed by the laws of India. Disputes shall first be resolved through good-faith negotiation. If unresolved within 30 days, disputes shall be submitted to binding arbitration under the Indian Arbitration and Conciliation Act, 2015 in Ahmedabad, Gujarat, India.</P>
              <P>You waive any right to bring or participate in class action lawsuits. For matters not subject to arbitration, you consent to the exclusive jurisdiction of courts in Ahmedabad, Gujarat, India.</P>
            </Sec>
            <Sec id="changes" title="13. Changes to Terms" icon={FileText}>
              <P>We reserve the right to modify these Terms at any time. We will notify you of significant changes via email or a prominent Dashboard notice. For material changes, we provide at least 30 days advance notice. Your continued use after changes take effect constitutes acceptance of the updated Terms.</P>
            </Sec>
            <Sec id="contact" title="14. Contact Us" icon={Mail}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', margin: '0.75rem 0' }}>
                {[{ label: 'General', value: 'hello@bugaudit.io', emoji: '✉️' },{ label: 'Legal', value: 'legal@bugaudit.io', emoji: '⚖️' },{ label: 'Security', value: 'security@bugaudit.io', emoji: '🔒' },{ label: 'Privacy', value: 'privacy@bugaudit.io', emoji: '🛡️' }].map(c => (
                  <div key={c.label} style={{ background: '#f9fafb', border: `1px solid ${T.border}`, borderRadius: 10, padding: '0.75rem' }}>
                    <div style={{ fontSize: '1rem', marginBottom: 3 }}>{c.emoji}</div>
                    <div style={{ fontSize: '0.7rem', color: T.mutedLight, marginBottom: 2, fontFamily: "'Manrope', sans-serif" }}>{c.label}</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: T.primary, fontFamily: 'monospace' }}>{c.value}</div>
                  </div>
                ))}
              </div>
              <P>General inquiries: 2 business days · Security reports: 24 hours · Privacy requests: 30 days</P>
              <P>Kinetic Archive / BugAudit Engine · Anand, Gujarat, India</P>
            </Sec>
            <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: '1.5rem', fontSize: '0.75rem', color: T.mutedLight, lineHeight: 1.7, fontFamily: "'Manrope', sans-serif" }}>
              <p style={{ margin: 0 }}>These Terms were last updated on <strong style={{ color: T.text }}>March 21, 2026</strong>. © 2026 Kinetic Archive. All rights reserved.</p>
            </div>
          </div>
        </div>
        <div style={{ borderTop: `1px solid ${T.border}`, padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0, background: '#f9fafb' }}>
          <span style={{ fontSize: '0.8rem', color: T.mutedLight, fontFamily: 'monospace' }}>bugaudit.io/terms · v1.0.0</span>
          <button onClick={onClose} style={{ padding: '9px 20px', borderRadius: 10, fontWeight: 600, fontSize: '0.875rem', background: '#111827', color: 'white', border: 'none', cursor: 'pointer', fontFamily: "'Manrope', sans-serif" }}>
            I Understand
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Live Terminal ────────────────────────────────────────────────────────────
function LiveTerminal() {
  const LINES = [
    { text: '$ bugaudit scan --engine=all --target=./src --format=json', color: '#374151' },
    { text: '[+] Initializing SonarQube core...  OK', color: '#16a34a', delay: 600 },
    { text: '[+] Booting Trivy container scanner...  OK', color: '#16a34a', delay: 1200 },
    { text: '[+] Loading OWASP ZAP rules (312 checks)...  OK', color: '#16a34a', delay: 1800 },
    { text: '[!] AST Analysis complete. Found 3 vulnerabilities.', color: '#d97706', delay: 2400 },
    { text: '  ⚠  CRITICAL  SQL injection @ src/db/query.ts:42', color: '#dc2626', delay: 2900 },
    { text: '  ⚠  HIGH      XSS @ src/api/input.ts:17', color: '#d97706', delay: 3300 },
    { text: '  ⚠  MEDIUM    Hardcoded secret @ src/config.ts:8', color: '#2563eb', delay: 3700 },
    { text: 'Report: https://bugaudit.io/r/c34-9ff  [3 issues]', color: '#2563eb', delay: 4200 },
    { text: '$ _', color: '#9ca3af', delay: 4800 },
  ];
  const [n, setN] = useState(0);
  useEffect(() => {
    const timers = LINES.map((l, i) => setTimeout(() => setN(i + 1), (l.delay ?? 0) + 500));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e5e7eb', overflow: 'hidden', fontFamily: 'monospace', fontSize: 13, boxShadow: '0 4px 24px rgba(0,0,0,0.09), 0 1px 4px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', borderBottom: '1px solid #f3f4f6', background: '#f9fafb' }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f57' }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#febc2e' }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#28c840' }} />
        <span style={{ marginLeft: 8, color: '#9ca3af', fontSize: 11, fontFamily: 'monospace' }}>bugaudit — zsh</span>
      </div>
      <div style={{ padding: '1.25rem 1.5rem', minHeight: 240, display: 'flex', flexDirection: 'column', gap: 6, background: 'white' }}>
        {LINES.slice(0, n).map((l, i) => <div key={i} style={{ color: l.color, lineHeight: 1.6 }}>{l.text}</div>)}
      </div>
    </div>
  );
}

// ─── Stat mini card (hero) ────────────────────────────────────────────────────
function HeroStat({ label, val, color }: { label: string; val: string; color: string }) {
  return (
    <div style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 12, padding: '14px 16px', fontFamily: "'Sora', sans-serif", boxShadow: '0 4px 16px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: T.mutedLight, marginBottom: 6, fontFamily: "'Manrope', sans-serif", fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color }}>{val}</div>
    </div>
  );
}

// ─── Magnetic Button ──────────────────────────────────────────────────────────
function MagBtn({ children, style = {}, onClick }: { children: React.ReactNode; style?: React.CSSProperties; onClick?: () => void }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <motion.button ref={ref}
      onMouseMove={e => { if (!ref.current) return; const r = ref.current.getBoundingClientRect(); x.set((e.clientX - (r.left + r.width / 2)) * 0.18); y.set((e.clientY - (r.top + r.height / 2)) * 0.18); }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      style={{ x, y, cursor: 'pointer', border: 'none', fontFamily: "'Manrope', sans-serif", ...style }}
      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={onClick}>
      {children}
    </motion.button>
  );
}

// ─── Engine data ──────────────────────────────────────────────────────────────
const engineData = [
  {
    id: 1, name: 'SonarQube', icon: Code2, status: 'live' as const, energy: 95, relatedIds: [2, 3],
    desc: 'Continuous inspection of code quality with integrated dashboard visualizations.',
    color: '#2563eb', gradient: 'linear-gradient(135deg, #2563eb, #0891b2)',
    tagline: 'Catch bugs and vulnerabilities in every commit.',
    longDesc: 'SonarQube is the leading static analysis platform used by over 400,000 organizations worldwide. It performs deep AST-level analysis across 30+ programming languages, detecting bugs, security vulnerabilities, code smells, and technical debt in real time. With BugAudit Engine, SonarQube runs automatically on every push and pull request — giving your team instant, actionable feedback before code ever reaches production.',
    stats: [{ label: 'Languages Supported', value: '30+' },{ label: 'Rules Checked', value: '5,000+' },{ label: 'Avg Scan Time', value: '< 45s' },{ label: 'False Positive Rate', value: '< 2%' }],
    features: ['Deep AST analysis across Java, JS, Python, Go, C# and 25+ more','Security hotspot detection mapped to OWASP Top 10 & CWE','Quality gate enforcement — block merges on critical issues','Technical debt tracking with estimated remediation time','Branch and PR decoration with inline code annotations','Custom rule configuration per project or organization'],
    useCases: ['Code Quality Gates', 'Security Hotspots', 'Technical Debt', 'CI/CD Integration'],
    website: 'sonarqube.org',
  },
  {
    id: 2, name: 'Apache JMeter', icon: Activity, status: 'live' as const, energy: 88, relatedIds: [1],
    desc: 'Performance heatmaps and real-time load testing telemetry in your browser.',
    color: '#dc2626', gradient: 'linear-gradient(135deg, #dc2626, #c0392b)',
    tagline: 'Stress-test your APIs before users do.',
    longDesc: 'Apache JMeter is the gold-standard open-source tool for load and performance testing. BugAudit Engine wraps JMeter with a visual test-plan builder, real-time telemetry dashboards, and automated regression detection. Run thousands of concurrent virtual users against your APIs, microservices, and web apps — then get a full performance report with latency percentiles, throughput graphs, and error rate breakdowns delivered straight to your dashboard.',
    stats: [{ label: 'Max Virtual Users', value: '50,000' },{ label: 'Protocols', value: '12+' },{ label: 'Report Metrics', value: '40+' },{ label: 'Test Plan Formats', value: 'JMX / YAML' }],
    features: ['HTTP, HTTPS, WebSocket, JDBC, FTP and 8 more protocols','Visual test-plan builder — no XML editing required','Real-time latency, throughput, and error rate graphs','Baseline regression: auto-flag regressions vs previous runs','Distributed testing across multiple load-generator nodes','CSV-driven parameterized test scenarios'],
    useCases: ['Load Testing', 'API Stress Testing', 'Performance Regression', 'Capacity Planning'],
    website: 'jmeter.apache.org',
  },
  {
    id: 3, name: 'OWASP ZAP', icon: Shield, status: 'live' as const, energy: 40, relatedIds: [1, 4],
    desc: 'Automated web vulnerability scanning with visual path exploration.',
    color: '#16a34a', gradient: 'linear-gradient(135deg, #16a34a, #059669)',
    tagline: 'Find web vulnerabilities automatically, every release.',
    longDesc: 'OWASP ZAP (Zed Attack Proxy) is the world\'s most widely used web application security scanner, maintained by the Open Worldwide Application Security Project. BugAudit Engine integrates ZAP\'s active and passive scanning modes into your CI pipeline, automatically crawling your web app, fuzzing inputs, and mapping attack surfaces — then generating a prioritized vulnerability report aligned to the OWASP Top 10.',
    stats: [{ label: 'Vulnerability Classes', value: '150+' },{ label: 'OWASP Top 10', value: 'Full Coverage' },{ label: 'Scan Modes', value: 'Active + Passive' },{ label: 'Auth Support', value: 'Form / OAuth / JWT' }],
    features: ['Active scanning: fuzzes inputs to find injection, XSS, CSRF and more','Passive scanning: monitors traffic without sending attack payloads','Authenticated scans via form login, OAuth 2.0, and API keys','Ajax spider for single-page applications and React/Vue frontends','Full OWASP Top 10 coverage with CWE and CVE cross-references','Scriptable rules using JavaScript, Python or Groovy'],
    useCases: ['DAST Scanning', 'OWASP Top 10', 'Auth Testing', 'SPA Security'],
    website: 'zaproxy.org',
  },
  {
    id: 4, name: 'Trivy', icon: Box, status: 'live' as const, energy: 30, relatedIds: [3, 5],
    desc: 'Container image auditing with interactive layered dependency maps.',
    color: '#0891b2', gradient: 'linear-gradient(135deg, #0891b2, #2563eb)',
    tagline: 'Scan containers and IaC before they hit the registry.',
    longDesc: 'Trivy by Aqua Security is the fastest comprehensive vulnerability scanner for container images, filesystems, Git repositories, and Infrastructure-as-Code. BugAudit Engine runs Trivy on every Docker image build and Terraform/Helm change, delivering an interactive layered dependency map that shows exactly which base image layer or package introduced each CVE — so your team can fix the root cause, not just patch symptoms.',
    stats: [{ label: 'CVE Database', value: '200,000+' },{ label: 'Scan Speed', value: '< 10s / image' },{ label: 'IaC Frameworks', value: 'TF / Helm / CF' },{ label: 'OS Families', value: '20+' }],
    features: ['Container image scanning across Docker Hub, ECR, GCR and GHCR','Filesystem and Git repo scanning for secrets and misconfigurations','Terraform, Helm, CloudFormation and Kubernetes manifest checks','SBOM generation in SPDX and CycloneDX formats','Severity filtering by CVSS score with fix-availability tagging','CI integration with exit-code gating for critical/high CVEs'],
    useCases: ['Container Security', 'IaC Scanning', 'SBOM Generation', 'Supply Chain'],
    website: 'trivy.dev',
  },
  {
    id: 5, name: 'Snyk', icon: Terminal, status: 'live' as const, energy: 25, relatedIds: [4, 6],
    desc: 'Supply chain vulnerability tracking with collaborative team workflows.',
    color: '#7c3aed', gradient: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
    tagline: 'Secure every dependency across your entire supply chain.',
    longDesc: 'Snyk is the developer-first security platform trusted by over 2.5 million developers. It continuously monitors your open-source dependencies, container base images, and proprietary code for known vulnerabilities — and automatically opens fix PRs the moment a patch is available. BugAudit Engine surfaces Snyk findings directly in your dashboard alongside your other scan results, giving you a single unified view of supply-chain risk.',
    stats: [{ label: 'Vulnerability DB', value: '1.2M+ entries' },{ label: 'Package Ecosystems', value: '20+ (npm, PyPI…)' },{ label: 'Auto Fix PRs', value: 'Supported' },{ label: 'License Scanning', value: 'Included' }],
    features: ['Dependency scanning for npm, PyPI, Maven, Go modules and 16 more','Automated fix pull requests with one-click merge','License compliance checks against custom policy rules','Container base image recommendations to reduce attack surface','Developer IDE plugins for real-time feedback in VS Code and JetBrains','Organisation-level reporting with risk trend dashboards'],
    useCases: ['SCA / Dependencies', 'Auto Fix PRs', 'License Compliance', 'IDE Security'],
    website: 'snyk.io',
  },
  {
    id: 6, name: 'Checkmarx', icon: Lock, status: 'live' as const, energy: 20, relatedIds: [5],
    desc: 'Enterprise-scale AST management with centralized compliance dashboards.',
    color: '#d97706', gradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
    tagline: 'Enterprise SAST and compliance at the speed of DevOps.',
    longDesc: 'Checkmarx One is the industry-leading application security testing platform for enterprise teams, trusted by 40% of the Fortune 100. It combines SAST, SCA, IaC security, and API security into a single correlated engine that eliminates duplicate findings and prioritizes what truly matters. BugAudit Engine integrates Checkmarx into your existing pipeline, feeding its results into your unified compliance and risk dashboard alongside all other engines.',
    stats: [{ label: 'Fortune 100 Customers', value: '40%' },{ label: 'Languages', value: '35+' },{ label: 'Compliance Frameworks', value: 'PCI, SOC2, ISO' },{ label: 'AST Capabilities', value: 'SAST+SCA+IaC+API' }],
    features: ['Proprietary data-flow analysis to trace taint from source to sink','Correlated results engine eliminates duplicate cross-engine findings','Built-in compliance reporting for PCI-DSS, SOC 2 and ISO 27001','API security testing including REST, GraphQL and gRPC','Incremental scanning — only re-scan changed code paths','RBAC-based workspace with audit logs for regulated industries'],
    useCases: ['Enterprise SAST', 'Compliance Reporting', 'API Security', 'Taint Analysis'],
    website: 'checkmarx.com',
  },
];

// ─── Engine Detail Card (expanded inline) ─────────────────────────────────────
function EngineExpandedCard({ engine, onBack }: { engine: typeof engineData[0]; onBack: () => void }) {
  const Icon = engine.icon;
  const isSonarQube = engine.id === 1;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 20, overflow: 'hidden', boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}>
      <div style={{ height: 4, background: engine.gradient }} />
      <div style={{ padding: '20px 24px', borderBottom: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ 
            width: 52, 
            height: 52, 
            borderRadius: 14, 
            background: 'white', 
            border: `1px solid ${T.border}`, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            flexShrink: 0, 
            overflow: 'hidden', 
            boxShadow: `0 4px 16px ${engine.color}30`,
            padding: isSonarQube ? 4 : 0
          }}>
            {isSonarQube ? (
              <img src={SONARQUBE_LOGO} alt={engine.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : ENGINE_LOGOS[engine.id] ? (
              <img src={ENGINE_LOGOS[engine.id]} alt={engine.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 6 }} />
            ) : (
              <Icon size={22} color="white" />
            )}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: T.text, fontFamily: "'Sora', sans-serif" }}>{engine.name}</h3>
              <span style={{ fontSize: 10, fontWeight: 600, padding: '3px 9px', borderRadius: 20, background: '#dcfce7', color: '#16a34a', fontFamily: "'Manrope', sans-serif" }}>● Live</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.82rem', color: T.muted, fontStyle: 'italic', fontFamily: "'Manrope', sans-serif" }}>{engine.tagline}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {engine.useCases.map((uc, i) => (<span key={i} style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: `${engine.color}12`, color: engine.color, border: `1px solid ${engine.color}30`, fontFamily: "'Manrope', sans-serif" }}>{uc}</span>))}
          </div>
          <button onClick={onBack} style={{ marginLeft: 8, width: 32, height: 32, borderRadius: 8, border: `1px solid ${T.border}`, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: T.muted }}>
            <X size={14} />
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0 }}>
        <div style={{ padding: '20px 22px', borderRight: `1px solid ${T.border}` }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12, fontFamily: "'Manrope', sans-serif" }}>Overview</div>
          <p style={{ color: T.muted, fontSize: '0.8rem', lineHeight: 1.75, margin: '0 0 16px', fontFamily: "'Manrope', sans-serif" }}>{engine.longDesc}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {engine.stats.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                style={{ background: '#f9fafb', border: `1px solid ${T.border}`, borderRadius: 10, padding: '10px 12px' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: engine.color, fontFamily: "'Sora', sans-serif" }}>{s.value}</div>
                <div style={{ fontSize: 10, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: 2, fontFamily: "'Manrope', sans-serif" }}>{s.label}</div>
              </motion.div>
            ))}
          </div>
          <div style={{ marginTop: 16, background: '#f9fafb', borderRadius: 10, padding: '10px 12px', border: `1px solid ${T.border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: T.muted, marginBottom: 5, fontFamily: "'Manrope', sans-serif" }}>
              <span>Engine Readiness</span>
              <span style={{ fontWeight: 700, color: engine.color }}>{engine.energy}%</span>
            </div>
            <div style={{ height: 5, background: T.border, borderRadius: 3, overflow: 'hidden' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${engine.energy}%` }} transition={{ duration: 1, delay: 0.3 }} style={{ height: '100%', background: engine.gradient, borderRadius: 3 }} />
            </div>
          </div>
        </div>
        <div style={{ padding: '20px 22px', borderRight: `1px solid ${T.border}` }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12, fontFamily: "'Manrope', sans-serif" }}>Capabilities</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {engine.features.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.06 }}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 10px', background: `${engine.color}08`, border: `1px solid ${engine.color}18`, borderRadius: 8 }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: engine.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1, fontSize: 8, color: 'white', fontWeight: 700 }}>✓</span>
                <span style={{ fontSize: '0.75rem', color: T.muted, lineHeight: 1.5, fontFamily: "'Manrope', sans-serif" }}>{f}</span>
              </motion.div>
            ))}
          </div>
        </div>
        <div style={{ padding: '20px 22px' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12, fontFamily: "'Manrope', sans-serif" }}>Details</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 1, background: T.border, borderRadius: 10, overflow: 'hidden', marginBottom: 16 }}>
            {[{ label: 'Status', val: 'Fully Operational' },{ label: 'Website', val: engine.website },{ label: 'Engine ID', val: `engine/${engine.id.toString().padStart(2,'0')}` }].map(r => (
              <div key={r.label} style={{ background: 'white', padding: '10px 14px' }}>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: T.mutedLight, marginBottom: 3, fontFamily: "'Manrope', sans-serif", fontWeight: 600 }}>{r.label}</div>
                <div style={{ fontSize: 13, color: T.text, fontFamily: "'Manrope', sans-serif", fontWeight: 500 }}>{r.val}</div>
              </div>
            ))}
          </div>
          {engine.relatedIds.length > 0 && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, fontFamily: "'Manrope', sans-serif" }}>Works best with</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {engine.relatedIds.map(rid => { const rel = engineData.find(e => e.id === rid); if (!rel) return null; const RelIcon = rel.icon; return (<div key={rid} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'white', border: `1px solid ${T.border}`, borderRadius: 8 }}><RelIcon size={12} color={T.muted} /><span style={{ fontSize: '0.78rem', color: T.muted, fontFamily: "'Manrope', sans-serif" }}>{rel.name}</span></div>); })}
              </div>
            </div>
          )}
          <div style={{ marginTop: 16 }}>
            <button style={{ width: '100%', padding: '10px 0', borderRadius: 10, fontWeight: 600, fontSize: 13, background: '#111827', color: 'white', border: 'none', cursor: 'pointer', fontFamily: "'Manrope', sans-serif" }}>
              Run a Scan →
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Orbital Carousel ─────────────────────────────────────────────────────────
function OrbitalCarousel() {
  const [rotation, setRotation] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [zoomingId, setZoomingId] = useState<number | null>(null);
  const selected = selectedId !== null ? engineData.find(e => e.id === selectedId) ?? null : null;

  useEffect(() => {
    if (!autoRotate) return;
    const t = setInterval(() => setRotation(r => (r + 0.25) % 360), 50);
    return () => clearInterval(t);
  }, [autoRotate]);

  const calcPos = (index: number) => {
    const angle = ((index / engineData.length) * 360 + rotation - 90) % 360;
    const rad = (angle * Math.PI) / 180;
    const radius = 180;
    return { x: radius * Math.cos(rad), y: radius * Math.sin(rad) };
  };

  const handleSelect = (item: typeof engineData[0]) => {
    if (selectedId === item.id || zoomingId === item.id) return;
    setAutoRotate(false);
    setZoomingId(item.id);
    setTimeout(() => { setZoomingId(null); setSelectedId(item.id); }, 500);
  };

  const handleBack = () => { setSelectedId(null); setAutoRotate(true); };

  return (
    <div style={{ width: '100%' }}>
      <AnimatePresence mode="wait">
        {selected ? (
          <EngineExpandedCard key={`exp-${selected.id}`} engine={selected} onBack={handleBack} />
        ) : (
          <motion.div key="orbital" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 20, overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.09), 0 2px 8px rgba(0,0,0,0.05)', width: '100%', height: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <div style={{ position: 'absolute', width: 360, height: 360, borderRadius: '50%', border: `1px solid ${T.border}`, pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', width: 240, height: 240, borderRadius: '50%', border: `1px dashed #e5e7eb`, pointerEvents: 'none' }} />
            {/* ── Fixed: Command is now imported ── */}
            <div style={{ position: 'absolute', zIndex: 10 }}>
              <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 2.5 }}
                style={{ width: 56, height: 56, borderRadius: '50%', background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(17,24,39,0.3)' }}>
                <Command size={22} color="white" />
              </motion.div>
            </div>
            {engineData.map((item, index) => {
              const pos = calcPos(index);
              const Icon = item.icon;
              const isZooming = zoomingId === item.id;
              const otherZooming = zoomingId !== null && zoomingId !== item.id;
              const isSonarQube = item.id === 1;
              return (
                <div key={item.id}
                  style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(calc(${pos.x}px - 24px), calc(${pos.y}px - 24px))`, zIndex: isZooming ? 999 : 10, opacity: otherZooming ? 0.2 : 1, cursor: zoomingId ? 'default' : 'pointer', transition: 'opacity 0.3s', pointerEvents: zoomingId ? 'none' : 'auto' }}
                  onClick={() => handleSelect(item)}>
                  <motion.div
                    animate={isZooming ? { scale: [1, 1.6, 4, 12], opacity: [1, 1, 0.8, 0] } : { boxShadow: [`0 0 0px ${item.color}00`, `0 0 16px ${item.color}60`, `0 0 0px ${item.color}00`] }}
                    transition={isZooming ? { duration: 0.5, ease: [0.4, 0, 0.2, 1] } : { repeat: Infinity, duration: 2.5, delay: index * 0.4 }}
                    whileHover={zoomingId ? {} : { scale: 1.2, y: -3, boxShadow: `0 8px 24px ${item.color}40` }}
                    whileTap={zoomingId ? {} : { scale: 0.9 }}
                    style={{ 
                      width: 48, 
                      height: 48, 
                      borderRadius: 14, 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      background: 'white', 
                      border: `1px solid ${T.border}`, 
                      overflow: 'hidden', 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      padding: isSonarQube ? 4 : 0
                    }}>
                    {isSonarQube ? (
                      <img src={SONARQUBE_LOGO} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : ENGINE_LOGOS[item.id] ? (
                      <img src={ENGINE_LOGOS[item.id]} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 5 }} />
                    ) : (
                      <Icon size={18} color="white" />
                    )}
                  </motion.div>
                  <div style={{ position: 'absolute', top: 52, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 10, fontWeight: 600, color: T.mutedLight, letterSpacing: '0.06em', textTransform: 'uppercase', pointerEvents: 'none', fontFamily: "'Manrope', sans-serif", opacity: otherZooming ? 0 : 1, transition: 'opacity 0.3s' }}>{item.name}</div>
                  <div style={{ position: 'absolute', top: 64, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: 9, fontWeight: 600, padding: '2px 7px', borderRadius: 20, background: '#dcfce7', color: '#16a34a', fontFamily: "'Manrope', sans-serif" }}>● Live</span>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Feature Card ─────────────────────────────────────────────────────────────
const FEATURES = [
  { title: 'CLI-First Design', desc: 'Every action is keyboard-accessible and scriptable.', icon: Terminal, color: '#2563eb' },
  { title: 'Real-time Telemetry', desc: 'Streaming logs, live diffs, instant error surfacing — no refresh needed.', icon: Activity, color: '#16a34a' },
  { title: 'API-First Architecture', desc: 'Webhooks, REST & GraphQL. Plug into your CI/CD in minutes.', icon: Cpu, color: '#7c3aed' },
  { title: 'Multi-Engine Support', desc: 'SonarQube, JMeter, Trivy and more — one unified dashboard.', icon: Database, color: '#d97706' },
  { title: 'Zero-Config Cloud', desc: 'Spin up a full audit environment in seconds. No YAML, no infra work.', icon: Globe, color: '#0891b2' },
  { title: 'Smart Alerting', desc: 'Get notified on critical findings via Slack, email, or webhook.', icon: Bell, color: '#dc2626' },
  { title: 'Role-Based Access', desc: 'Multi-user RBAC with workspace management.', icon: Key, color: '#059669' },
  { title: 'Deep Analytics', desc: 'Trend graphs, heatmaps and vulnerability lifecycle dashboards.', icon: BarChart2, color: '#2563eb' },
  { title: 'Git Integration', desc: 'Auto-scan on every PR. Block merges on critical issues.', icon: GitBranch, color: '#16a34a' },
  { title: 'Custom Rule Engine', desc: 'Write your own audit rules. Full control over what gets flagged.', icon: Settings, color: '#6b7280' },
];

function FeatureCard({ title, desc, icon: Icon, color }: { title: string; desc: string; icon: React.ElementType; color: string; index: number }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -4 }}
      style={{ background: 'white', border: `1px solid ${hovered ? color + '55' : T.border}`, borderRadius: 16, padding: '20px 22px', position: 'relative', overflow: 'hidden', cursor: 'default', transition: 'border-color 0.2s', boxShadow: hovered ? `0 12px 36px ${color}18, 0 2px 8px rgba(0,0,0,0.06)` : '0 1px 4px rgba(0,0,0,0.05)' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: color, borderRadius: '16px 16px 0 0' }} />
      <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14, transition: 'background 0.2s', ...(hovered ? { background: `${color}22` } : {}) }}>
        <Icon size={18} color={color} />
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 6, fontFamily: "'Sora', sans-serif" }}>{title}</div>
      <p style={{ fontSize: 12, color: T.muted, lineHeight: 1.65, margin: 0, fontFamily: "'Manrope', sans-serif" }}>{desc}</p>
    </motion.div>
  );
}

// ─── Section Heading ──────────────────────────────────────────────────────────
function SectionHead({ tag, title, sub }: { tag: string; title: string; sub?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: '3rem' }}>
      <span style={{ display: 'inline-block', fontSize: 11, fontWeight: 600, color: T.primary, background: '#eff6ff', border: '1px solid #bfdbfe', padding: '4px 14px', borderRadius: 20, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14, fontFamily: "'Manrope', sans-serif" }}>{tag}</span>
      <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontWeight: 800, letterSpacing: '-0.03em', margin: '0 0 0.75rem', color: T.text, fontFamily: "'Sora', sans-serif" }}>{title}</h2>
      {sub && <p style={{ color: T.muted, fontSize: '1rem', margin: 0, fontFamily: "'Manrope', sans-serif" }}>{sub}</p>}
    </motion.div>
  );
}

// ─── Pricing Modal ────────────────────────────────────────────────────────────
function PricingModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [isYearly, setIsYearly] = useState(false);
  const [activeTab, setActiveTab] = useState<'plans' | 'credits'>('plans');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const plans = [
    {
      name: 'Starter',
      monthlyPrice: 19, yearlyPrice: 15,
      accent: '#6b7280',
      badge: null as string | null,
      desc: 'Perfect for solo developers running targeted security audits.',
      users: '1 seat',
      scanCredits: '500 scan credits / mo',
      scans: '20 scans / mo',
      features: [
        { text: '20 scans per month', ok: true },
        { text: 'SonarQube & JMeter engines', ok: true },
        { text: '90-day report retention', ok: true },
        { text: 'Basic vulnerability detection', ok: true },
        { text: 'Email scan notifications', ok: true },
        { text: 'API access (500 req/day)', ok: true },
        { text: 'Web dashboard access', ok: true },
        { text: 'All 6 scanning engines', ok: false },
        { text: 'CI/CD pipeline integration', ok: false },
        { text: 'Slack & webhook alerts', ok: false },
      ],
      cta: 'Get Started',
    },
    {
      name: 'Pro',
      monthlyPrice: 49, yearlyPrice: 39,
      accent: '#2563eb',
      badge: null as string | null,
      desc: 'For professional developers needing full engine access and automation.',
      users: 'Up to 3 seats',
      scanCredits: '2,000 scan credits / mo',
      scans: 'Unlimited scans',
      features: [
        { text: 'Unlimited scans', ok: true },
        { text: 'All 6 scanning engines', ok: true },
        { text: '1-year report retention', ok: true },
        { text: 'Advanced vulnerability detection', ok: true },
        { text: 'Slack & webhook alerts', ok: true },
        { text: 'CI/CD pipeline integration', ok: true },
        { text: 'API access (10k req/day)', ok: true },
        { text: 'Priority email support', ok: true },
        { text: 'Custom scan rules', ok: false },
        { text: 'Dedicated infrastructure', ok: false },
      ],
      cta: 'Start Pro',
    },
    {
      name: 'Team',
      monthlyPrice: 129, yearlyPrice: 99,
      accent: '#2563eb',
      badge: 'Most Popular' as string | null,
      desc: 'For engineering teams needing shared dashboards and deep scanning.',
      users: 'Up to 15 seats',
      scanCredits: '10,000 scan credits / mo',
      scans: 'Unlimited scans',
      features: [
        { text: 'Unlimited scans', ok: true },
        { text: 'All 6 scanning engines', ok: true },
        { text: '2-year report retention', ok: true },
        { text: 'Advanced vulnerability detection', ok: true },
        { text: 'Slack & webhook alerts', ok: true },
        { text: 'CI/CD pipeline integration', ok: true },
        { text: 'API access (100k req/day)', ok: true },
        { text: 'Shared team dashboard', ok: true },
        { text: 'Priority chat & email support', ok: true },
        { text: 'Custom scan rules', ok: true },
      ],
      cta: 'Start Team',
    },
    {
      name: 'Enterprise',
      monthlyPrice: 399, yearlyPrice: 319,
      accent: '#7c3aed',
      badge: null as string | null,
      desc: 'For large orgs needing dedicated infra, custom SLA, and volume scan credits.',
      users: 'Unlimited seats',
      scanCredits: 'Custom scan credits',
      scans: 'Unlimited scans',
      features: [
        { text: 'Unlimited scans', ok: true },
        { text: 'All 6 scanning engines', ok: true },
        { text: 'Unlimited report retention', ok: true },
        { text: 'Dedicated scan infrastructure', ok: true },
        { text: 'Unlimited API access', ok: true },
        { text: 'Custom scan rules & schedules', ok: true },
        { text: 'Dedicated onboarding & SLA', ok: true },
        { text: 'SSO / SAML & audit logs', ok: true },
        { text: 'Custom integrations', ok: true },
        { text: 'SLA uptime guarantee', ok: true },
      ],
      cta: 'Contact Sales',
    },
  ];

  const creditPacks = [
    { credits: 500, price: 4, per: '$0.008 / credit', color: '#6b7280', label: 'Micro' },
    { credits: 2000, price: 14, per: '$0.007 / credit', color: '#2563eb', label: 'Standard', popular: true },
    { credits: 6000, price: 36, per: '$0.006 / credit', color: '#16a34a', label: 'Growth' },
    { credits: 15000, price: 75, per: '$0.005 / credit', color: '#7c3aed', label: 'Scale', best: true },
  ];

  const creditUses = [
    { action: 'Standard repo scan', cost: 1, icon: Shield },
    { action: 'Deep scan (all 6 engines)', cost: 5, icon: Activity },
    { action: 'PR auto-trigger scan', cost: 1, icon: GitBranch },
    { action: 'Full re-scan of codebase', cost: 10, icon: Code2 },
    { action: 'Scheduled nightly scan', cost: 2, icon: Bell },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{`
        .pr-scroll::-webkit-scrollbar{width:4px}
        .pr-scroll::-webkit-scrollbar-thumb{background:#e5e7eb;border-radius:3px}
        .pr-cta-btn{transition:all 0.18s}
        .pr-cta-btn:hover{opacity:0.85;transform:translateY(-1px)}
        .pr-tab-on{background:white!important;color:#111827!important;box-shadow:0 1px 4px rgba(0,0,0,0.10)!important}
      `}</style>
      <motion.div initial={{ opacity: 0, scale: 0.97, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 20 }}
        transition={{ type: 'spring', stiffness: 340, damping: 32 }}
        style={{ background: '#f8fafc', border: `1px solid ${T.border}`, borderRadius: 24, width: '100%', maxWidth: 1120, maxHeight: '93vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.16)' }}>

        {/* ── Header ── */}
        <div style={{ background: 'white', borderBottom: `1px solid ${T.border}`, padding: '18px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', color: T.text, fontFamily: "'Sora', sans-serif", letterSpacing: '-0.02em' }}>Simple, transparent pricing</div>
            <div style={{ fontSize: 12.5, color: T.muted, fontFamily: "'Manrope', sans-serif" }}>Start free · Scale as you grow · No surprise bills</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Tab pills */}
            <div style={{ display: 'flex', background: '#f3f4f6', border: `1px solid ${T.border}`, borderRadius: 10, padding: 3, gap: 2 }}>
              {(['plans', 'credits'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={activeTab === tab ? 'pr-tab-on' : ''}
                  style={{ padding: '6px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: "'Manrope', sans-serif", background: 'transparent', color: activeTab === tab ? '#111827' : T.muted, transition: 'all 0.15s' }}>
                  {tab === 'plans' ? 'Plans' : 'Scan Credits'}
                </button>
              ))}
            </div>
            {/* Billing toggle — only on plans tab */}
            {activeTab === 'plans' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: '#f3f4f6', border: `1px solid ${T.border}`, borderRadius: 20, padding: '5px 14px' }}>
                <span style={{ fontSize: '0.73rem', color: !isYearly ? T.text : T.mutedLight, fontWeight: !isYearly ? 700 : 400, fontFamily: "'Manrope', sans-serif" }}>Monthly</span>
                <div onClick={() => setIsYearly(y => !y)} style={{ width: 32, height: 17, borderRadius: 17, background: isYearly ? '#2563eb' : '#d1d5db', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                  <div style={{ position: 'absolute', top: 2, left: isYearly ? 15 : 2, width: 13, height: 13, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.25)' }} />
                </div>
                <span style={{ fontSize: '0.73rem', color: isYearly ? T.text : T.mutedLight, fontWeight: isYearly ? 700 : 400, fontFamily: "'Manrope', sans-serif" }}>Annual</span>
                {isYearly && <span style={{ fontSize: 9, background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: 20, fontWeight: 700, fontFamily: "'Manrope', sans-serif" }}>–20%</span>}
              </div>
            )}
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${T.border}`, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: T.muted, flexShrink: 0 }}>
              <X size={14} />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="pr-scroll" style={{ overflowY: 'auto', padding: '22px 28px 28px', flex: 1 }}>

          {/* ── PLANS TAB ── */}
          {activeTab === 'plans' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Plan cards — header row (name + price + pills + CTA all same height) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
                {plans.map(plan => (
                  <motion.div key={plan.name}
                    whileHover={{ y: -4, boxShadow: `0 16px 48px ${plan.accent}18` }}
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    style={{
                      background: 'white',
                      border: `1.5px solid ${plan.badge ? plan.accent + '55' : T.border}`,
                      borderRadius: 18,
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: plan.badge ? `0 6px 28px ${plan.accent}14` : '0 2px 8px rgba(0,0,0,0.05)',
                      position: 'relative',
                    }}>
                    {/* Accent top stripe */}
                    <div style={{ height: 3, background: plan.accent, borderRadius: '18px 18px 0 0', flexShrink: 0 }} />

                    {/* Badge */}
                    {plan.badge && (
                      <div style={{ position: 'absolute', top: 14, right: 14, background: plan.accent, color: 'white', fontSize: 9, fontWeight: 700, padding: '3px 10px', borderRadius: 20, fontFamily: "'Manrope', sans-serif", letterSpacing: '0.07em', textTransform: 'uppercase' }}>
                        {plan.badge}
                      </div>
                    )}

                    {/* Plan name + price */}
                    <div style={{ padding: '18px 20px 14px' }}>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: plan.accent, fontFamily: "'Manrope', sans-serif", letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>{plan.name}</div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                        <span style={{ fontSize: '2.1rem', fontWeight: 800, color: T.text, fontFamily: "'Sora', sans-serif", letterSpacing: '-0.04em', lineHeight: 1 }}>${isYearly ? plan.yearlyPrice : plan.monthlyPrice}</span>
                        <span style={{ fontSize: 12, color: T.mutedLight, fontFamily: "'Manrope', sans-serif" }}>/mo</span>
                      </div>
                      {isYearly
                        ? <div style={{ fontSize: 10, color: '#16a34a', fontFamily: 'monospace', marginTop: 3 }}>billed ${plan.yearlyPrice * 12}/yr</div>
                        : <div style={{ fontSize: 10, color: 'transparent', fontFamily: 'monospace', marginTop: 3 }}>—</div>
                      }
                      <p style={{ color: T.muted, fontSize: 11.5, lineHeight: 1.55, margin: '8px 0 0', fontFamily: "'Manrope', sans-serif" }}>{plan.desc}</p>
                    </div>

                    {/* Info pills */}
                    <div style={{ padding: '0 20px 14px', display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {[
                        { label: plan.users, Icon: Users },
                        { label: plan.scans, Icon: Shield },
                        { label: plan.scanCredits, Icon: Zap },
                      ].map(({ label, Icon }) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7, background: '#f8fafc', border: `1px solid ${T.border}`, borderRadius: 8, padding: '6px 10px' }}>
                          <Icon size={11} color={plan.accent} />
                          <span style={{ fontSize: 11.5, fontWeight: 600, color: T.text, fontFamily: "'Manrope', sans-serif" }}>{label}</span>
                        </div>
                      ))}
                    </div>

                    {/* CTA — same level across all cards */}
                    <div style={{ padding: '0 20px 18px', marginTop: 'auto' }}>
                      <button onClick={() => { onClose(); if (plan.name !== 'Enterprise') navigate('/dashboard'); }}
                        className="pr-cta-btn"
                        style={{
                          width: '100%', padding: '11px 0', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer',
                          border: `1.5px solid ${plan.badge ? plan.accent : plan.accent + '80'}`,
                          background: plan.badge ? plan.accent : 'transparent',
                          color: plan.badge ? 'white' : plan.accent,
                          fontFamily: "'Manrope', sans-serif",
                          letterSpacing: '0.01em',
                        }}>
                        {plan.cta}
                      </button>
                    </div>

                    {/* Divider + features */}
                    <div style={{ borderTop: `1px solid ${T.border}`, padding: '14px 20px 20px', flex: 1 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10, fontFamily: "'Manrope', sans-serif" }}>What's included</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                        {plan.features.map((f, j) => (
                          <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                            <span style={{ fontSize: 11, marginTop: 1.5, flexShrink: 0, fontWeight: 700, color: f.ok ? plan.accent : '#d1d5db' }}>{f.ok ? '✓' : '✗'}</span>
                            <span style={{ fontSize: 11.5, lineHeight: 1.5, fontFamily: "'Manrope', sans-serif", color: f.ok ? T.muted : T.mutedLight, textDecoration: f.ok ? 'none' : 'line-through' }}>{f.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Footer trust row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'white', border: `1px solid ${T.border}`, borderRadius: 12, padding: '12px 20px' }}>
                <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                  {[{ Icon: Shield, text: '14-day free trial on all plans' }, { Icon: Lock, text: 'Cancel anytime, no lock-in' }, { Icon: Zap, text: 'No setup or hidden fees' }].map(({ Icon, text }) => (
                    <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Icon size={12} color={T.mutedLight} />
                      <span style={{ fontSize: 11.5, color: T.muted, fontFamily: "'Manrope', sans-serif" }}>{text}</span>
                    </div>
                  ))}
                </div>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: T.primary, cursor: 'pointer', fontSize: 12, fontFamily: "'Manrope', sans-serif", fontWeight: 600, padding: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                  Talk to sales <ArrowRight size={12} />
                </button>
              </div>
            </div>
          )}

          {/* ── CREDITS TAB ── */}
          {activeTab === 'credits' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Intro banner */}
              <div style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 16, padding: '18px 22px', display: 'flex', alignItems: 'flex-start', gap: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#2563eb,#0891b2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Zap size={17} color="white" />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: T.text, fontFamily: "'Sora', sans-serif", marginBottom: 4 }}>Scan Credits — pay only for what you scan</div>
                  <div style={{ fontSize: 12.5, color: T.muted, lineHeight: 1.7, fontFamily: "'Manrope', sans-serif", maxWidth: 660 }}>
                    Every plan includes a monthly credit allowance. Each scan deducts credits based on scan depth. Need more capacity? Top up anytime with one-time credit packs that never expire.
                  </div>
                </div>
              </div>

              {/* Top-up packs */}
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10, fontFamily: "'Manrope', sans-serif" }}>Top-up Scan Credit Packs</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                  {creditPacks.map(pack => (
                    <motion.div key={pack.label} whileHover={{ y: -3 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                      style={{ background: 'white', border: `1.5px solid ${pack.best ? pack.color + '55' : T.border}`, borderRadius: 16, overflow: 'hidden', position: 'relative', boxShadow: pack.best ? `0 6px 24px ${pack.color}18` : '0 2px 6px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ height: 3, background: pack.color, flexShrink: 0 }} />
                      {(pack.popular || pack.best) && (
                        <div style={{ position: 'absolute', top: 12, right: 12, background: pack.color, color: 'white', fontSize: 8, fontWeight: 700, padding: '3px 9px', borderRadius: 20, fontFamily: "'Manrope', sans-serif", textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          {pack.best ? 'Best value' : 'Popular'}
                        </div>
                      )}
                      <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: pack.color, textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: "'Manrope', sans-serif", marginBottom: 8 }}>{pack.label}</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 3, marginBottom: 3 }}>
                          <span style={{ fontSize: '1.75rem', fontWeight: 800, color: T.text, fontFamily: "'Sora', sans-serif", letterSpacing: '-0.04em', lineHeight: 1 }}>${pack.price}</span>
                          <span style={{ fontSize: 11, color: T.mutedLight, fontFamily: "'Manrope', sans-serif" }}>one-time</span>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'Manrope', sans-serif", marginBottom: 2 }}>{pack.credits.toLocaleString()} scan credits</div>
                        <div style={{ fontSize: 10, color: T.mutedLight, fontFamily: 'monospace', marginBottom: 14 }}>{pack.per}</div>
                        <button className="pr-cta-btn" style={{ marginTop: 'auto', width: '100%', padding: '9px 0', borderRadius: 9, fontWeight: 600, fontSize: 12, cursor: 'pointer', border: `1.5px solid ${pack.color}`, background: 'transparent', color: pack.color, fontFamily: "'Manrope', sans-serif" }}>
                          Buy Pack
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Two-col: credit cost table + plan allowances */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {/* Credit cost per scan type */}
                <div style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
                  <div style={{ padding: '13px 18px', borderBottom: `1px solid ${T.border}`, background: '#f9fafb' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'Sora', sans-serif" }}>Credits Per Scan Type</div>
                    <div style={{ fontSize: 11, color: T.muted, fontFamily: "'Manrope', sans-serif", marginTop: 2 }}>How many credits each scan type consumes</div>
                  </div>
                  <div style={{ padding: '4px 0' }}>
                    {creditUses.map((u, i) => {
                      const Icon = u.icon;
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 18px', borderBottom: i < creditUses.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 8, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <Icon size={13} color={T.muted} />
                            </div>
                            <span style={{ fontSize: 12, color: T.muted, fontFamily: "'Manrope', sans-serif" }}>{u.action}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#fefce8', border: '1px solid #fef08a', borderRadius: 7, padding: '3px 9px' }}>
                            <Zap size={10} color='#ca8a04' />
                            <span style={{ fontSize: 12, fontWeight: 700, color: '#92400e', fontFamily: 'monospace' }}>{u.cost}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Monthly allowances per plan */}
                <div style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
                  <div style={{ padding: '13px 18px', borderBottom: `1px solid ${T.border}`, background: '#f9fafb' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'Sora', sans-serif" }}>Monthly Allowances by Plan</div>
                    <div style={{ fontSize: 11, color: T.muted, fontFamily: "'Manrope', sans-serif", marginTop: 2 }}>Scan credits included in each subscription</div>
                  </div>
                  <div style={{ padding: '8px 0' }}>
                    {[
                      { plan: 'Starter', credits: 500, color: '#6b7280', pct: 8 },
                      { plan: 'Pro', credits: 2000, color: '#2563eb', pct: 26 },
                      { plan: 'Team', credits: 10000, color: '#16a34a', pct: 68 },
                      { plan: 'Enterprise', credits: 'Custom', color: '#7c3aed', pct: 100 },
                    ].map((row, i) => (
                      <div key={i} style={{ padding: '10px 18px', borderBottom: i < 3 ? `1px solid ${T.border}` : 'none' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: T.text, fontFamily: "'Manrope', sans-serif" }}>{row.plan}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: row.color, fontFamily: 'monospace' }}>{typeof row.credits === 'number' ? row.credits.toLocaleString() : row.credits}</span>
                        </div>
                        {typeof row.credits === 'number' && (
                          <div style={{ height: 5, background: '#f3f4f6', borderRadius: 5, overflow: 'hidden' }}>
                            <motion.div initial={{ width: 0 }} animate={{ width: `${row.pct}%` }} transition={{ duration: 0.9, delay: i * 0.12 }}
                              style={{ height: '100%', background: row.color, borderRadius: 5 }} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Expiry note */}
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertTriangle size={13} color="#d97706" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 11.5, color: '#92400e', fontFamily: "'Manrope', sans-serif", lineHeight: 1.6 }}>
                  Credits on monthly plans expire at end of billing cycle. On annual plans, unused credits roll over for up to 12 months. Purchased top-up packs <strong>never expire</strong>.
                </span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Landing ──────────────────────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate();
  const [showTC, setShowTC] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref });
  const heroOp = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroSc = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  const goLogin = () => navigate('/login');

  const inner: React.CSSProperties = { maxWidth: 1320, margin: '0 auto', padding: '0 32px', boxSizing: 'border-box' };

  return (
    <div ref={ref} style={{ background: '#f3f4f6', color: T.text, minHeight: '100vh', width: '100%', overflowX: 'hidden', fontFamily: "'Manrope', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
      `}</style>

      <AnimatePresence>{showTC && <TCModal onClose={() => setShowTC(false)} />}</AnimatePresence>
      <AnimatePresence>{showPricing && <PricingModal onClose={() => setShowPricing(false)} />}</AnimatePresence>

      {/* Docs Modal */}
      <AnimatePresence>
        {showDocs && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
            onClick={e => { if (e.target === e.currentTarget) setShowDocs(false); }}>
            <motion.div initial={{ opacity: 0, scale: 0.96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 20, width: '100%', maxWidth: 760, maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: `1px solid ${T.border}`, flexShrink: 0, background: '#f9fafb' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={16} color="#16a34a" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: T.text, fontFamily: "'Sora', sans-serif" }}>Documentation</div>
                    <div style={{ fontSize: 11, color: T.mutedLight, fontFamily: 'monospace' }}>BugAudit Engine · v3.0</div>
                  </div>
                </div>
                <button onClick={() => setShowDocs(false)} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${T.border}`, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: T.muted }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ overflowY: 'auto', padding: '24px 32px', flex: 1 }}>
                {[
                  { icon: '🚀', title: 'Quick Start', desc: 'Get BugAudit Engine running in under 5 minutes.', items: ['Sign up for a free account at bugaudit.io','Connect your GitHub, GitLab, or Bitbucket account via OAuth','Select a repository to scan from your Dashboard','Choose your engines (SonarQube, JMeter, etc.) and click "Run Scan"','View your vulnerability report in the Dashboard'] },
                  { icon: '⚙️', title: 'Engine Configuration', desc: 'How to configure each scanning engine.', items: ['SonarQube — set quality gate thresholds and language rules in Settings → Engines → SonarQube','Apache JMeter — upload a .jmx test plan or use our visual builder to define load test parameters','OWASP ZAP — set target URL, scan policy, and authentication type (coming soon)','Trivy — select container image or filesystem scan mode and severity filters (coming soon)'] },
                  { icon: '🔗', title: 'Integrations', desc: 'Connect BugAudit to your existing workflow.', items: ['GitHub / GitLab / Bitbucket — auto-scan on every pull request via OAuth integration','Slack — receive real-time alerts for critical findings in your chosen channel','Webhook — POST scan results to any endpoint in your CI/CD pipeline','API — use our REST API at api.bugaudit.io/v1 with your API token'] },
                  { icon: '📊', title: 'Reading Reports', desc: 'Understanding your scan results.', items: ['Critical — requires immediate attention; potential for full system compromise','High — significant risk; patch within 24–72 hours','Medium — moderate risk; schedule fix in next sprint','Low — minor issue; address when convenient','Informational — best practice suggestions with no direct security impact'] },
                  { icon: '🔐', title: 'API Reference', desc: 'Programmatic access to BugAudit Engine.', items: ['POST /v1/scan — trigger a new scan for a given repository or URL','GET /v1/scan/{id} — retrieve scan status and results by scan ID','GET /v1/engines — list all available engines and their current status','GET /v1/reports — list all reports in your workspace with filters','All requests require Authorization: Bearer <YOUR_API_TOKEN> header'] },
                ].map((section, i) => (
                  <div key={i} style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: `1px solid ${T.border}` }}>
                      <span style={{ fontSize: '1.2rem' }}>{section.icon}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem', color: T.text, fontFamily: "'Sora', sans-serif" }}>{section.title}</div>
                        <div style={{ fontSize: '0.8rem', color: T.muted, fontFamily: "'Manrope', sans-serif" }}>{section.desc}</div>
                      </div>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      {section.items.map((item, j) => (<li key={j} style={{ color: T.muted, fontSize: '0.875rem', lineHeight: 1.7, fontFamily: "'Manrope', sans-serif" }}>{item}</li>))}
                    </ul>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: `1px solid ${T.border}`, padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0, background: '#f9fafb' }}>
                <span style={{ fontSize: '0.8rem', color: T.mutedLight, fontFamily: 'monospace' }}>api.bugaudit.io/v1 · docs v3.0</span>
                <button onClick={() => setShowDocs(false)} style={{ padding: '9px 20px', borderRadius: 10, fontWeight: 600, fontSize: '0.875rem', background: '#111827', color: 'white', border: 'none', cursor: 'pointer', fontFamily: "'Manrope', sans-serif" }}>Got it</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: 'rgba(243,244,246,0.72)', borderBottom: '1px solid rgba(229,231,235,0.6)', backdropFilter: 'blur(24px) saturate(180%)', WebkitBackdropFilter: 'blur(24px) saturate(180%)', boxShadow: '0 1px 0 rgba(0,0,0,0.04), 0 4px 24px rgba(0,0,0,0.06)' }}>
        <div style={{ ...inner, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'white', border: '1.5px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: 3, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
              <BugAuditLogo size={32} />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.02em', color: T.text, fontFamily: "'Sora', sans-serif" }}>BugAudit Engine</span>
          </div>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            {[{ label: 'Engines', href: '#engines' },{ label: 'Features', href: '#features' }].map(l => (
              <a key={l.label} href={l.href} style={{ color: T.muted, textDecoration: 'none', fontSize: 14, fontWeight: 500, transition: 'color 0.15s', fontFamily: "'Manrope', sans-serif" }}
                onMouseEnter={e => (e.currentTarget.style.color = T.text)} onMouseLeave={e => (e.currentTarget.style.color = T.muted)}>{l.label}</a>
            ))}
            <button onClick={() => setShowDocs(true)} style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', fontSize: 14, fontWeight: 500, fontFamily: "'Manrope', sans-serif", transition: 'color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = T.text)} onMouseLeave={e => (e.currentTarget.style.color = T.muted)}>Docs</button>
            <button onClick={() => setShowPricing(true)} style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', fontSize: 14, fontWeight: 500, fontFamily: "'Manrope', sans-serif", transition: 'color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = T.text)} onMouseLeave={e => (e.currentTarget.style.color = T.muted)}>Pricing</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={goLogin} style={{ background: 'none', border: `1px solid ${T.border}`, borderRadius: 10, padding: '8px 16px', color: T.muted, cursor: 'pointer', fontSize: 13, fontWeight: 500, fontFamily: "'Manrope', sans-serif", transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#9ca3af'; e.currentTarget.style.color = T.text; }} onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.muted; }}>Sign In</button>
            <motion.button onClick={() => navigate('/dashboard')}
              whileHover={{ scale: 1.03, boxShadow: '0 4px 18px rgba(37,99,235,0.28)' }} whileTap={{ scale: 0.97 }}
              style={{ padding: '9px 18px', borderRadius: 10, fontWeight: 600, fontSize: 13, background: 'linear-gradient(135deg, #2563eb, #0891b2)', color: 'white', border: 'none', cursor: 'pointer', fontFamily: "'Manrope', sans-serif", boxShadow: '0 2px 10px rgba(37,99,235,0.22)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <LayoutDashboard size={13} /> Dashboard
            </motion.button>
            <MagBtn onClick={goLogin} style={{ padding: '9px 20px', borderRadius: 10, fontWeight: 600, fontSize: 13, background: '#111827', color: 'white', boxShadow: '0 2px 10px rgba(17,24,39,0.18)' }}>
              OAuth Login
            </MagBtn>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <motion.section style={{ paddingTop: '96px', paddingBottom: '64px', position: 'relative', zIndex: 10, opacity: heroOp, scale: heroSc }}>
        <div style={inner}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 20, border: `1px solid #bfdbfe`, background: '#eff6ff', fontSize: 12, width: 'fit-content', color: T.primary, fontWeight: 600, fontFamily: "'Manrope', sans-serif" }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#16a34a', boxShadow: '0 0 6px #16a34a' }} />
                Engine Core v3.0 — Live · 6 Engines · Zero Config
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
                style={{ fontSize: 'clamp(2.8rem, 4.5vw, 4.5rem)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.04em', margin: 0, color: T.text, fontFamily: "'Sora', sans-serif" }}>
                The Kinetic<br />
                <span style={{ color: T.text }}>Code Archive.</span>
              </motion.h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                style={{ color: T.muted, fontSize: '1rem', lineHeight: 1.75, margin: 0, maxWidth: '32rem', fontFamily: "'Manrope', sans-serif" }}>
                Automate your security audits with enterprise-grade scanning engines — SonarQube, Trivy, OWASP ZAP and more. Move beyond simple, one-off scanning into a unified, high-octane developer environment that catches vulnerabilities before they reach production. Built for speed, designed for scale.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {[
                  { icon: Zap, color: '#d97706', text: 'Scan any repo in under 60 seconds — no setup required' },
                  { icon: GitBranch, color: '#6b7280', text: 'Auto-trigger on every pull request via GitHub, GitLab or Bitbucket' },
                  { icon: Shield, color: '#2563eb', text: 'Detect CVEs, misconfigs, injection flaws and supply-chain risks' },
                  { icon: BarChart2, color: '#7c3aed', text: 'Unified dashboard with trend graphs, heatmaps and fix guidance' },
                ].map((item, i) => {
                  const ItemIcon = item.icon;
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <ItemIcon size={15} color={item.color} style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: '0.82rem', color: T.muted, lineHeight: 1.5, fontFamily: "'Manrope', sans-serif" }}>{item.text}</span>
                    </div>
                  );
                })}
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
                style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <MagBtn onClick={() => setShowPricing(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 12, fontWeight: 700, fontSize: '1rem', background: '#111827', color: 'white', boxShadow: '0 4px 20px rgba(17,24,39,0.25)' }}>
                  <Play size={16} fill="currentColor" /> Initialize Audit
                </MagBtn>
                <MagBtn onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 12, fontWeight: 700, fontSize: '1rem', background: 'linear-gradient(135deg, #2563eb, #0891b2)', color: 'white', boxShadow: '0 4px 20px rgba(37,99,235,0.28)' }}>
                  <LayoutDashboard size={16} /> Open Dashboard
                </MagBtn>

              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <HeroStat label="vulns detected" val="124" color={T.primary} />
                <HeroStat label="critical / high" val="!03" color="#dc2626" />
                <HeroStat label="scan engines" val="~06" color="#16a34a" />
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ fontSize: 12, color: T.muted, display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'monospace' }}>
                <span style={{ color: '#16a34a' }}>▶</span> live scan output · last run 2 min ago
              </div>
              <LiveTerminal />
              <div style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 16, padding: '20px 22px', boxShadow: '0 4px 24px rgba(0,0,0,0.09), 0 1px 4px rgba(0,0,0,0.05)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1.25rem', color: T.text, fontFamily: "'Sora', sans-serif" }}>System Status</div>
                {[
                  { label: 'Scan Coverage', val: '94.2%', pct: 94.2, color: '#16a34a' },
                  { label: 'Threats Detected', val: 'Active', pct: 30, color: '#7c3aed' },
                  { label: 'Critical Issues', val: '3 found', pct: 18, color: '#dc2626' },
                  { label: 'Engines Online', val: '2 / 6', pct: 33, color: '#2563eb' },
                ].map(s => (
                  <div key={s.label} style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5, fontFamily: "'Manrope', sans-serif" }}>
                      <span style={{ color: T.muted }}>{s.label}</span>
                      <span style={{ color: s.color, fontWeight: 600 }}>{s.val}</span>
                    </div>
                    <div style={{ height: 5, background: '#f3f4f6', borderRadius: 3, overflow: 'hidden' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${s.pct}%` }} transition={{ duration: 1.4, delay: 0.9 }}
                        style={{ height: '100%', background: s.color, borderRadius: 3 }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* ── ENGINES ── */}
      <section id="engines" style={{ padding: '5rem 0', borderTop: `1px solid ${T.border}`, position: 'relative', zIndex: 10 }}>
        <div style={inner}>
          <SectionHead tag="Engine Repository" title="Engine Repository" sub="Click any node to explore. Connected engines pulse together." />
          <OrbitalCarousel />
          <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: T.mutedLight, fontFamily: "'Manrope', sans-serif" }}>
            click any engine node to expand its details inline
          </div>
        </div>
      </section>

      {/* ── METRICS ── */}
      <section style={{ padding: '4rem 0', borderTop: `1px solid ${T.border}`, background: 'white', position: 'relative', zIndex: 10 }}>
        <div style={inner}>
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {[
              { number: '2,000+', label: 'Active Engineers', Icon: Users, color: '#7c3aed' },
              { number: '500M+', label: 'Vulnerabilities Found', Icon: Shield, color: '#2563eb' },
              { number: '99.9%', label: 'Platform Uptime', Icon: Zap, color: '#d97706' },
              { number: '24/7', label: 'Priority Support', Icon: Bell, color: '#16a34a' },
            ].map((metric, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4, boxShadow: `0 16px 40px ${metric.color}15, 0 4px 12px rgba(0,0,0,0.06)` }}
                style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 16, padding: '24px', textAlign: 'center', cursor: 'default', position: 'relative', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', transition: 'box-shadow 0.2s, transform 0.2s' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: metric.color, borderRadius: '16px 16px 0 0' }} />
                <div style={{ width: 48, height: 48, borderRadius: 14, background: `${metric.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                  <metric.Icon size={22} color={metric.color} />
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: T.text, marginBottom: 4, fontFamily: "'Sora', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>{metric.number}</div>
                <div style={{ fontSize: 13, color: T.muted, fontWeight: 500, fontFamily: "'Manrope', sans-serif" }}>{metric.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" style={{ padding: '5rem 0', borderTop: `1px solid ${T.border}`, position: 'relative', zIndex: 10 }}>
        <div style={inner}>
          <SectionHead tag="Core Features" title="Built for the engineering workflow" sub="Not another SaaS dashboard. A tool that fits inside your dev loop." />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
            {FEATURES.map((f, i) => <FeatureCard key={f.title} {...f} index={i} />)}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: '5rem 0', borderTop: `1px solid ${T.border}`, background: 'white', position: 'relative', zIndex: 10 }}>
        <div style={inner}>
          <SectionHead tag="Social Proof" title="Trusted by security teams" sub="Join thousands of developers shipping secure code faster." />
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {[
              { avatar: 'https://i.pravatar.cc/150?img=11', name: 'Alex Chen', role: 'Security Lead @ TechCorp', quote: 'BugAudit cut our audit time in half. The multi-engine support is a game-changer.' },
              { avatar: 'https://i.pravatar.cc/150?img=47', name: 'Sarah Mitchell', role: 'DevOps Engineer @ StartupXYZ', quote: 'The CI/CD integration was seamless. Caught 3 critical vulnerabilities on day one.' },
              { avatar: 'https://i.pravatar.cc/150?img=68', name: 'David Kumar', role: 'CTO @ SecureFlow', quote: 'Enterprise support is unmatched. Our team productivity has increased 40%.' },
            ].map((testimonial, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5, boxShadow: '0 16px 48px rgba(37,99,235,0.10), 0 4px 12px rgba(0,0,0,0.07)' }}
                style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 16, padding: '22px', position: 'relative', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', cursor: 'default', transition: 'border-color 0.2s, box-shadow 0.2s' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: '#2563eb', borderRadius: '16px 16px 0 0' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: `2px solid ${T.border}` }}>
                    <img src={testimonial.avatar} alt={testimonial.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: T.text, fontSize: 14, fontFamily: "'Sora', sans-serif" }}>{testimonial.name}</div>
                    <div style={{ fontSize: 12, color: T.muted, fontFamily: "'Manrope', sans-serif" }}>{testimonial.role}</div>
                  </div>
                </div>
                <p style={{ color: T.muted, lineHeight: 1.8, margin: '0 0 12px', fontSize: '0.875rem', fontFamily: "'Manrope', sans-serif" }}>"{testimonial.quote}"</p>
                <div style={{ display: 'flex', gap: 2 }}>
                  {[...Array(5)].map((_, i) => <span key={i} style={{ color: '#d97706', fontSize: '0.9rem' }}>★</span>)}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '5rem 0', borderTop: `1px solid ${T.border}`, position: 'relative', zIndex: 10 }}>
        <div style={{ ...inner, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', maxWidth: '44rem', width: '100%' }}>
            <span style={{ display: 'inline-block', fontSize: 11, fontWeight: 600, color: T.primary, background: '#eff6ff', border: '1px solid #bfdbfe', padding: '4px 14px', borderRadius: 20, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: "'Manrope', sans-serif" }}>Get Started</span>
            <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.8rem)', fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: T.text, fontFamily: "'Sora', sans-serif", lineHeight: 1.18 }}>
              Ready to ship{' '}
              <span style={{ color: T.text }}>secure code</span>?
            </h2>
            <p style={{ color: T.muted, margin: 0, fontFamily: "'Manrope', sans-serif" }}>2,000+ engineers run BugAudit in their CI/CD pipeline.</p>
            <div style={{ background: '#111827', border: `1px solid #374151`, borderRadius: 14, padding: '18px 22px', fontFamily: 'monospace', fontSize: 13, textAlign: 'left', width: '100%' }}>
              <div style={{ color: '#6b7280', fontSize: 11, marginBottom: 10 }}># quick start</div>
              {[['npm install', '-g @bugaudit/cli'],['bugaudit', 'init'],['bugaudit', 'scan --engine sonarqube']].map(([cmd, arg], i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <span style={{ color: '#4b5563' }}>$</span>
                  <span style={{ color: '#34d399' }}>{cmd}</span>
                  <span style={{ color: '#e2e8f0' }}>{arg}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
              <MagBtn onClick={() => setShowPricing(true)} style={{ padding: '12px 28px', borderRadius: 12, fontWeight: 700, fontSize: '1rem', background: '#111827', color: 'white', boxShadow: '0 4px 16px rgba(17,24,39,0.2)' }}>
                Start Free Audit
              </MagBtn>
              <button onClick={goLogin} style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500, fontFamily: "'Manrope', sans-serif" }}>
                Contact Enterprise →
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: `1px solid ${T.border}`, padding: '4rem 0 2rem', background: 'white' }}>
        <div style={inner}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', marginBottom: '3rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'white', border: '1.5px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: 2 }}>
                  <BugAuditLogo size={28} />
                </div>
                <span style={{ fontWeight: 800, fontSize: '1rem', color: T.text, fontFamily: "'Sora', sans-serif" }}>BugAudit</span>
              </div>
              <p style={{ color: T.muted, fontSize: '0.875rem', lineHeight: 1.7, margin: 0, fontFamily: "'Manrope', sans-serif" }}>Enterprise-grade security scanning for modern development teams. Move beyond basic scanning into a unified, high-performance audit environment.</p>
            </div>
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Security', 'Enterprise'] },
              { title: 'Resources', links: ['Documentation', 'API Docs', 'Blog', 'Support'] },
              { title: 'Company', links: ['About', 'Careers', 'Blog', 'Contact'] },
            ].map(col => (
              <div key={col.title}>
                <h4 style={{ fontWeight: 700, fontSize: '0.9rem', color: T.text, marginBottom: '1rem', margin: '0 0 14px', fontFamily: "'Sora', sans-serif" }}>{col.title}</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {col.links.map(link => (<a key={link} href="#" style={{ color: T.muted, textDecoration: 'none', fontSize: 14, transition: 'color 0.15s', fontFamily: "'Manrope', sans-serif" }} onMouseEnter={e => (e.currentTarget.style.color = T.primary)} onMouseLeave={e => (e.currentTarget.style.color = T.muted)}>{link}</a>))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <p style={{ color: T.muted, fontSize: '0.825rem', margin: 0, fontFamily: "'Manrope', sans-serif" }}>© 2026 Kinetic Archive. All rights reserved.</p>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              {[{ label: 'GitHub', icon: '👨‍💻' }, { label: 'Twitter', icon: '𝕏' }, { label: 'LinkedIn', icon: '💼' }].map(social => (
                <a key={social.label} href="#" style={{ color: T.muted, textDecoration: 'none', fontSize: '0.875rem', transition: 'color 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = T.primary)} onMouseLeave={e => (e.currentTarget.style.color = T.muted)}>
                  {social.icon}
                </a>
              ))}
              <button onClick={() => setShowTC(true)}
                style={{ background: 'none', border: `1px solid ${T.border}`, borderRadius: 8, padding: '6px 14px', color: T.muted, cursor: 'pointer', fontSize: '0.825rem', fontWeight: 500, transition: 'all 0.15s', fontFamily: "'Manrope', sans-serif" }}
                onMouseEnter={e => { e.currentTarget.style.color = T.text; e.currentTarget.style.borderColor = T.primary; }}
                onMouseLeave={e => { e.currentTarget.style.color = T.muted; e.currentTarget.style.borderColor = T.border; }}>
                Terms & Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
