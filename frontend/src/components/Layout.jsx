import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { api } from "../services/api.js";
import { getUserRole, PORTAL_META, ROLES } from "../utils/roles.js";
import ChatWidget from "./ChatWidget.jsx";
import Disclaimer from "./Disclaimer.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const NAV_BY_ROLE = {
  [ROLES.ADMIN]: [
    { to: "/admin", label: "Dashboard", icon: "▦", end: true },
    { to: "/admin/cases", label: "Case Management", icon: "☰", end: true },
    { to: "/admin/cases/new", label: "Create Case", icon: "+" },
    { to: "/admin/pa", label: "Prior Authorization", icon: "✓" },
    { to: "/admin/policies", label: "Policy Management", icon: "▤" },
    { to: "/admin/staff", label: "Staff Overview", icon: "👥" },
    { to: "/admin/analytics", label: "Analytics & Reports", icon: "📊" },
    { to: "/admin/settings", label: "Admin Settings", icon: "⚙" },
  ],
  [ROLES.STAFF]: [
    { to: "/staff", label: "Staff Dashboard", icon: "▦", end: true },
    { to: "/staff/cases", label: "Case Queue", icon: "☰", end: true },
    { to: "/staff/cases/new", label: "Intake Case", icon: "+" },
    { to: "/staff/pa", label: "PA Assistant", icon: "✓" },
    { to: "/staff/policies", label: "Policy Search", icon: "▤" },
  ],
  [ROLES.CUSTOMER]: [
    { to: "/customer", label: "My Dashboard", icon: "▦", end: true },
    { to: "/customer/submit", label: "Submit a New Case", icon: "+" },
    { to: "/customer/cases", label: "My Cases", icon: "☰", end: true },
    { to: "/customer/profile", label: "My Profile", icon: "👤" },
  ],
};

export default function Layout({ user, onLogout, children }) {
  const navigate = useNavigate();
  const role = getUserRole(user);
  const portal = PORTAL_META[role] || PORTAL_META[ROLES.STAFF];
  const navItems = NAV_BY_ROLE[role] || NAV_BY_ROLE[ROLES.STAFF];
  const isInternal = role === ROLES.ADMIN || role === ROLES.STAFF;

  const [aiStatus, setAiStatus] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isInternal) return;
    api.getAiStatus().then(setAiStatus).catch(() => setAiStatus(null));
  }, [isInternal]);

  async function handleLogout() {
    await api.logout().catch(() => {});
    onLogout();
    navigate("/landing");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`} aria-label="Portal navigation">
        <div className="brand">
          <span className="brand-mark">Rx</span>
          <div>
            <div className="brand-name">RxResolveAI</div>
            <div className="brand-sub">{portal.subtitle}</div>
          </div>
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>
        </div>

        <div className="sidebar-portal-tag">
          <span className={`portal-badge ${portal.badgeClass}`}>{portal.label}</span>
        </div>

        <nav className="nav" onClick={() => setMenuOpen(false)}>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="nav-link">
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-controls">
            <ThemeToggle className="sidebar-theme-toggle" />
          </div>

          {isInternal && aiStatus && (
            <div className={`ai-pill ${aiStatus.available ? "on" : "off"}`} title={aiStatus.detail}>
              <span className="dot" />
              {aiStatus.available ? `Local AI: ${aiStatus.model}` : "Rule-based mode"}
            </div>
          )}

          <div className="user-box">
            <div className="user-info">
              <div className="user-avatar">{user.username.charAt(0).toUpperCase()}</div>
              <div>
                <div className="user-name">{user.full_name || user.username}</div>
                <div className="muted small">@{user.username}</div>
              </div>
            </div>
            <button type="button" className="btn btn-ghost btn-sm logout-btn" onClick={handleLogout} title="Log out">
              Log out
            </button>
          </div>
        </div>
      </aside>

      <div className="workspace-column">
        <header className="topbar">
          <div className="topbar-left">
            <span className={`portal-badge ${portal.badgeClass}`}>{portal.label}</span>
            <span className="muted small topbar-subtitle">{portal.subtitle}</span>
          </div>
          <div className="topbar-right">
            <NavLink to="/landing" className="btn btn-ghost btn-sm">
              Overview
            </NavLink>
            <ThemeToggle />
          </div>
        </header>

        <main className="main">
          {isInternal ? (
            <Disclaimer />
          ) : (
            <div className="disclaimer" role="note">
              <strong>Demo Support Portal.</strong> Information displayed here is for demonstration using synthetic sample
              data only and does not constitute medical advice.
            </div>
          )}
          {children}
        </main>
      </div>

      {isInternal && <ChatWidget />}
    </div>
  );
}
