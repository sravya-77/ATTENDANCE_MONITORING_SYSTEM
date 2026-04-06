import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { toast } from 'react-toastify';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student',
    rollNo: '', employeeId: '', department: '', semester: '', phone: '',
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register', form);
      login(data);
      toast.success('Account created successfully!');
      if (data.role === 'student') navigate('/student/dashboard');
      else if (data.role === 'faculty') navigate('/faculty/dashboard');
      else navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 40, marginBottom: 6 }}>🎓</div>
          <h1 style={{ color: '#fff', fontSize: 22, fontWeight: 700 }}>Create Account</h1>
        </div>

        <div className="card" style={{ padding: 28 }}>
          <form onSubmit={submit}>
            <div className="grid-2">
              <div className="form-group">
                <label>Full Name</label>
                <input name="name" placeholder="John Doe" value={form.name} onChange={handle} required />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select name="role" value={form.role} onChange={handle}>
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" placeholder="Min 6 characters" value={form.password} onChange={handle} required />
            </div>

            {form.role === 'student' && (
              <div className="grid-2">
                <div className="form-group">
                  <label>Roll Number</label>
                  <input name="rollNo" placeholder="CS2021001" value={form.rollNo} onChange={handle} />
                </div>
                <div className="form-group">
                  <label>Semester</label>
                  <select name="semester" value={form.semester} onChange={handle}>
                    <option value="">Select</option>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>
            )}

            {form.role === 'faculty' && (
              <div className="form-group">
                <label>Employee ID</label>
                <input name="employeeId" placeholder="FAC001" value={form.employeeId} onChange={handle} />
              </div>
            )}

            <div className="grid-2">
              <div className="form-group">
                <label>Department</label>
                <select name="department" value={form.department} onChange={handle}>
                  <option value="">Select Dept.</option>
                  <option>Computer Science</option>
                  <option>Electronics</option>
                  <option>Mechanical</option>
                  <option>Civil</option>
                  <option>Information Technology</option>
                </select>
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input name="phone" placeholder="9876543210" value={form.phone} onChange={handle} />
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={loading}>
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: '#6b7280' }}>
            Already have an account? <Link to="/login" style={{ color: '#4f46e5', fontWeight: 500 }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
