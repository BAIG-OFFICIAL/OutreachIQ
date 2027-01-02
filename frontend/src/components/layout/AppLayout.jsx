import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  FiBarChart2,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiClipboard,
  FiCommand,
  FiHome,
  FiInbox,
  FiLogOut,
  FiMail,
  FiMenu,
  FiSearch,
  FiSettings,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import Notice from '../common/Notice';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: FiHome, end: true },
  { to: '/leads', label: 'Leads', icon: FiUsers },
  { to: '/campaigns', label: 'Campaigns', icon: FiCommand },
  { to: '/outreach', label: 'Email studio', icon: FiMail },
  { to: '/follow-ups', label: 'Follow-ups', icon: FiClipboard },
  { to: '/replies', label: 'Replies', icon: FiInbox },
  { to: '/analytics', label: 'Analytics', icon: FiBarChart2 },
  { to: '/templates', label: 'Templates', icon: FiSearch },
  { to: '/settings', label: 'Workspace settings', icon: FiSettings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  };

  const currentPage = NAV_ITEMS.find(({ to, end }) => (
    end ? location.pathname === to : location.pathname === to || location.pathname.startsWith(`${to}/`)
  ));

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''} ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">
            <img alt="" className="brand-logo-animation" src="/assets/outreachiq-logo-animation.gif" />
          </span>
          <span className="brand-name">Outreach<span>IQ</span></span>
          <button
            aria-label="Close navigation"
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
            type="button"
          >
            <FiX />
          </button>
          <button
            aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            aria-expanded={!sidebarCollapsed}
            className="sidebar-collapse"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            title={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            type="button"
          >
            {sidebarCollapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>
        </div>

        <div className="workspace-switcher">
          <span className="workspace-avatar">{(user?.organization?.name || 'O').charAt(0).toUpperCase()}</span>
          <span className="workspace-label">
            <strong>{user?.organization?.name || 'Workspace'}</strong>
            <small>{user?.role || 'member'} workspace</small>
          </span>
          <FiChevronDown aria-hidden="true" className="switcher-chevron" />
        </div>

        <span className="nav-label">WORKSPACE</span>
        <nav aria-label="Main navigation" className="main-nav" id="primary-navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              end={end}
              key={to}
              onClick={() => setMenuOpen(false)}
              to={to}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-footer">
            <span className="footer-avatar">{(user?.name || 'U').charAt(0).toUpperCase()}</span>
            <span className="footer-user">
              <strong>{user?.name || 'Workspace user'}</strong>
              <small>{user?.email || ''}</small>
            </span>
            <button
              aria-label="Sign out"
              className="icon-action"
              onClick={handleLogout}
              title="Sign out"
              type="button"
            >
              <FiLogOut />
            </button>
          </div>
        </div>
      </aside>

      {menuOpen && <button className="nav-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} type="button" />}

      <main className={`main-column ${sidebarCollapsed ? 'main-column-collapsed' : ''}`}>
        <header className="topbar">
          <button
            aria-label="Open navigation"
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            className="mobile-menu"
            onClick={() => setMenuOpen(true)}
            type="button"
          >
            <FiMenu />
          </button>
          <div className="breadcrumb">
            <span>{user?.organization?.name || 'Workspace'}</span>
            <span className="breadcrumb-divider">/</span>
            <span className="breadcrumb-current">{currentPage?.label || 'Workspace'}</span>
          </div>
          <div className="topbar-right">
            <span className="topbar-preview-label">Preview mode</span>
            <span className="topbar-user">{(user?.name || 'U').charAt(0).toUpperCase()}</span>
          </div>
        </header>
        <div className="content-area">
          <Notice notice={logoutError ? { type: 'error', text: logoutError } : null} onDismiss={() => setLogoutError('')} />
          <Outlet />
          <footer className="page-footer">
            <span>OutreachIQ <span className="footer-separator">·</span> {user?.organization?.name}</span>
            <span>Thoughtful outreach, built around relationships.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
