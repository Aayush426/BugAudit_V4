import { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useMotionValue, AnimatePresence } from 'framer-motion';
import {
  Terminal, Shield, Activity, Code2, Cpu, Box, Radar, Sparkles, Play, Lock,
  Zap, Link as LinkIcon, ArrowRight, GitBranch, Database, Globe,
  Bell, Settings, BarChart2, Key, X, ChevronRight,
  FileText, Users, CreditCard, Scale, Mail, AlertTriangle, Command, LayoutDashboard
} from 'lucide-react';

// ─── Engine SVG Logos (inline, correct per engine) ───────────────────────────

// 1. Code Scan → SonarQube
const LOGO_CODE_SCAN = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="14" fill="#111827"/>
  <path d="M20 75 Q35 55 50 65 Q65 75 80 45" stroke="#60b5fa" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M20 60 Q35 40 50 50 Q65 60 80 30" stroke="#3b82f6" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M20 45 Q35 25 50 35 Q65 45 80 15" stroke="#1d4ed8" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="50" cy="85" r="4" fill="#60b5fa"/>
  <text x="50" y="92" font-family="Arial" font-size="7" fill="#60b5fa" text-anchor="middle" font-weight="bold">SonarQube</text>
</svg>`)}`;

// 2. Security → OWASP ZAP
const LOGO_SECURITY = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="14" fill="#00897b"/>
  <text x="50" y="32" font-family="Arial Black,sans-serif" font-size="13" font-weight="900" fill="white" text-anchor="middle">OWASP</text>
  <text x="50" y="54" font-family="Arial Black,sans-serif" font-size="22" font-weight="900" fill="#80cbc4" text-anchor="middle">ZAP</text>
  <path d="M30,68 L50,60 L70,68 L50,76 Z" fill="none" stroke="#80cbc4" stroke-width="2"/>
  <circle cx="50" cy="68" r="3" fill="#80cbc4"/>
</svg>`)}`;

// 3. JMeter Performance → Apache JMeter
const LOGO_JMETER = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" fill="#c0392b" rx="12"/>
  <text x="50" y="36" font-family="Arial Black,sans-serif" font-size="11" font-weight="900" fill="white" text-anchor="middle">APACHE</text>
  <text x="50" y="54" font-family="Arial Black,sans-serif" font-size="14" font-weight="900" fill="white" text-anchor="middle">JMeter</text>
  <line x1="20" y1="66" x2="80" y2="66" stroke="#ff6b6b" stroke-width="2"/>
  <polyline points="20,80 35,65 50,72 65,58 80,70" fill="none" stroke="#ff9999" stroke-width="2.5" stroke-linecap="round"/>
</svg>`)}`;

// 4. Helios AI → Custom AI star/sun logo
const LOGO_HELIOS = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="14" fill="#4c1d95"/>
  <circle cx="50" cy="46" r="16" fill="none" stroke="#c4b5fd" stroke-width="2.5"/>
  <circle cx="50" cy="46" r="7" fill="#7c3aed"/>
  <line x1="50" y1="22" x2="50" y2="30" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/>
  <line x1="50" y1="62" x2="50" y2="70" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/>
  <line x1="26" y1="46" x2="34" y2="46" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/>
  <line x1="66" y1="46" x2="74" y2="46" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/>
  <line x1="33" y1="29" x2="39" y2="35" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/>
  <line x1="61" y1="57" x2="67" y2="63" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/>
  <line x1="67" y1="29" x2="61" y2="35" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/>
  <line x1="39" y1="57" x2="33" y2="63" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/>
  <text x="50" y="84" font-family="Arial Black,sans-serif" font-size="11" font-weight="900" fill="#c4b5fd" text-anchor="middle">HELIOS</text>
</svg>`)}`;

// 5. CodePulse → EKG/pulse waveform
const LOGO_CODEPULSE = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="14" fill="#0d4f4a"/>
  <polyline points="10,55 25,55 32,30 40,75 48,40 56,60 64,45 72,55 90,55" fill="none" stroke="#2dd4bf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="40" r="4" fill="#2dd4bf"/>
  <text x="50" y="84" font-family="Arial Black,sans-serif" font-size="10" font-weight="900" fill="#2dd4bf" text-anchor="middle">CODEPULSE</text>
</svg>`)}`;

// 6. SupplyLens SBOM → Package/box with magnifier
const LOGO_SUPPLYLENS = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="14" fill="#92400e"/>
  <rect x="22" y="35" width="36" height="36" rx="4" fill="none" stroke="#fcd34d" stroke-width="2.5"/>
  <line x1="22" y1="47" x2="58" y2="47" stroke="#fcd34d" stroke-width="1.5"/>
  <line x1="40" y1="35" x2="40" y2="71" stroke="#fcd34d" stroke-width="1.5"/>
  <circle cx="67" cy="38" r="12" fill="none" stroke="#fcd34d" stroke-width="2.5"/>
  <line x1="75" y1="46" x2="84" y2="55" stroke="#fcd34d" stroke-width="3" stroke-linecap="round"/>
  <text x="50" y="90" font-family="Arial" font-size="8" font-weight="700" fill="#fcd34d" text-anchor="middle">SupplyLens</text>
</svg>`)}`;

const ENGINE_LOGOS: Record<number, string> = {
  1: LOGO_CODE_SCAN,
  2: LOGO_SECURITY,
  3: LOGO_JMETER,
  4: LOGO_HELIOS,
  5: LOGO_CODEPULSE,
  6: LOGO_SUPPLYLENS,
};

// ─── BugAudit Logo SVG ────────────────────────────────────────────────────────────────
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
              <p style={{ margin: 0, fontSize: '0.85rem', color: T.muted, lineHeight: 1.7, fontFamily: "'Manrope', sans-serif" }}>By accessing or using the BugAudit platform, you agree to be bound by these Terms. Please read them carefully before using our Service.</p>
            </div>
            <Sec id="acceptance" title="1. Acceptance of Terms" icon={FileText}>
              <P>By accessing, browsing, or using the BugAudit platform ("Service") operated by Kinetic Archive, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions and our Privacy Policy.</P>
              <P>These Terms constitute a legally binding agreement between you ("User") and Kinetic Archive. If you are using the Service on behalf of an organization, you represent that you have the authority to bind that organization to these Terms.</P>
              <Highlight>You must be at least 18 years of age to use this Service. Continued use of the platform after changes are posted constitutes your acceptance of those changes.</Highlight>
            </Sec>
            <Sec id="definitions" title="2. Definitions" icon={Globe}>
              <P>"BugAudit" or "Platform" refers to the web-based security auditing workspace and all associated APIs and services. "Scan" means automated analysis of source code, repositories, or performance targets. "Engine" refers to any analysis lane integrated into the Platform, including Code Scan, Security, JMeter Performance, Helios AI, CodePulse, and SupplyLens SBOM. "Target" means any codebase or system submitted for scanning. "Authorized Target" means a Target for which the User has explicit permission to conduct security testing.</P>
              <Ul items={['"Service" — all features provided through the BugAudit platform.','"Report" — output generated following a Scan containing vulnerability findings.','"Workspace" — a collaborative environment for teams to share Scans and Reports.','"Personal Data" — information relating to an identified or identifiable natural person.','"API" — the Application Programming Interface provided for programmatic access.']} />
            </Sec>
            <Sec id="permitted" title="3. Permitted Use" icon={Shield}>
              <P>BugAudit is provided exclusively as a web-based security auditing tool to help developers and organizations identify and remediate vulnerabilities in software they own or are authorized to test.</P>
              <Sub>You may use BugAudit to:</Sub>
              <Ul items={['Scan source code repositories you own personally or that belong to your organization.','Audit web applications and APIs hosted by you or your organization.','Analyze open-source projects for which you are an authorized contributor.','Test staging, development, and production environments under your control.','Integrate the Platform into your CI/CD pipelines for automated security testing.','Generate and share vulnerability reports with your team.','Conduct security research on systems for which you have written permission.']} />
              <Highlight>Before scanning any Target, you must have legal ownership, explicit written authorization, or a valid bug bounty scope that includes the Target.</Highlight>
            </Sec>
            <Sec id="prohibited" title="4. Prohibited Use" icon={AlertTriangle}>
              <Warn>Violations may result in immediate account termination and reporting to law enforcement under applicable laws including the IT Act 2000 (India) and CFAA (USA).</Warn>
              <Sub>You must NOT use BugAudit to:</Sub>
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
              <P>You are solely responsible for acting on vulnerability findings identified through BugAudit scans. For Critical and High severity vulnerabilities, we recommend remediation within 24-72 hours.</P>
              <Sub>Your Responsibilities</Sub>
              <Ul items={['Prioritize and remediate vulnerabilities in systems under your control.','Follow responsible disclosure if you find issues in third-party systems.','Never exploit any vulnerability found through our scans for unauthorized purposes.']} />
              <Sub>Our Responsibilities</Sub>
              <Ul items={['We strive for accurate detection but do not guarantee 100% vulnerability coverage.','We do not retain your source code beyond the agreed retention period.','We will notify affected users within 72 hours of any critical platform vulnerability.']} />
              <Highlight><strong>Disclaimer:</strong> A clean scan report does not certify your system is vulnerability-free. Always combine automated scanning with manual security reviews.</Highlight>
              <P>Report vulnerabilities in BugAudit itself to <strong>security@bugaudit.io</strong>. We acknowledge within 24 hours and provide fix timelines within 7 days.</P>
            </Sec>
            <Sec id="ip" title="7. Intellectual Property" icon={FileText}>
              <P>The BugAudit platform, including its web interface, algorithms, databases, trademarks, and all associated content is owned by Kinetic Archive and protected by intellectual property laws. You receive a limited, non-exclusive, non-transferable license to use the Service for its intended purpose.</P>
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
              <Warn>Please read this section carefully as it limits BugAudit's liability to you.</Warn>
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
              <P>Kinetic Archive / BugAudit · Anand, Gujarat, India</P>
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
    { text: '$ bugaudit workspace run --source=repo --lanes=codescan,security,codepulse', color: '#374151' },
    { text: '[+] Preparing scan workspace and credit bucket...  OK', color: '#16a34a', delay: 600 },
    { text: '[+] Running Code Scan report builder...  OK', color: '#16a34a', delay: 1200 },
    { text: '[+] Running Security dependency checks...  OK', color: '#16a34a', delay: 1800 },
    { text: '[+] Computing CodePulse health breakdown...  OK', color: '#16a34a', delay: 2400 },
    { text: '[!] Findings normalized. 3 issues need review.', color: '#d97706', delay: 3000 },
    { text: '  - HIGH      SQL injection @ src/db/query.ts:42', color: '#dc2626', delay: 3500 },
    { text: '  - MEDIUM    Hardcoded secret @ src/config.ts:8', color: '#d97706', delay: 3900 },
    { text: '  - INFO      Complexity spike in services/reporting.ts', color: '#2563eb', delay: 4300 },
    { text: 'HTML report ready - issue routing unlocked - Helios follow-up available', color: '#2563eb', delay: 4700 },
    { text: '$ _', color: '#9ca3af', delay: 5200 },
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
    id: 1, name: 'Code Scan', icon: Code2, status: 'live' as const, energy: 96, relatedIds: [2, 5],
    desc: 'Static code review with HTML reporting, issue normalization, and workspace history.',
    color: '#2563eb', gradient: 'linear-gradient(135deg, #2563eb, #0891b2)',
    tagline: 'Review source quality and findings without leaving the dashboard.',
    longDesc: 'Code Scan is the primary review lane behind the scan workspace. It accepts repositories or uploaded archives, runs the core analysis pipeline, writes progress stages back to the workspace, and publishes an HTML report that the team can open directly inside BugAudit before triaging issues.',
    stats: [{ label: 'Primary Inputs', value: 'Git + ZIP' },{ label: 'Report Output', value: 'HTML' },{ label: 'Progress States', value: '8+' },{ label: 'Wallet Bucket', value: 'codescan' }],
    features: ['Repository clone and archive ingestion paths are both supported','Progress labels move from queued through results generation in the scan history','Reports are stored per run and can be reopened from the dashboard','Findings can be routed into team review and issue assignment flows','Credits are charged from personal or team wallets based on workspace choice','Scan failures return credits automatically when the pipeline cannot complete'],
    useCases: ['Repo Review', 'ZIP Uploads', 'HTML Reports', 'Team Triage'],
    website: '/scan',
    poweredBy: 'SonarQube',
    poweredByDesc: 'Industry-standard static analysis engine trusted by thousands of engineering teams.',
  },
  {
    id: 2, name: 'Security', icon: Shield, status: 'live' as const, energy: 91, relatedIds: [1, 6],
    desc: 'Dedicated security lane for dependency and vulnerability-focused review.',
    color: '#16a34a', gradient: 'linear-gradient(135deg, #16a34a, #059669)',
    tagline: 'Run security-focused checks when the release needs risk clarity fast.',
    longDesc: 'The Security lane is billed separately from Code Scan and is designed for vulnerability-focused review. It plugs into the same workspace model, stores generated reports alongside scan history, and keeps remediation discussion close to the findings instead of spreading it across external tools.',
    stats: [{ label: 'Bucket', value: 'security' },{ label: 'Report View', value: 'HTML' },{ label: 'Team Aware', value: 'Yes' },{ label: 'Credit Source', value: 'Personal / Team' }],
    features: ['Runs as a first-class scan mode inside the shared scan pipeline','Separates security credits from general code-scan credits','Feeds the same approval, notification, and team review flow as other reports','Supports repository and upload-based analysis requests','Stores run metadata, progress updates, and final report state in the workspace','Designed to sit beside Code Scan, not outside it'],
    useCases: ['Vulnerability Review', 'Release Gates', 'Security Reports', 'Approval Flow'],
    website: '/scan',
    poweredBy: 'OWASP ZAP',
    poweredByDesc: 'The world\'s most widely used open-source web app security scanner, maintained by OWASP.',
  },
  {
    id: 3, name: 'JMeter Performance', icon: Activity, status: 'live' as const, energy: 89, relatedIds: [1, 4],
    desc: 'Profile-driven performance runs with HTML reports, metrics, and cost previews.',
    color: '#dc2626', gradient: 'linear-gradient(135deg, #dc2626, #f97316)',
    tagline: 'Measure load behavior with workspace-native performance runs.',
    longDesc: 'The performance engine wraps JMeter behind a structured API. Teams can run smoke, load, stress, soak, or spike profiles, spend performance credits from personal or team wallets, and review metrics such as latency percentiles, throughput trends, response codes, and top failure messages from a saved run record.',
    stats: [{ label: 'Profiles', value: '5 presets' },{ label: 'Credits Cap', value: '320 max' },{ label: 'Report Types', value: 'HTML + Raw' },{ label: 'Bucket', value: 'performance' }],
    features: ['Supports smoke, load, stress, soak, and spike testing profiles','Estimates credits before the run using thread, duration, endpoint, and auth inputs','Stores HTML reports, raw JMeter output, and metrics per run','Performance history is visible per user and shared across team access when applicable','Notifications fire when a run completes or needs review','Health score, latency, throughput, and failure distribution are exposed in the report surface'],
    useCases: ['Load Testing', 'Regression Checks', 'API Endpoints', 'Capacity Review'],
    website: '/performance',
    poweredBy: 'Apache JMeter',
    poweredByDesc: 'Open-source load testing tool by Apache, designed to measure performance across protocols.',
  },
  {
    id: 4, name: 'Helios AI', icon: Sparkles, status: 'live' as const, energy: 84, relatedIds: [1, 2],
    desc: 'AI-assisted follow-through for teams that need help turning findings into action.',
    color: '#7c3aed', gradient: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    tagline: 'Move from report output to guided remediation faster.',
    longDesc: 'Helios is the AI layer integrated into the backend as its own route family. It is positioned as the follow-through lane after a scan is complete, helping teams turn report output into clearer next steps when a developer or reviewer needs a faster explanation of what to fix and why it matters.',
    stats: [{ label: 'Route Family', value: '/helios' },{ label: 'Role', value: 'AI guidance' },{ label: 'Best With', value: 'Completed reports' },{ label: 'Workflow', value: 'Post-scan' }],
    features: ['Lives in the same FastAPI backend as the core scan and performance lanes','Complements report review rather than replacing it','Fits naturally after issue review, approvals, and assignment flows','Gives the landing page a clear remediation story beyond raw findings','Works alongside the dashboard instead of sending users to a separate tool','Keeps AI guidance framed around actual generated reports'],
    useCases: ['Fix Guidance', 'Triage Support', 'Remediation Context', 'Team Handoffs'],
    website: '/helios',
    poweredBy: 'Helios AI Engine',
    poweredByDesc: 'Proprietary BugAudit AI engine trained on vulnerability patterns and remediation playbooks.',
  },
  {
    id: 5, name: 'CodePulse Beta', icon: Radar, status: 'live' as const, energy: 87, relatedIds: [1, 6],
    desc: 'Project health scanning with risky-file ranking, caching, and detailed breakdowns.',
    color: '#0f766e', gradient: 'linear-gradient(135deg, #0f766e, #14b8a6)',
    tagline: 'Spot complexity drift, risk clusters, and code health issues early.',
    longDesc: 'CodePulse is the project-health lane exposed through both dedicated engine routes and the DevSecOps workbench. It can scan local paths, cloned repositories, uploaded archives, or folders, calculate health breakdowns, cache recent results, and store run history with summary and result payloads for later export.',
    stats: [{ label: 'Default Risk List', value: 'Top 10' },{ label: 'Cache', value: 'Enabled' },{ label: 'Exports', value: 'JSON' },{ label: 'Bucket', value: 'codepulse' }],
    features: ['Accepts path, GitHub, ZIP, and uploaded-folder sources','Stores summary, result payload, and health breakdown per run','Can invalidate cache or recompute health breakdowns on demand','Tracks credits in a dedicated CodePulse bucket','Supports include-extension and exclude-directory controls','Designed for chart-ready frontend visualization and risky-file review'],
    useCases: ['Code Health', 'Risk Hotspots', 'Folder Uploads', 'JSON Export'],
    website: '/codepulse',
    poweredBy: 'CodePulse Engine',
    poweredByDesc: 'BugAudit\'s proprietary health analysis engine for complexity, risk, and maintainability scoring.',
  },
  {
    id: 6, name: 'SupplyLens SBOM', icon: Box, status: 'live' as const, energy: 90, relatedIds: [2, 5],
    desc: 'SBOM and dependency intelligence with export-friendly workspace runs.',
    color: '#d97706', gradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
    tagline: 'Map package ecosystems, license data, and CycloneDX-style output in one lane.',
    longDesc: 'SupplyLens is the SBOM and dependency-intelligence lane in the DevSecOps workbench. It accepts local paths, repositories, ZIP uploads, or folders, tracks a dedicated credit bucket, computes dependency stats, and stores exportable SBOM output so teams can review supply-chain data next to code, security, and performance results.',
    stats: [{ label: 'Output', value: 'SBOM JSON' },{ label: 'Licenses', value: 'Optional' },{ label: 'Ecosystems', value: 'Detected' },{ label: 'Bucket', value: 'supplylens' }],
    features: ['Generates SBOM-ready output from the same workspace used for scans','Supports include-dev-dependencies and license-info toggles','Stores run history and export payloads for later download','Can ingest repositories, ZIP files, folders, or direct paths','Returns dependency stats alongside the raw SBOM payload','Keeps supply-chain credits separate from scan, security, and performance usage'],
    useCases: ['SBOM Export', 'Dependency Review', 'License Visibility', 'Supply Chain'],
    website: '/devsecops/supplylens',
    poweredBy: 'SupplyLens Engine',
    poweredByDesc: 'BugAudit\'s dependency intelligence layer for SBOM generation and supply-chain risk analysis.',
  },
];

// ─── Engine Detail Card (expanded inline) ─────────────────────────────────────
function EngineExpandedCard({ engine, onBack }: { engine: typeof engineData[0]; onBack: () => void }) {
  const Icon = engine.icon;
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
            padding: 4,
          }}>
            <img src={ENGINE_LOGOS[engine.id]} alt={engine.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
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
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {engine.useCases.map((uc, i) => (<span key={i} style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: `${engine.color}12`, color: engine.color, border: `1px solid ${engine.color}30`, fontFamily: "'Manrope', sans-serif" }}>{uc}</span>))}
          </div>
          {/* ── Exit / Close button ── */}
          <button
            onClick={onBack}
            title="Close engine details"
            style={{
              marginLeft: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 14px',
              borderRadius: 9,
              border: `1px solid ${T.border}`,
              background: '#f9fafb',
              cursor: 'pointer',
              color: T.muted,
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'Manrope', sans-serif",
              transition: 'all 0.15s',
              flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.borderColor = '#fca5a5'; e.currentTarget.style.color = '#dc2626'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.muted; }}
          >
            <X size={13} />
            Close
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0 }}>
        <div style={{ padding: '20px 22px', borderRight: `1px solid ${T.border}` }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12, fontFamily: "'Manrope', sans-serif" }}>Overview</div>
          <p style={{ color: T.muted, fontSize: '0.8rem', lineHeight: 1.75, margin: '0 0 16px', fontFamily: "'Manrope', sans-serif" }}>{engine.longDesc}</p>
          {/* Powered By badge */}
          <div style={{ background: `${engine.color}08`, border: `1px solid ${engine.color}25`, borderRadius: 10, padding: '10px 12px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, overflow: 'hidden', flexShrink: 0, border: `1px solid ${T.border}` }}>
              <img src={ENGINE_LOGOS[engine.id]} alt={engine.poweredBy} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div>
              <div style={{ fontSize: 9, fontWeight: 700, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: "'Manrope', sans-serif" }}>Powered by</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: engine.color, fontFamily: "'Sora', sans-serif" }}>{engine.poweredBy}</div>
              <div style={{ fontSize: 10, color: T.muted, lineHeight: 1.4, fontFamily: "'Manrope', sans-serif", marginTop: 1 }}>{engine.poweredByDesc}</div>
            </div>
          </div>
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
          {/* Bottom close button */}
          <div style={{ marginTop: 10 }}>
            <button
              onClick={onBack}
              style={{
                width: '100%',
                padding: '9px 0',
                borderRadius: 10,
                fontWeight: 600,
                fontSize: 13,
                background: 'transparent',
                color: T.muted,
                border: `1px solid ${T.border}`,
                cursor: 'pointer',
                fontFamily: "'Manrope', sans-serif",
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.borderColor = '#fca5a5'; e.currentTarget.style.color = '#dc2626'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.muted; }}
            >
              <X size={13} /> Back to Engines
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
                      padding: 4,
                    }}>
                    <img
                      src={ENGINE_LOGOS[item.id]}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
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
  { title: 'Unified Audit Workspace', desc: 'Keep code scan, security, performance, AI follow-up, and supply-chain review inside one dashboard.', icon: LayoutDashboard, color: '#2563eb' },
  { title: 'Multi-Source Intake', desc: 'Run analysis from repositories, ZIP uploads, local folders, or direct project paths depending on the engine.', icon: GitBranch, color: '#16a34a' },
  { title: 'Team Review Flow', desc: 'Approve reports, assign issues to developers, and notify the right people without leaving the workspace.', icon: Users, color: '#7c3aed' },
  { title: 'Dedicated Credit Buckets', desc: 'Track codescan, security, performance, codepulse, and supplylens usage separately across personal and team wallets.', icon: CreditCard, color: '#0891b2' },
  { title: 'HTML + JSON Outputs', desc: 'Open embedded HTML reports for scan and performance lanes and export JSON payloads for CodePulse and SupplyLens runs.', icon: FileText, color: '#d97706' },
  { title: 'CodePulse Health Maps', desc: 'Rank risky files, inspect health breakdowns, and review chart-ready project metrics in the beta health lane.', icon: Radar, color: '#0f766e' },
  { title: 'SupplyLens SBOM', desc: 'Generate dependency stats and SBOM-ready output with license and ecosystem visibility built in.', icon: Box, color: '#f59e0b' },
  { title: 'Profiled JMeter Runs', desc: 'Launch smoke, load, stress, soak, or spike tests and keep the report history tied to the project workspace.', icon: Activity, color: '#dc2626' },
  { title: 'Helios AI Follow-Through', desc: 'Turn completed reports into clearer remediation next steps when the team needs faster context.', icon: Sparkles, color: '#6b7280' },
  { title: 'Notifications + Ownership', desc: 'Surface completed runs, approvals, and assignments through the notification and team management flows.', icon: Bell, color: '#2563eb' },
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
        { text: 'Code Scan, Security, and JMeter lanes', ok: true },
        { text: '90-day report retention', ok: true },
        { text: 'Basic vulnerability detection', ok: true },
        { text: 'Email scan notifications', ok: true },
        { text: 'API access (500 req/day)', ok: true },
        { text: 'Web dashboard access', ok: true },
        { text: 'All 6 workspace engines', ok: false },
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
        { text: 'All 6 workspace engines', ok: true },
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
        { text: 'All 6 workspace engines', ok: true },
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
        { text: 'All 6 workspace engines', ok: true },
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
    { action: 'Cross-lane review (all 6 workspace engines)', cost: 5, icon: Activity },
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
            <div style={{ display: 'flex', background: '#f3f4f6', border: `1px solid ${T.border}`, borderRadius: 10, padding: 3, gap: 2 }}>
              {(['plans', 'credits'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={activeTab === tab ? 'pr-tab-on' : ''}
                  style={{ padding: '6px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: "'Manrope', sans-serif", background: 'transparent', color: activeTab === tab ? '#111827' : T.muted, transition: 'all 0.15s' }}>
                  {tab === 'plans' ? 'Plans' : 'Scan Credits'}
                </button>
              ))}
            </div>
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

          {activeTab === 'plans' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
                {plans.map(plan => (
                  <motion.div key={plan.name}
                    whileHover={{ y: -4, boxShadow: `0 16px 48px ${plan.accent}18` }}
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    style={{ background: 'white', border: `1.5px solid ${plan.badge ? plan.accent + '55' : T.border}`, borderRadius: 18, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: plan.badge ? `0 6px 28px ${plan.accent}14` : '0 2px 8px rgba(0,0,0,0.05)', position: 'relative' }}>
                    <div style={{ height: 3, background: plan.accent, borderRadius: '18px 18px 0 0', flexShrink: 0 }} />
                    {plan.badge && (
                      <div style={{ position: 'absolute', top: 14, right: 14, background: plan.accent, color: 'white', fontSize: 9, fontWeight: 700, padding: '3px 10px', borderRadius: 20, fontFamily: "'Manrope', sans-serif", letterSpacing: '0.07em', textTransform: 'uppercase' }}>{plan.badge}</div>
                    )}
                    <div style={{ padding: '18px 20px 14px' }}>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: plan.accent, fontFamily: "'Manrope', sans-serif", letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>{plan.name}</div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                        <span style={{ fontSize: '2.1rem', fontWeight: 800, color: T.text, fontFamily: "'Sora', sans-serif", letterSpacing: '-0.04em', lineHeight: 1 }}>${isYearly ? plan.yearlyPrice : plan.monthlyPrice}</span>
                        <span style={{ fontSize: 12, color: T.mutedLight, fontFamily: "'Manrope', sans-serif" }}>/mo</span>
                      </div>
                      {isYearly ? <div style={{ fontSize: 10, color: '#16a34a', fontFamily: 'monospace', marginTop: 3 }}>billed ${plan.yearlyPrice * 12}/yr</div> : <div style={{ fontSize: 10, color: 'transparent', fontFamily: 'monospace', marginTop: 3 }}>—</div>}
                      <p style={{ color: T.muted, fontSize: 11.5, lineHeight: 1.55, margin: '8px 0 0', fontFamily: "'Manrope', sans-serif" }}>{plan.desc}</p>
                    </div>
                    <div style={{ padding: '0 20px 14px', display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {[{ label: plan.users, Icon: Users }, { label: plan.scans, Icon: Shield }, { label: plan.scanCredits, Icon: Zap }].map(({ label, Icon }) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7, background: '#f8fafc', border: `1px solid ${T.border}`, borderRadius: 8, padding: '6px 10px' }}>
                          <Icon size={11} color={plan.accent} />
                          <span style={{ fontSize: 11.5, fontWeight: 600, color: T.text, fontFamily: "'Manrope', sans-serif" }}>{label}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ padding: '0 20px 18px', marginTop: 'auto' }}>
                      <button onClick={() => { onClose(); if (plan.name !== 'Enterprise') navigate('/dashboard'); }}
                        className="pr-cta-btn"
                        style={{ width: '100%', padding: '11px 0', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer', border: `1.5px solid ${plan.badge ? plan.accent : plan.accent + '80'}`, background: plan.badge ? plan.accent : 'transparent', color: plan.badge ? 'white' : plan.accent, fontFamily: "'Manrope', sans-serif", letterSpacing: '0.01em' }}>
                        {plan.cta}
                      </button>
                    </div>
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

          {activeTab === 'credits' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: T.mutedLight, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10, fontFamily: "'Manrope', sans-serif" }}>Top-up Scan Credit Packs</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                  {creditPacks.map(pack => (
                    <motion.div key={pack.label} whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 420, damping: 28 }}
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
                        <button className="pr-cta-btn" style={{ marginTop: 'auto', width: '100%', padding: '9px 0', borderRadius: 9, fontWeight: 600, fontSize: 12, cursor: 'pointer', border: `1.5px solid ${pack.color}`, background: 'transparent', color: pack.color, fontFamily: "'Manrope', sans-serif" }}>Buy Pack</button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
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
                    <div style={{ fontSize: 11, color: T.mutedLight, fontFamily: 'monospace' }}>BugAudit platform · v3.0</div>
                  </div>
                </div>
                <button onClick={() => setShowDocs(false)} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${T.border}`, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: T.muted }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ overflowY: 'auto', padding: '24px 32px', flex: 1 }}>
                {[
                  { icon: '🚀', title: 'Workspace Quick Start', desc: 'Get the real BugAudit workflow running in a few steps.', items: ['Sign up for a free account at bugaudit.io','Connect your GitHub, GitLab, or Bitbucket account via OAuth','Select a repository to scan from your Dashboard','Choose a lane such as Code Scan, Security, JMeter, CodePulse, or SupplyLens and launch the run from the dashboard','Open the saved HTML or JSON result and continue with approval, assignment, or export'] },
                  { icon: '⚙️', title: 'Engine Configuration', desc: 'How the current workspace lanes are configured.', items: ['Code Scan — run repo or ZIP analysis and review the saved HTML report in scan history','JMeter Performance — choose smoke, load, stress, soak, or spike profiles and review saved metrics + report output','CodePulse — submit a path, repository, ZIP, or folder and inspect health breakdowns plus risky-file ranking','SupplyLens — generate dependency stats and SBOM-ready output with ecosystem and license controls'] },
                  { icon: '🔗', title: 'Integrations', desc: 'Connect BugAudit to your existing workflow.', items: ['Git repositories and ZIP uploads — use the source intake path that fits the lane you are running','Notifications — surface completed runs, approvals, and assignments directly in the product','Team routing — share reports with admins and assign issues to the right developer','API — use the FastAPI route families for scans, performance, Helios, CodePulse, SupplyLens, teams, and notifications'] },
                  { icon: '📊', title: 'Reading Reports', desc: 'Understanding how result outputs differ across the workspace.', items: ['HTML reports — used by Code Scan, Security, and JMeter performance runs for embedded review','JSON payloads — used by CodePulse and SupplyLens for export-friendly downstream analysis','Credits — tracked separately across codescan, security, performance, codepulse, and supplylens buckets','Approvals — team admins can approve shared reports before wider handoff','Assignments — issues can be routed directly to developers from the shared report context'] },
                  { icon: '🔐', title: 'API Reference', desc: 'Programmatic access to the workspace backend.', items: ['POST /scan/* — start Code Scan or Security review runs and inspect progress state','POST /performance/run — launch a JMeter-backed performance run with profile-based billing','POST /devsecops/codepulse/* and /devsecops/supplylens/* — run project-health and SBOM lanes','GET /notifications, /team, /org, and /helios — continue collaboration and follow-through','Most workspace routes are authenticated and are designed to work with the same account, team, and credit model'] },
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
                <span style={{ fontSize: '0.8rem', color: T.mutedLight, fontFamily: 'monospace' }}>FastAPI routes · workspace docs</span>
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
            <span style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.02em', color: T.text, fontFamily: "'Sora', sans-serif" }}>BugAudit</span>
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
                Code scan, security, performance, SBOM, AI, and team workflows in one place
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
                style={{ fontSize: 'clamp(2.8rem, 4.5vw, 4.5rem)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.04em', margin: 0, color: T.text, fontFamily: "'Sora', sans-serif" }}>
                One workspace for<br />
                <span style={{ color: T.text }}>the full BugAudit workflow.</span>
              </motion.h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                style={{ color: T.muted, fontSize: '1rem', lineHeight: 1.75, margin: 0, maxWidth: '32rem', fontFamily: "'Manrope', sans-serif" }}>
                BugAudit mirrors the actual product stack: Code Scan and Security reports, JMeter-backed performance runs, Helios AI follow-through, CodePulse project health analysis, and SupplyLens SBOM generation, all tied together with teams, notifications, approvals, assignments, and credit-aware workspaces.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {[
                  { icon: Zap, color: '#d97706', text: 'Launch Code Scan and Security review lanes with embedded HTML reports, progress states, and issue-level detail.' },
                  { icon: GitBranch, color: '#6b7280', text: 'Use Beta CodePulse to inspect risky files, health breakdowns, and cached project-level metrics earlier.' },
                  { icon: Shield, color: '#2563eb', text: 'Use SupplyLens to inspect dependencies, detect ecosystems, and generate SBOM-ready export data with license visibility.' },
                  { icon: BarChart2, color: '#7c3aed', text: 'Assign findings to developers, review reports as a team admin, and keep credits separated across personal and team buckets.' },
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
                  <Play size={16} fill="currentColor" /> Start Audit
                </MagBtn>
               
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <HeroStat label="engine lanes" val="06" color={T.primary} />
                <HeroStat label="team routing" val="live" color="#dc2626" />
                <HeroStat label="credit buckets" val="05" color="#16a34a" />
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ fontSize: 12, color: T.muted, display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'monospace' }}>
                <span style={{ color: '#16a34a' }}>▶</span> workspace activity · latest run saved
              </div>
              <LiveTerminal />
              <div style={{ background: 'white', border: `1px solid ${T.border}`, borderRadius: 16, padding: '20px 22px', boxShadow: '0 4px 24px rgba(0,0,0,0.09), 0 1px 4px rgba(0,0,0,0.05)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1.25rem', color: T.text, fontFamily: "'Sora', sans-serif" }}>System Status</div>
                {[
                  { label: 'Engine Coverage', val: '6 lanes', pct: 100, color: '#16a34a' },
                  { label: 'Credit Buckets', val: '5 tracked', pct: 84, color: '#7c3aed' },
                  { label: 'Report Outputs', val: 'HTML + JSON', pct: 76, color: '#dc2626' },
                  { label: 'Team Workflows', val: 'approvals ready', pct: 92, color: '#2563eb' },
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
          <SectionHead tag="Engine Stack" title="The real BugAudit engine stack" sub="Explore the actual engine lanes exposed by the current backend, dashboard, and workspace flows." />
          <OrbitalCarousel />
          <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: T.mutedLight, fontFamily: "'Manrope', sans-serif" }}>
            Open an engine node to inspect the real workflow, wallet bucket, outputs, and best-fit use cases for this project.
          </div>
        </div>
      </section>

      {/* ── METRICS ── */}
      <section style={{ padding: '4rem 0', borderTop: `1px solid ${T.border}`, background: 'white', position: 'relative', zIndex: 10 }}>
        <div style={inner}>
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {[
              { number: '06', label: 'Workspace Engine Lanes', Icon: Users, color: '#7c3aed' },
              { number: '05', label: 'Dedicated Credit Buckets', Icon: Shield, color: '#2563eb' },
              { number: 'HTML', label: 'Embedded Report Surfaces', Icon: Zap, color: '#d97706' },
              { number: 'JSON', label: 'CodePulse + SBOM Exports', Icon: Bell, color: '#16a34a' },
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
          <SectionHead tag="Core Features" title="Built around how BugAudit actually works" sub="From ingestion to assignment, these sections mirror the current backend routes, report surfaces, and dashboard flows." />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
            {FEATURES.map((f, i) => <FeatureCard key={f.title} {...f} index={i} />)}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: '5rem 0', borderTop: `1px solid ${T.border}`, background: 'white', position: 'relative', zIndex: 10 }}>
        <div style={inner}>
          <SectionHead tag="Operational Value" title="Designed for teams that need execution context, not just raw results" sub="BugAudit is strongest when reports, credits, ownership, and follow-through stay visible in one place." />
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {[
              { avatar: 'https://i.pravatar.cc/150?img=11', name: 'Platform Security Lead', role: 'Owns review lanes and approvals', quote: 'We can open the HTML report, approve it, and assign issues without breaking context between scan output and delivery work.' },
              { avatar: 'https://i.pravatar.cc/150?img=47', name: 'DevSecOps Engineer', role: 'Runs recurring scans and release checks', quote: 'Performance, SBOM, and health analysis all land in the same workspace model, which makes release reviews much easier to manage.' },
              { avatar: 'https://i.pravatar.cc/150?img=68', name: 'Engineering Manager', role: 'Tracks ownership and delivery risk', quote: 'Separate buckets for scan, performance, and supply-chain work make shared ownership clearer when multiple developers use the same workspace.' },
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
            <p style={{ color: T.muted, margin: 0, fontFamily: "'Manrope', sans-serif" }}>Open the dashboard, choose the right lane, run analysis from a repo, ZIP, folder, or target URL, then review, approve, assign, and export results from the same workspace.</p>
            <div style={{ background: '#111827', border: `1px solid #374151`, borderRadius: 14, padding: '18px 22px', fontFamily: 'monospace', fontSize: 13, textAlign: 'left', width: '100%' }}>
              <div style={{ color: '#6b7280', fontSize: 11, marginBottom: 10 }}># quick start</div>
              {[['upload', 'zip or connect repository'],['select', 'Code Scan / Security / JMeter / Helios / CodePulse / SupplyLens'],['review', 'open HTML report and assign findings']].map(([cmd, arg], i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <span style={{ color: '#4b5563' }}>$</span>
                  <span style={{ color: '#34d399' }}>{cmd}</span>
                  <span style={{ color: '#e2e8f0' }}>{arg}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
              <MagBtn onClick={() => setShowPricing(true)} style={{ padding: '12px 28px', borderRadius: 12, fontWeight: 700, fontSize: '1rem', background: '#111827', color: 'white', boxShadow: '0 4px 16px rgba(17,24,39,0.2)' }}>
                Open Product Flow
              </MagBtn>
              <button onClick={goLogin} style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500, fontFamily: "'Manrope', sans-serif" }}>
                Sign in to continue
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
                <span style={{ fontWeight: 800, fontSize: '1rem', color: T.text, fontFamily: "'Sora', sans-serif" }}>BugAudit-Engines</span>
              </div>
              <p style={{ color: T.muted, fontSize: '0.875rem', lineHeight: 1.7, margin: 0, fontFamily: "'Manrope', sans-serif" }}>A unified workspace for code scanning, security review, performance testing, project health analysis, SBOM generation, team routing, and AI-assisted follow-through.</p>
            </div>
            {[
              { title: 'Product', links: ['Engines', 'Features', 'Pricing', 'Dashboard'] },
              { title: 'Resources', links: ['Documentation', 'Reports', 'Exports', 'Support'] },
              { title: 'Workspace', links: ['Teams', 'Notifications', 'Credits', 'Contact'] },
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