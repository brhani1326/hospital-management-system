import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';

const navItems = [
  { path: '/dashboard',    label: 'Dashboard',    icon: '🏠' },
  { path: '/patients',     label: 'Patients',     icon: '🧑‍⚕️' },
  { path: '/doctors',      label: 'Doctors',      icon: '👨‍⚕️' },
  { path: '/appointments', label: 'Appointments', icon: '📅' },
  { path: '/billing',      label: 'Billing',      icon: '🧾' },
];

export default function Layout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240,
        background: 'var(--sidebar-bg)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 0',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ padding: '0 24px 24px', borderBottom: '1px solid #334155' }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'white' }}>🏥 MediCare</div>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Hospital Management</div>
        </div>

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 16px',
                borderRadius: 10,
                marginBottom: 4,
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: 500,
                color: isActive ? 'white' : 'var(--sidebar-text)',
                background: isActive ? 'var(--sidebar-active)' : 'transparent',
                transition: 'all 0.2s',
              })}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User & Logout */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid #334155' }}>
          <div style={{ color: 'white', fontSize: 13, fontWeight: 600 }}>{user.fullName || user.username}</div>
          <div style={{ color: '#64748b', fontSize: 11, marginBottom: 12 }}>{user.role}</div>
          <button
            onClick={handleLogout}
            style={{
              width: '100%', padding: '8px', background: '#ef4444',
              color: 'white', border: 'none', borderRadius: 8,
              cursor: 'pointer', fontSize: 13, fontWeight: 500,
            }}
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ marginLeft: 240, flex: 1, padding: 32, minHeight: '100vh' }}>
        <Outlet />
      </main>
    </div>
  );
}
