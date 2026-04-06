import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import { toast } from 'react-toastify';

export default function MarkAttendance() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    API.get(`/subjects?faculty=${user._id}`).then(r => setSubjects(r.data));
  }, [user._id]);

  useEffect(() => {
    if (!selectedSubject) return;
    const sub = subjects.find(s => s._id === selectedSubject);
    if (!sub) return;
    API.get(`/students?department=${sub.department}&semester=${sub.semester}`).then(r => {
      setStudents(r.data);
      setRecords(r.data.map(s => ({ studentId: s._id, status: 'present', remarks: '' })));
    });
    setSubmitted(false);
  }, [selectedSubject, subjects]);

  const updateRecord = (studentId, field, value) => {
    setRecords(prev => prev.map(r => r.studentId === studentId ? { ...r, [field]: value } : r));
  };

  const markAll = (status) => {
    setRecords(prev => prev.map(r => ({ ...r, status })));
  };

  const submit = async () => {
    if (!selectedSubject || records.length === 0) return toast.error('Select subject and students first');
    setLoading(true);
    try {
      await API.post('/attendance/mark', { subjectId: selectedSubject, date, records });
      toast.success('Attendance marked successfully!');
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setLoading(false);
    }
  };

  const presentCount = records.filter(r => r.status === 'present').length;
  const absentCount = records.filter(r => r.status === 'absent').length;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">✅ Mark Attendance</h1>
      </div>

      {/* Controls */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Select Subject</label>
            <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
              <option value="">-- Choose Subject --</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} max={new Date().toISOString().split('T')[0]} />
          </div>
        </div>
      </div>

      {students.length > 0 && (
        <div className="card">
          {/* Summary bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
              <span style={{ color: '#10b981', fontWeight: 600 }}>✅ Present: {presentCount}</span>
              <span style={{ color: '#ef4444', fontWeight: 600 }}>❌ Absent: {absentCount}</span>
              <span style={{ color: '#6b7280' }}>Total: {students.length}</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-success" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => markAll('present')}>Mark All Present</button>
              <button className="btn btn-danger" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => markAll('absent')}>Mark All Absent</button>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Roll No</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => {
                const rec = records.find(r => r.studentId === s._id);
                return (
                  <tr key={s._id}>
                    <td style={{ color: '#6b7280' }}>{i + 1}</td>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td><span className="badge badge-primary">{s.rollNo}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {['present', 'absent', 'late'].map(st => (
                          <button key={st} onClick={() => updateRecord(s._id, 'status', st)}
                            style={{
                              padding: '4px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
                              fontSize: 12, fontWeight: 500,
                              background: rec?.status === st
                                ? st === 'present' ? '#10b981' : st === 'absent' ? '#ef4444' : '#f59e0b'
                                : '#f3f4f6',
                              color: rec?.status === st ? '#fff' : '#6b7280',
                            }}>
                            {st.charAt(0).toUpperCase() + st.slice(1)}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td>
                      <input style={{ width: 140, padding: '4px 8px', fontSize: 12 }}
                        placeholder="Optional note"
                        value={rec?.remarks || ''}
                        onChange={e => updateRecord(s._id, 'remarks', e.target.value)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
            <button className="btn btn-primary" onClick={submit} disabled={loading || submitted}>
              {loading ? 'Saving...' : submitted ? '✅ Saved!' : '💾 Submit Attendance'}
            </button>
          </div>
        </div>
      )}

      {selectedSubject && students.length === 0 && (
        <div className="card empty-state">No students found for this subject's department and semester.</div>
      )}
    </div>
  );
}
