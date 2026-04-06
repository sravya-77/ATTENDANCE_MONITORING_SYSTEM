import React, { useEffect, useState } from 'react';
import API from '../../utils/api';
import { toast } from 'react-toastify';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetch = () => API.get('/admin/users').then(r => setUsers(r.data)).finally(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const toggleUser = async (id) => {
    try {
      const { data } = await API.put(`/admin/user/${id}/toggle`);
      toast.success(data.message);
      fetch();
    } catch {
      toast.error('Failed to update user');
    }
  };

  const filtered = users.filter(u =>
    (roleFilter ? u.role === roleFilter : true) &&
    (search ? u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()) : true)
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">👥 Manage Users</h1>
        <span className="badge badge-primary" style={{ fontSize: 14, padding: '6px 14px' }}>{users.length} Total</span>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Search</label>
            <input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Filter by Role</label>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>ID/Roll</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ fontSize: 13, color: '#6b7280' }}>{u.email}</td>
                  <td>
                    <span className={`badge badge-${u.role === 'student' ? 'primary' : u.role === 'faculty' ? 'success' : 'danger'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ fontSize: 13 }}>{u.department || '—'}</td>
                  <td style={{ fontSize: 13 }}>{u.rollNo || u.employeeId || '—'}</td>
                  <td><span className={`badge badge-${u.isActive ? 'success' : 'danger'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <button
                      className={`btn ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                      style={{ fontSize: 12, padding: '4px 12px' }}
                      onClick={() => toggleUser(u._id)}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="7" className="empty-state">No users found</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
