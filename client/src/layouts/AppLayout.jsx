import { useEffect, useState } from 'react';
import { FiBarChart2, FiBell, FiChevronLeft, FiCreditCard, FiFileText, FiGrid, FiLogOut, FiMenu, FiMoon, FiPieChart, FiPlus, FiSettings, FiSun, FiX } from 'react-icons/fi';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Modal from '../components/Modal.jsx';
import Toast from '../components/Toast.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFinance } from '../context/FinanceContext.jsx';

const navigation = [{ to: '/', label: 'Overview', icon: FiGrid }, { to: '/transactions', label: 'Transactions', icon: FiCreditCard }, { to: '/budget', label: 'Budget', icon: FiPieChart }, { to: '/analytics', label: 'Analytics', icon: FiBarChart2 }, { to: '/reports', label: 'Reports', icon: FiFileText }];
const titles = { '/': ['Overview', 'Here’s what’s happening with your money.'], '/transactions': ['Transactions', 'Track and organize every movement.'], '/budget': ['Monthly Budget', 'Stay on track with thoughtful limits.'], '/analytics': ['Analytics', 'Understand the patterns behind your spending.'], '/reports': ['Reports', 'Export a clear record of your finances.'], '/profile': ['Profile & Settings', 'Manage your account and preferences.'] };

export default function AppLayout() {
  const { user, logout, demoMode } = useAuth(); const { toast } = useFinance(); const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false); const [collapsed, setCollapsed] = useState(false); const [addOpen, setAddOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('fintrack_theme') !== 'light');
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('fintrack_theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => setMobileOpen(false), [location.pathname]);
  const [title, subtitle] = titles[location.pathname] || titles['/'];
  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}><div className="sidebar-head"><Logo compact={collapsed} /><button className="mobile-close icon-button" onClick={() => setMobileOpen(false)}><FiX /></button></div><nav>{navigation.map(({ to, label, icon: Icon }) => <NavLink to={to} end={to === '/'} key={to}><Icon /><span>{label}</span></NavLink>)}</nav><div className="sidebar-bottom"><NavLink to="/profile"><FiSettings /><span>Settings</span></NavLink><button onClick={logout}><FiLogOut /><span>Logout</span></button><div className="user-mini"><span>{user.name.slice(0, 2).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div></div><button className="collapse-button" onClick={() => setCollapsed(!collapsed)}><FiChevronLeft /></button></aside>
    {mobileOpen && <div className="sidebar-scrim" onClick={() => setMobileOpen(false)} />}
    <div className="main-area"><header className="topbar"><button className="menu-button icon-button" onClick={() => setMobileOpen(true)}><FiMenu /></button><div className="page-title"><h1>{title}</h1><p>{subtitle}</p></div><div className="top-actions">{demoMode && <span className="demo-badge">Demo mode</span>}<button className="icon-button" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <FiSun /> : <FiMoon />}</button><button className="icon-button has-dot" aria-label="Notifications"><FiBell /></button><NavLink to="/profile" className="avatar">{user.name.slice(0, 2).toUpperCase()}</NavLink><button className="button primary add-top" onClick={() => setAddOpen(true)}><FiPlus /> Add transaction</button></div></header><main className="content"><Outlet context={{ openTransaction: () => setAddOpen(true) }} /></main></div>
    <button className="mobile-fab" onClick={() => setAddOpen(true)}><FiPlus /></button><Modal open={addOpen} title="Add transaction" onClose={() => setAddOpen(false)}><TransactionForm onDone={() => setAddOpen(false)} /></Modal><Toast toast={toast} />
  </div>;
}
