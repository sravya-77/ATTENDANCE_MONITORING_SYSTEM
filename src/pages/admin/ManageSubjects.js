import React, { useEffect, useState } from 'react';
import API from '../../utils/api';
import { toast } from 'react-toastify';

const empty = { name: '', code: '', department: '', semester: '', faculty: '' };

export default function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [form, setForm] = useState(empty);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetch = () => API.get('/subjects').then(r => setSubjects(r.data));
  useEffect(() => {
    fetch();
    API.get('/faculty').then(r => setFaculty(r.data));
  }, []);

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/subjects', form);
      toast.success('Subject created!');
      setForm(empty);
      setShowForm(false);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create subject');
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Remove this subject?')) return;
    try {
      await API.delete(`/subjects/${id}`);
      toast.success('Subject removed');
      fetch();
    } catch {
      toast.error('Failed to remove subject');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📚 Manage Subjects</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Subject'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>New Subject</h3>
          <form onSubmit={submit}>
            <div className="grid-2">
              <div className="form-group">
                <label>Subject Name</label>
                <input name="name" placeholder="Data Structures" value={form.name} onChange={handle} required />
              </div>
              <div className="form-group">
                <label>Subject Code</label>
                <input name="code" placeholder="CS301" value={form.code} onChange={handle} required />
              </div>
              <div className="form-group">
                <label>Department</label>
                <select name="department" value={form.department} onChange={handle} required>
                  <option value="">Select</option>
                  <option>Computer Science</option>
                  <option>Electronics</option>
                  <option>Mechanical</option>
                  <option>Civil</option>
                  <option>Information Technology</option>
                </select>
              </div>
              <div className="form-group">
                <label>Semester</label>
                <select name="semester" value={form.semester} onChange={handle} required>
                  <option value="">Select</option>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Assign Faculty</label>
              <select name="faculty" value={form.faculty} onChange={handle}>
                <option value="">-- Select Faculty --</option>
                {faculty.map(f => <option key={f._id} value={f._id}>{f.name} ({f.employeeId})</option>)}
              </select>
            </div>
            <button className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Subject'}</button>
          </form>
        </div>
      )}

      <div className="card">
        <table>
          <thead>
            <tr><th>Name</th><th>Code</th><th>Department</th><th>Semester</th><th>Faculty</th><th>Classes</th><th>Action</th></tr>
          </thead>
          <tbody>
            {subjects.map(s => (
              <tr key={s._id}>
                <td style={{ fontWeight: 500 }}>{s.name}</td>
                <td><span className="badge badge-primary">{s.code}</span></td>
                <td style={{ fontSize: 13 }}>{s.department}</td>
                <td>Sem {s.semester}</td>
                <td style={{ fontSize: 13 }}>{s.faculty?.name || <span style={{ color: '#ef4444' }}>Unassigned</span>}</td>
                <td>{s.totalClasses}</td>
                <td>
                  <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => remove(s._id)}>Remove</button>
                </td>
              </tr>
            ))}
            {subjects.length === 0 && <tr><td colSpan="7" className="empty-state">No subjects yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
