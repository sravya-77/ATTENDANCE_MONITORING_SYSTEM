import React, { useEffect, useState } from 'react';
import API from '../../utils/api';
import { toast } from 'react-toastify';

export default function ManageLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewNote, setReviewNote] = useState({});

  const fetch = () => API.get('/leaves').then(r => setLeaves(r.data)).finally(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const review = async (id, status) => {
    try {
      await API.put(`/leaves/${id}`, { status, reviewNote: reviewNote[id] || '' });
      toast.success(`Leave ${status}`);
      fetch();
    } catch {
      toast.error('Failed to update leave');
    }
  };

  const pending = leaves.filter(l => l.status === 'pending');
  const reviewed = leaves.filter(l => l.status !== 'pending');

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📋 Manage Leaves</h1>
        <span className="badge badge-warning" style={{ fontSize: 14, padding: '6px 14px' }}>
          {pending.length} Pending
        </span>
      </div>

      {/* Pending */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>⏳ Pending Applications</h3>
        {loading ? <div className="loading">Loading...</div> : pending.length === 0 ? (
          <div className="empty-state">No pending leave applications 🎉</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {pending.map(l => (
              <div key={l._id} style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>{l.student?.name}</span>
                    <span style={{ marginLeft: 8, color: '#6b7280', fontSize: 13 }}>{l.student?.rollNo}</span>
                    <span style={{ marginLeft: 8, color: '#6b7280', fontSize: 13 }}>{l.student?.department}</span>
                  </div>
                  <span style={{ color: '#6b7280', fontSize: 13 }}>
                    {new Date(l.fromDate).toLocaleDateString()} → {new Date(l.toDate).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ fontSize: 14, color: '#374151', marginBottom: 12 }}><strong>Reason:</strong> {l.reason}</p>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    placeholder="Review note (optional)"
                    value={reviewNote[l._id] || ''}
                    onChange={e => setReviewNote({ ...reviewNote, [l._id]: e.target.value })}
                    style={{ flex: 1, minWidth: 200, padding: '6px 10px', fontSize: 13 }}
                  />
                  <button className="btn btn-success" style={{ fontSize: 13, padding: '6px 14px' }} onClick={() => review(l._id, 'approved')}>✅ Approve</button>
                  <button className="btn btn-danger" style={{ fontSize: 13, padding: '6px 14px' }} onClick={() => review(l._id, 'rejected')}>❌ Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviewed */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>📜 Reviewed Applications</h3>
        {reviewed.length === 0 ? <div className="empty-state">No reviewed applications yet.</div> : (
          <table>
            <thead><tr><th>Student</th><th>Dates</th><th>Reason</th><th>Status</th><th>Note</th></tr></thead>
            <tbody>
              {reviewed.map(l => (
                <tr key={l._id}>
                  <td><div style={{ fontWeight: 500 }}>{l.student?.name}</div><div style={{ fontSize: 12, color: '#6b7280' }}>{l.student?.rollNo}</div></td>
                  <td style={{ fontSize: 13 }}>{new Date(l.fromDate).toLocaleDateString()} → {new Date(l.toDate).toLocaleDateString()}</td>
                  <td style={{ maxWidth: 180, fontSize: 13 }}>{l.reason}</td>
                  <td><span className={`badge badge-${l.status === 'approved' ? 'success' : 'danger'}`}>{l.status}</span></td>
                  <td style={{ fontSize: 13, color: '#6b7280' }}>{l.reviewNote || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
