import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);
const demoMode = import.meta.env.VITE_DEMO_MODE !== 'false';
const demoUser = { _id: 'demo-user', name: 'Aarav Sharma', email: 'aarav@example.com', createdAt: new Date('2025-01-15').toISOString() };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('fintrack_user') || 'null'));
  const [loading, setLoading] = useState(false);
  const persist = (nextUser, token = 'demo-session') => {
    localStorage.setItem('fintrack_user', JSON.stringify(nextUser));
    localStorage.setItem('fintrack_token', token);
    setUser(nextUser);
  };
  const authenticate = async (mode, values) => {
    setLoading(true);
    try {
      if (demoMode) {
        const next = mode === 'register' ? { ...demoUser, name: values.name, email: values.email, createdAt: new Date().toISOString() } : demoUser;
        if (mode === 'register') {
          localStorage.setItem('fintrack_transactions', '[]');
          localStorage.setItem('fintrack_budgets', '{}');
          window.dispatchEvent(new CustomEvent('fintrack:reset-finances'));
        }
        persist(next);
        return;
      }
      const { data } = await api.post(`/auth/${mode}`, values);
      persist(data.data.user, data.data.token);
    } finally { setLoading(false); }
  };
  const logout = () => { localStorage.removeItem('fintrack_user'); localStorage.removeItem('fintrack_token'); setUser(null); };
  const updateUser = async (values) => {
    if (demoMode) persist({ ...user, ...values }, localStorage.getItem('fintrack_token'));
    else { const { data } = await api.put('/auth/profile', values); persist(data.data.user, localStorage.getItem('fintrack_token')); }
  };
  const changePassword = async (values) => { if (!demoMode) await api.put('/auth/change-password', values); };
  useEffect(() => { const handler = () => !demoMode && logout(); window.addEventListener('fintrack:unauthorized', handler); return () => window.removeEventListener('fintrack:unauthorized', handler); }, []);
  const value = { user, loading, demoMode, authenticate, logout, updateUser, changePassword };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
