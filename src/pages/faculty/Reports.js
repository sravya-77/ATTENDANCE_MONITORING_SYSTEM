import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function FacultyReports() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [selected, setSelected] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [threshold, setThreshold] = useState(75);

  useEffect(() => {
    API.get(`/subjects?faculty=${user._id}`).then(r => setSubjects(r.data));
  }, [user._id]);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    API.get(`/attendance/subject/${selected}`)
      .then(r => setRecords(r.data))
      .finally(() => setLoading(false));
  }, [selected]);

  // Summarise by student
  const summary = {};
  records.forEach(r => {
    const id = r.student?._id;
    if (!id) return;
    if (!summary[id]) summary[id] = { student: r.student, present: 0, absent: 0, late: 0, total: 0 };
    summary[id][r.status]++;
    summary[id].total++;
  });
  const rows = Object.values(summary).map(s => ({
    ...s,
    pct: s.total > 0 ? ((s.present + s.late * 0.5) / s.total * 100).toFixed(1) : 0,
  }));

  const low = rows.filter(r => r.pct < threshold);

  const chartData = {
    labels: rows.map(r => r.student.rollNo || r.student.name),
    datasets: [{
      label: 'Attendance %',
      data: rows.map(r => r.pct),
      backgroundColor: rows.map(r => r.pct >= 75 ? '#10b981' : r.pct >= 60 ? '#f59e0b' : '#ef4444'),
      borderRadius: 6,
    }],
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📈 Attendance Reports</h1>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Select Subject</label>
            <select value={selected} onChange={e => setSelected(e.target.value)}>
              <option value="">-- Choose Subject --</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Low Attendance Threshold: <strong>{threshold}%</strong></label>
            <input type="range" min={50} max={90} value={threshold} onChange={e => setThreshold(e.target.value)} />
          </div>
        </div>
      </div>

      {loading && <div className="loading">Loading records...</div>}

      {rows.length > 0 && !loading && (
        <>
          {/* Stats */}
          <div className="grid-3" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#e0e7ff' }}>👥</div>
              <div><div className="stat-value">{rows.length}</div><div className="stat-label">Total Students</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#d1fae5' }}>✅</div>
              <div><div className="stat-value">{rows.filter(r => r.pct >= threshold).length}</div><div className="stat-label">Above Threshold</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#fee2e2' }}>⚠️</div>
              <div><div className="stat-value">{low.length}</div><div className="stat-label">Below Threshold</div></div>
            </div>
          </div>

          {/* Chart */}
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Student-wise Attendance Chart</h3>
            <Bar data={chartData} options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: { y: { min: 0, max: 100, ticks: { callback: v => v + '%' } } }
            }} />
          </div>

          {/* Table */}
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Detailed Report</h3>
            <table>
              <thead>
                <tr><th>Student</th><th>Roll No</th><th>Present</th><th>Absent</th><th>Late</th><th>Total</th><th>%</th></tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{r.student.name}</td>
                    <td>{r.student.rollNo}</td>
                    <td style={{ color: '#10b981' }}>{r.present}</td>
                    <td style={{ color: '#ef4444' }}>{r.absent}</td>
                    <td style={{ color: '#f59e0b' }}>{r.late}</td>
                    <td>{r.total}</td>
                    <td><span className={`badge badge-${r.pct >= 75 ? 'success' : r.pct >= 60 ? 'warning' : 'danger'}`}>{r.pct}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {selected && rows.length === 0 && !loading && (
        <div className="card empty-state">No attendance records found for this subject.</div>
      )}
    </div>
  );
}
