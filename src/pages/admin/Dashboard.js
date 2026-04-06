import React, { useEffect, useState } from 'react';
import API from '../../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/admin/stats'),
      API.get('/admin/users'),
    ]).then(([s, u]) => {
      setStats(s.data);
      setRecentUsers(u.data.slice(0, 8));
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: 'Total Students', value: stats.totalStudents, icon: '🎓', bg: '#e0e7ff' },
    { label: 'Total Faculty', value: stats.totalFaculty, icon: '👨‍🏫', bg: '#d1fae5' },
    { label: 'Total Subjects', value: stats.totalSubjects, icon: '📚', bg: '#fef3c7' },
    { label: 'Attendance Records', value: stats.totalAttendance, icon: '📊', bg: '#fee2e2' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🛡️ Admin Dashboard</h1>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        {statCards.map((s, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-icon" style={{ background: s.bg }}>{s.icon}</div>
            <div>
              <div className="stat-value">{loading ? '...' : s.value ?? 0}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Recent Users</h2>
        {loading ? <div className="loading">Loading...</div> : (
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Status</th><th>Joined</th></tr></thead>
            <tbody>
              {recentUsers.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ fontSize: 13, color: '#6b7280' }}>{u.email}</td>
                  <td>
                    <span className={`badge badge-${u.role === 'student' ? 'primary' : u.role === 'faculty' ? 'success' : 'danger'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ fontSize: 13 }}>{u.department || '—'}</td>
                  <td><span className={`badge badge-${u.isActive ? 'success' : 'danger'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td style={{ fontSize: 13, color: '#6b7280' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
