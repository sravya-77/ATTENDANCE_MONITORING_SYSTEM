import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = {
  student: [
    { to: '/student/dashboard', label: '🏠 Dashboard' },
    { to: '/student/attendance', label: '📊 My Attendance' },
    { to: '/student/leaves', label: '📝 Leave Requests' },
  ],
  faculty: [
    { to: '/faculty/dashboard', label: '🏠 Dashboard' },
    { to: '/faculty/mark-attendance', label: '✅ Mark Attendance' },
    { to: '/faculty/reports', label: '📈 Reports' },
    { to: '/faculty/leaves', label: '📋 Manage Leaves' },
  ],
  admin: [
    { to: '/admin/dashboard', label: '🏠 Dashboard' },
    { to: '/admin/users', label: '👥 Manage Users' },
    { to: '/admin/subjects', label: '📚 Manage Subjects' },
  ],
};

const roleColors = { student: '#4f46e5', faculty: '#059669', admin: '#dc2626' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const items = navItems[user?.role] || [];
  const color = roleColors[user?.role] || '#4f46e5';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 240 : 64, background: '#1e1b4b',
        display: 'flex', flexDirection: 'column', transition: 'width 0.2s',
        overflow: 'hidden', flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 16, whiteSpace: 'nowrap' }}>
            {sidebarOpen ? '🎓 AttendMS' : '🎓'}
          </div>
          {sidebarOpen && (
            <div style={{ color: '#a5b4fc', fontSize: 12, marginTop: 4, textTransform: 'capitalize' }}>
              {user?.role} portal
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '12px 8px' }}>
          {items.map(item => (
            <NavLink key={item.to} to={item.to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8, marginBottom: 4,
              color: isActive ? '#fff' : '#a5b4fc',
              background: isActive ? color : 'transparent',
              textDecoration: 'none', fontSize: 14, whiteSpace: 'nowrap',
              transition: 'all 0.15s',
            })}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User info + logout */}
        <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {sidebarOpen && (
            <div style={{ color: '#e0e7ff', fontSize: 13, marginBottom: 10 }}>
              <div style={{ fontWeight: 600 }}>{user?.name}</div>
              <div style={{ color: '#a5b4fc', fontSize: 11 }}>{user?.email}</div>
            </div>
          )}
          <button onClick={handleLogout} className="btn btn-outline" style={{
            width: '100%', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)',
            justifyContent: 'center', fontSize: 13,
          }}>
            {sidebarOpen ? '🚪 Logout' : '🚪'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{
          background: '#fff', padding: '0 24px', height: 60,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)', flexShrink: 0,
        }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
            background: 'none', border: 'none', cursor: 'pointer', fontSize: 20,
          }}>☰</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: color, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 15,
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'capitalize' }}>{user?.role}</div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
