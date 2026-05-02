// src/components/PricingModal.tsx
// ─── Stripe Checkout pricing modal (Razorpay fully removed) ───────────────────
// Usage: <PricingModal open={showPricing} onClose={() => setShowPricing(false)} />

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, Check } from 'lucide-react';
import { PLAN_MARKETING_DETAILS } from './planAccess';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ── Plan data ─────────────────────────────────────────────────────────────────
const PLANS = [
  {
    id: 'starter',
    name: PLAN_MARKETING_DETAILS.starter.headline.toUpperCase(),
    monthly: 19, annual: 15,
    desc: 'For individual builders who only need code analysis and performance testing.',
    color: '#6b7280', borderColor: '#e5e7eb',
    features: PLAN_MARKETING_DETAILS.starter.features,
    btnLabel: 'Get Started',
    btnBg: 'white', btnColor: '#374151', btnBorder: '1.5px solid #e5e7eb',
    popular: false,
  },
  {
    id: 'pro',
    name: PLAN_MARKETING_DETAILS.pro.headline.toUpperCase(),
    monthly: 49, annual: 39,
    desc: 'For growing workspaces that need security reviews and Helios follow-through on top of the core lanes.',
    color: '#2563eb', borderColor: '#2563eb',
    features: PLAN_MARKETING_DETAILS.pro.features,
    btnLabel: 'Start Pro',
    btnBg: 'white', btnColor: '#2563eb', btnBorder: '1.5px solid #2563eb',
    popular: false,
  },
  {
    id: 'team',
    name: PLAN_MARKETING_DETAILS.team.headline.toUpperCase(),
    monthly: 129, annual: 99,
    desc: 'For shared workspaces that need every engine unlocked, including CodePulse, SupplyLens, and team routing.',
    color: '#2563eb', borderColor: '#2563eb',
    features: PLAN_MARKETING_DETAILS.team.features,
    btnLabel: 'Start Team',
    btnBg: '#2563eb', btnColor: 'white', btnBorder: 'none',
    popular: true,
    badge: 'MOST POPULAR',
  },
  {
    id: 'enterprise',
    name: PLAN_MARKETING_DETAILS.enterprise.headline.toUpperCase(),
    monthly: 399, annual: 319,
    desc: 'For large orgs needing dedicated infra, custom SLA, and volume credits.',
    color: '#7c3aed', borderColor: '#7c3aed',
    features: PLAN_MARKETING_DETAILS.enterprise.features,
    btnLabel: 'Contact Sales',
    btnBg: 'white', btnColor: '#7c3aed', btnBorder: '1.5px solid #7c3aed',
    popular: false,
  },
];

const CREDIT_PACKS = [
  { id: 'micro',    name: 'MICRO',    price: 4,  credits: 500,   perCredit: '$0.008', color: '#6b7280', borderColor: '#e5e7eb', badge: null,         btnColor: '#374151' },
  { id: 'standard', name: 'STANDARD', price: 14, credits: 2000,  perCredit: '$0.007', color: '#2563eb', borderColor: '#2563eb', badge: 'POPULAR',    btnColor: '#2563eb' },
  { id: 'growth',   name: 'GROWTH',   price: 36, credits: 6000,  perCredit: '$0.006', color: '#16a34a', borderColor: '#16a34a', badge: null,         btnColor: '#16a34a' },
  { id: 'scale',    name: 'SCALE',    price: 75, credits: 15000, perCredit: '$0.005', color: '#7c3aed', borderColor: '#7c3aed', badge: 'BEST VALUE', btnColor: '#7c3aed' },
];

// ── Stripe Checkout payment handler ───────────────────────────────────────────
// Replaces all Razorpay logic. No SDK, no publishable key, no popup.
// Simply calls backend → gets Stripe Checkout URL → redirects browser.
async function initiatePayment({
  itemType,
  itemId,
  billing,
  onError,
}: {
  itemType: 'plan' | 'credits';
  itemId: string;
  billing: 'monthly' | 'annual';
  onError: (msg: string) => void;
}) {
  const token = localStorage.getItem('token');
  if (!token) {
    onError('Please log in first');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/payment/create-checkout-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        item_type: itemType,
        item_id: itemId,
        billing,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || 'Failed to create checkout session');
    }

    // Redirect to Stripe-hosted checkout page
    window.location.href = data.url;
  } catch (err: any) {
    onError(err.message || 'Payment failed. Please try again.');
  }
}

// ── Plan Card ──────────────────────────────────────────────────────────────────
function PlanCard({
  plan,
  annual,
  onBuy,
  loading,
}: {
  plan: (typeof PLANS)[0];
  annual: boolean;
  onBuy: (id: string, billing: string) => void;
  loading: string | null;
}) {
  const price = annual ? plan.annual : plan.monthly;
  const isBuying = loading === plan.id;

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 14,
        background: 'white',
        border: `1.5px solid ${plan.popular ? plan.borderColor : '#e5e7eb'}`,
        padding: '20px 18px 18px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: plan.popular
          ? '0 8px 28px rgba(37,99,235,0.13)'
          : '0 1px 4px rgba(0,0,0,0.04)',
      }}
    >
      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: plan.color,
          borderRadius: '14px 14px 0 0',
        }}
      />

      {/* Popular badge */}
      {plan.badge && (
        <div
          style={{
            position: 'absolute',
            top: -13,
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#2563eb',
            color: 'white',
            fontSize: 10,
            fontWeight: 800,
            padding: '4px 14px',
            borderRadius: 20,
            whiteSpace: 'nowrap',
            letterSpacing: '0.05em',
          }}
        >
          {plan.badge}
        </div>
      )}

      {/* Plan name */}
      <div
        style={{
          fontSize: 10,
          fontWeight: 800,
          color: plan.color,
          letterSpacing: '0.12em',
          marginBottom: 10,
        }}
      >
        {plan.name}
      </div>

      {/* Price */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 2,
          marginBottom: 2,
        }}
      >
        <span
          style={{
            fontSize: 34,
            fontWeight: 800,
            color: '#111827',
            fontFamily: "'Sora', sans-serif",
            lineHeight: 1,
          }}
        >
          ${price}
        </span>
        <span style={{ fontSize: 12, color: '#9ca3af', paddingBottom: 4 }}>
          /mo
        </span>
      </div>

      {/* Annual savings */}
      {annual && (
        <div
          style={{
            fontSize: 11,
            color: '#16a34a',
            fontWeight: 600,
            marginBottom: 6,
          }}
        >
          billed ${plan.annual * 12}/yr · save 20%
        </div>
      )}

      {/* Description */}
      <p
        style={{
          fontSize: 12,
          color: '#6b7280',
          lineHeight: 1.55,
          marginBottom: 14,
          flex: 1,
        }}
      >
        {plan.desc}
      </p>

      {/* Features */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 7,
          marginBottom: 16,
        }}
      >
        {plan.features.map((f) => (
          <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: `${plan.color}18`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Check size={11} color={plan.color} strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 12, color: '#374151', fontWeight: 500 }}>
              {f}
            </span>
          </div>
        ))}
      </div>

      {/* CTA Button */}
      <button
        onClick={() =>
          plan.id !== 'enterprise' &&
          !isBuying &&
          onBuy(plan.id, annual ? 'annual' : 'monthly')
        }
        disabled={isBuying}
        style={{
          width: '100%',
          padding: '11px 0',
          borderRadius: 9,
          fontSize: 13,
          fontWeight: 700,
          cursor:
            plan.id === 'enterprise'
              ? 'default'
              : isBuying
              ? 'not-allowed'
              : 'pointer',
          fontFamily: "'Manrope', sans-serif",
          background: plan.btnBg,
          color: plan.btnColor,
          border: plan.btnBorder,
          opacity: isBuying ? 0.7 : 1,
          transition: 'all 0.18s',
        }}
      >
        {isBuying ? 'Redirecting…' : plan.btnLabel}
      </button>
    </div>
  );
}

// ── Credit Pack Card ───────────────────────────────────────────────────────────
function CreditCard({
  pack,
  onBuy,
  loading,
}: {
  pack: (typeof CREDIT_PACKS)[0];
  onBuy: (id: string) => void;
  loading: string | null;
}) {
  const isBuying = loading === pack.id;

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 14,
        background: 'white',
        border: `1.5px solid ${pack.badge ? pack.borderColor : '#e5e7eb'}`,
        padding: '20px 18px 18px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: pack.badge
          ? `0 4px 18px ${pack.color}18`
          : '0 1px 4px rgba(0,0,0,0.04)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: pack.color,
          borderRadius: '14px 14px 0 0',
        }}
      />

      {pack.badge && (
        <div
          style={{
            position: 'absolute',
            top: -13,
            left: '50%',
            transform: 'translateX(-50%)',
            background: pack.color,
            color: 'white',
            fontSize: 10,
            fontWeight: 800,
            padding: '4px 12px',
            borderRadius: 20,
            whiteSpace: 'nowrap',
            letterSpacing: '0.06em',
          }}
        >
          {pack.badge}
        </div>
      )}

      <div
        style={{
          fontSize: 10,
          fontWeight: 800,
          color: pack.color,
          letterSpacing: '0.12em',
          marginBottom: 10,
        }}
      >
        {pack.name}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 4,
          marginBottom: 2,
        }}
      >
        <span
          style={{
            fontSize: 34,
            fontWeight: 800,
            color: '#111827',
            fontFamily: "'Sora', sans-serif",
            lineHeight: 1,
          }}
        >
          ${pack.price}
        </span>
        <span style={{ fontSize: 12, color: '#9ca3af', paddingBottom: 4 }}>
          one-time
        </span>
      </div>

      <div
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: '#374151',
          marginBottom: 2,
        }}
      >
        {pack.credits.toLocaleString()} scan credits
      </div>
      <div
        style={{
          fontSize: 11,
          color: '#9ca3af',
          marginBottom: 18,
          flex: 1,
        }}
      >
        {pack.perCredit} / credit
      </div>

      <button
        onClick={() => !isBuying && onBuy(pack.id)}
        disabled={isBuying}
        style={{
          width: '100%',
          padding: '11px 0',
          borderRadius: 9,
          fontSize: 13,
          fontWeight: 700,
          cursor: isBuying ? 'not-allowed' : 'pointer',
          fontFamily: "'Manrope', sans-serif",
          background: 'white',
          color: pack.btnColor,
          border: `1.5px solid ${pack.borderColor}`,
          opacity: isBuying ? 0.7 : 1,
          transition: 'all 0.18s',
        }}
      >
        {isBuying ? 'Redirecting…' : 'Buy Pack'}
      </button>
    </div>
  );
}

// ── Main Modal ─────────────────────────────────────────────────────────────────
export default function PricingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'plans' | 'credits'>('plans');
  const [annual, setAnnual] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    msg: string;
    type: 'success' | 'error';
  } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleBuyPlan = (planId: string, billing: string) => {
    setLoading(planId);
    initiatePayment({
      itemType: 'plan',
      itemId: planId,
      billing: billing as 'monthly' | 'annual',
      onError: (msg) => {
        setLoading(null);
        showToast(msg, 'error');
      },
    });
    // Note: on success the page redirects, so setLoading(null) is not needed for success path
  };

  const handleBuyCredits = (packId: string) => {
    setLoading(packId);
    initiatePayment({
      itemType: 'credits',
      itemId: packId,
      billing: 'monthly',
      onError: (msg) => {
        setLoading(null);
        showToast(msg, 'error');
      },
    });
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            style={{
              background: 'white',
              borderRadius: 22,
              width: '100%',
              maxWidth: 1060,
              height: 'min(90vh, 680px)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 40px 100px rgba(0,0,0,0.2)',
            }}
          >
            {/* ── Header ── */}
            <div
              style={{
                padding: '18px 28px 14px',
                borderBottom: '1px solid #f3f4f6',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <h2
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: '#111827',
                      fontFamily: "'Sora', sans-serif",
                      margin: 0,
                      marginBottom: 2,
                    }}
                  >
                    Simple, transparent pricing
                  </h2>
                  <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                    Start free · Scale as you grow · No surprise bills
                  </p>
                </div>

                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                >
                  {/* Plans / Credits tab */}
                  <div
                    style={{
                      display: 'flex',
                      background: '#f3f4f6',
                      borderRadius: 9,
                      padding: 3,
                    }}
                  >
                    {(['plans', 'credits'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setTab(t)}
                        style={{
                          padding: '7px 16px',
                          borderRadius: 7,
                          border: 'none',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          background: tab === t ? 'white' : 'transparent',
                          color: tab === t ? '#111827' : '#6b7280',
                          boxShadow:
                            tab === t
                              ? '0 1px 4px rgba(0,0,0,0.08)'
                              : 'none',
                          fontFamily: "'Manrope', sans-serif",
                          transition: 'all 0.15s',
                        }}
                      >
                        {t === 'plans' ? 'Plans' : 'Scan Credits'}
                      </button>
                    ))}
                  </div>

                  {/* Monthly / Annual toggle */}
                  {tab === 'plans' && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: '#f3f4f6',
                        borderRadius: 9,
                        padding: '7px 14px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          color: annual ? '#9ca3af' : '#111827',
                          fontWeight: 600,
                        }}
                      >
                        Monthly
                      </span>
                      <div
                        onClick={() => setAnnual(!annual)}
                        style={{
                          width: 38,
                          height: 20,
                          borderRadius: 10,
                          cursor: 'pointer',
                          position: 'relative',
                          background: annual ? '#2563eb' : '#d1d5db',
                          transition: 'background 0.2s',
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            top: 2,
                            left: annual ? 19 : 2,
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            background: 'white',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                            transition: 'left 0.2s',
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: 12,
                          color: annual ? '#111827' : '#9ca3af',
                          fontWeight: 600,
                        }}
                      >
                        Annual
                      </span>
                      {annual && (
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            color: '#16a34a',
                            background: '#dcfce7',
                            padding: '2px 7px',
                            borderRadius: 5,
                            border: '1px solid #bbf7d0',
                          }}
                        >
                          -20%
                        </span>
                      )}
                    </div>
                  )}

                  {/* Close */}
                  <button
                    onClick={onClose}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9,
                      border: '1px solid #e5e7eb',
                      background: 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#6b7280',
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* ── Body ── */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '20px 28px 24px',
              }}
            >
              {/* Plans grid */}
              {tab === 'plans' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: 14,
                  }}
                >
                  {PLANS.map((p) => (
                    <PlanCard
                      key={p.id}
                      plan={p}
                      annual={annual}
                      onBuy={handleBuyPlan}
                      loading={loading}
                    />
                  ))}
                </div>
              )}

              {/* Credits tab */}
              {tab === 'credits' && (
                <>
                  {/* Info banner */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 14,
                      background: '#f0f6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: 14,
                      padding: '16px 20px',
                      marginBottom: 20,
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: '#2563eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Zap size={17} color="white" />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#111827',
                          marginBottom: 4,
                          fontFamily: "'Sora', sans-serif",
                        }}
                      >
                        Scan Credits — pay only for what you scan
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: '#6b7280',
                          lineHeight: 1.65,
                          maxWidth: 560,
                        }}
                      >
                        Every plan includes a monthly credit allowance. Need
                        more capacity? Top up anytime with one-time credit
                        packs that <strong>never expire</strong>.
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      color: '#9ca3af',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      textAlign: 'center',
                      marginBottom: 16,
                    }}
                  >
                    TOP-UP SCAN CREDIT PACKS
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 14,
                    }}
                  >
                    {CREDIT_PACKS.map((p) => (
                      <CreditCard
                        key={p.id}
                        pack={p}
                        onBuy={handleBuyCredits}
                        loading={loading}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* Toast notification */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                style={{
                  position: 'fixed',
                  bottom: 32,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background:
                    toast.type === 'success' ? '#111827' : '#dc2626',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: 12,
                  fontSize: 14,
                  fontWeight: 600,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                  zIndex: 2000,
                  whiteSpace: 'nowrap',
                  fontFamily: "'Manrope', sans-serif",
                }}
              >
                {toast.msg}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
