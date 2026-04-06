import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import API from '../../utils/api';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [lowAlert, setLowAlert] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get(`/subjects?faculty=${user._id}`),
      API.get('/attendance/report/low?threshold=75'),
    ]).then(([s, l]) => {
      setSubjects(s.data);
      setLowAlert(l.data);
    }).finally(() => setLoading(false));
  }, [user._id]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">👋 Hello, {user.name}!</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>Faculty | {user.department}</p>
        </div>
        <Link to="/faculty/mark-attendance" className="btn btn-primary">✅ Mark Attendance</Link>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e0e7ff' }}>📚</div>
          <div><div className="stat-value">{subjects.length}</div><div className="stat-label">My Subjects</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>⚠️</div>
          <div><div className="stat-value">{lowAlert.length}</div><div className="stat-label">Low Attendance Alerts</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>📅</div>
          <div>
            <div className="stat-value">{subjects.reduce((a, s) => a + s.totalClasses, 0)}</div>
            <div className="stat-label">Total Classes Held</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* My subjects */}
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>My Subjects</h2>
          {loading ? <div className="loading">Loading...</div> : (
            <table>
              <thead><tr><th>Subject</th><th>Code</th><th>Dept</th><th>Classes</th></tr></thead>
              <tbody>
                {subjects.map(s => (
                  <tr key={s._id}>
                    <td><div style={{ fontWeight: 500 }}>{s.name}</div></td>
                    <td><span className="badge badge-primary">{s.code}</span></td>
                    <td style={{ fontSize: 13, color: '#6b7280' }}>{s.department}</td>
                    <td>{s.totalClasses}</td>
                  </tr>
                ))}
                {subjects.length === 0 && <tr><td colSpan="4" className="empty-state">No subjects assigned yet</td></tr>}
              </tbody>
            </table>
          )}
        </div>

        {/* Low attendance alerts */}
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>⚠️ Low Attendance Alerts</h2>
          {loading ? <div className="loading">Loading...</div> : (
            lowAlert.length === 0
              ? <div className="empty-state">All students have good attendance 🎉</div>
              : <table>
                  <thead><tr><th>Student</th><th>Subject</th><th>%</th></tr></thead>
                  <tbody>
                    {lowAlert.slice(0, 8).map((a, i) => (
                      <tr key={i}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{a.student.name}</div>
                          <div style={{ fontSize: 12, color: '#6b7280' }}>{a.student.rollNo}</div>
                        </td>
                        <td style={{ fontSize: 13 }}>{a.subject}</td>
                        <td><span className="badge badge-danger">{a.percentage}%</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
          )}
        </div>
      </div>
    </div>
  );
}
