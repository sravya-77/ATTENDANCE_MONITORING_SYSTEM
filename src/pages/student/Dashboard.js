import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(ArcElement, Tooltip, Legend);

export default function StudentDashboard() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/attendance/student/${user._id}`)
      .then(r => setAttendance(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user._id]);

  const overall = attendance.length > 0
    ? (attendance.reduce((a, s) => a + parseFloat(s.percentage), 0) / attendance.length).toFixed(1)
    : 0;

  const getColor = pct => pct >= 75 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">👋 Welcome, {user.name}!</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>{user.department} | Semester {user.semester} | Roll: {user.rollNo}</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e0e7ff' }}>📚</div>
          <div><div className="stat-value">{attendance.length}</div><div className="stat-label">Subjects</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: overall >= 75 ? '#d1fae5' : '#fee2e2' }}>
            {overall >= 75 ? '✅' : '⚠️'}
          </div>
          <div>
            <div className="stat-value" style={{ color: getColor(overall) }}>{overall}%</div>
            <div className="stat-label">Overall Attendance</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>🟢</div>
          <div>
            <div className="stat-value">{attendance.filter(s => s.percentage >= 75).length}</div>
            <div className="stat-label">Safe Subjects</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>🔴</div>
          <div>
            <div className="stat-value">{attendance.filter(s => s.percentage < 75).length}</div>
            <div className="stat-label">Low Attendance</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Subject-wise table */}
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Subject-wise Attendance</h2>
          {loading ? <div className="loading">Loading...</div> : (
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Present</th>
                  <th>Total</th>
                  <th>%</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((s, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{s.subject.name}</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>{s.subject.code}</div>
                    </td>
                    <td>{s.present}</td>
                    <td>{s.total}</td>
                    <td>
                      <span className={`badge badge-${s.percentage >= 75 ? 'success' : s.percentage >= 60 ? 'warning' : 'danger'}`}>
                        {s.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
                {attendance.length === 0 && (
                  <tr><td colSpan="4" className="empty-state">No attendance records yet</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Chart */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, alignSelf: 'flex-start' }}>Attendance Overview</h2>
          {attendance.length > 0 ? (
            <Doughnut
              data={{
                labels: attendance.map(s => s.subject.code),
                datasets: [{
                  data: attendance.map(s => s.percentage),
                  backgroundColor: attendance.map(s => getColor(s.percentage)),
                  borderWidth: 2,
                }],
              }}
              options={{ plugins: { legend: { position: 'bottom' } }, cutout: '65%' }}
            />
          ) : (
            <div className="empty-state">No data to display</div>
          )}
          {overall < 75 && attendance.length > 0 && (
            <div style={{
              marginTop: 16, padding: '10px 14px', background: '#fee2e2',
              borderRadius: 8, fontSize: 13, color: '#991b1b', width: '100%',
            }}>
              ⚠️ Your overall attendance is below 75%. Please attend more classes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
