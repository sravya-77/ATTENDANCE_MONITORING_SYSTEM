import React, { useEffect, useState } from 'react';
import API from '../../utils/api';
import { toast } from 'react-toastify';

export default function StudentLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({ fromDate: '', toDate: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchLeaves = () => API.get('/leaves').then(r => setLeaves(r.data));
  useEffect(() => { fetchLeaves(); }, []);

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/leaves', form);
      toast.success('Leave application submitted!');
      setForm({ fromDate: '', toDate: '', reason: '' });
      setShowForm(false);
      fetchLeaves();
    } catch (err) {
      toast.error('Failed to submit leave');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📝 Leave Requests</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Apply for Leave'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>New Leave Application</h3>
          <form onSubmit={submit}>
            <div className="grid-2">
              <div className="form-group">
                <label>From Date</label>
                <input type="date" name="fromDate" value={form.fromDate} onChange={handle} required />
              </div>
              <div className="form-group">
                <label>To Date</label>
                <input type="date" name="toDate" value={form.toDate} onChange={handle} required />
              </div>
            </div>
            <div className="form-group">
              <label>Reason</label>
              <textarea name="reason" rows={3} placeholder="Explain the reason for leave..." value={form.reason} onChange={handle} required />
            </div>
            <button className="btn btn-primary" disabled={loading}>{loading ? 'Submitting...' : 'Submit Application'}</button>
          </form>
        </div>
      )}

      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>My Applications</h3>
        {leaves.length === 0 ? <div className="empty-state">No leave applications yet.</div> : (
          <table>
            <thead><tr><th>From</th><th>To</th><th>Reason</th><th>Status</th><th>Review Note</th></tr></thead>
            <tbody>
              {leaves.map(l => (
                <tr key={l._id}>
                  <td>{new Date(l.fromDate).toLocaleDateString()}</td>
                  <td>{new Date(l.toDate).toLocaleDateString()}</td>
                  <td style={{ maxWidth: 200 }}>{l.reason}</td>
                  <td><span className={`badge badge-${l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'danger' : 'warning'}`}>{l.status}</span></td>
                  <td style={{ color: '#6b7280', fontSize: 13 }}>{l.reviewNote || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
