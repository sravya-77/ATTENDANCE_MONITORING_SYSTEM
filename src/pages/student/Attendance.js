import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';

export default function StudentAttendance() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/attendance/student/${user._id}`)
      .then(r => setAttendance(r.data))
      .finally(() => setLoading(false));
  }, [user._id]);

  const getStatus = pct => {
    if (pct >= 75) return { label: 'Safe', cls: 'success' };
    if (pct >= 60) return { label: 'Warning', cls: 'warning' };
    return { label: 'Danger', cls: 'danger' };
  };

  const classesNeeded = (present, total) => {
    if ((present / total) * 100 >= 75) return null;
    let n = 0;
    while (((present + n) / (total + n)) * 100 < 75) n++;
    return n;
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📊 My Attendance</h1>
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {attendance.map((s, i) => {
            const status = getStatus(s.percentage);
            const needed = classesNeeded(s.present, s.total);
            return (
              <div className="card" key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 600 }}>{s.subject.name}</h3>
                    <p style={{ color: '#6b7280', fontSize: 13 }}>Code: {s.subject.code}</p>
                  </div>
                  <span className={`badge badge-${status.cls}`} style={{ fontSize: 14, padding: '6px 14px' }}>
                    {s.percentage}% — {status.label}
                  </span>
                </div>

                {/* Progress bar */}
                <div style={{ margin: '16px 0 8px' }}>
                  <div style={{ height: 10, background: '#e5e7eb', borderRadius: 5, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 5,
                      width: `${Math.min(s.percentage, 100)}%`,
                      background: s.percentage >= 75 ? '#10b981' : s.percentage >= 60 ? '#f59e0b' : '#ef4444',
                      transition: 'width 0.5s',
                    }} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 24, fontSize: 13, color: '#6b7280' }}>
                  <span>✅ Present: <strong>{s.present}</strong></span>
                  <span>❌ Absent: <strong>{s.absent}</strong></span>
                  <span>🕐 Late: <strong>{s.late}</strong></span>
                  <span>📅 Total: <strong>{s.total}</strong></span>
                </div>

                {needed && (
                  <div style={{ marginTop: 12, padding: '8px 12px', background: '#fef3c7', borderRadius: 8, fontSize: 13, color: '#92400e' }}>
                    ⚠️ You need to attend <strong>{needed}</strong> more consecutive classes to reach 75%.
                  </div>
                )}
              </div>
            );
          })}
          {attendance.length === 0 && <div className="empty-state">No attendance records found.</div>}
        </div>
      )}
    </div>
  );
}
