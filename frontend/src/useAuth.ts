// src/hooks/useAuth.ts
// ─── Drop this in your src/hooks/ folder ─────────────────────────────────────

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'developer' | 'institute';
  avatar: string;
  org_id: string | null;
  org_name: string;
  provider: 'email' | 'google' | 'github' | 'gitlab';
  plan?: string;
  scan_credits?: number;
}

export function useAuth() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const token = () => localStorage.getItem('token');

  const fetchMe = async () => {
    const t = token();
    if (!t) return;
    try {
      const res = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${t}` } });
      if (res.ok) {
        const u = await res.json();
        setUser(u);
        localStorage.setItem('user', JSON.stringify(u));
      } else {
        logout();
      }
    } catch { /* offline */ }
  };

  useEffect(() => { fetchMe(); }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const authHeader = () => ({ Authorization: `Bearer ${token()}` });

  return { user, loading, setLoading, logout, fetchMe, authHeader, token };
}

// ─── API helper ───────────────────────────────────────────────────────────────
export const api = {
  base: API,
  get: (path: string, token?: string) =>
    fetch(`${API}${path}`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      .then(r => r.json()),
  post: (path: string, body: unknown, token?: string) =>
    fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    }).then(r => r.json()),
};
