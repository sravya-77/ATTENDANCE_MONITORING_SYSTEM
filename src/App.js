import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';

import StudentDashboard from './pages/student/Dashboard';
import StudentAttendance from './pages/student/Attendance';
import StudentLeaves from './pages/student/Leaves';

import FacultyDashboard from './pages/faculty/Dashboard';
import MarkAttendance from './pages/faculty/MarkAttendance';
import FacultyReports from './pages/faculty/Reports';
import ManageLeaves from './pages/faculty/ManageLeaves';

import AdminDashboard from './pages/admin/Dashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageSubjects from './pages/admin/ManageSubjects';

import Layout from './components/common/Layout';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'student') return <Navigate to="/student/dashboard" />;
  if (user.role === 'faculty') return <Navigate to="/faculty/dashboard" />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  return <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student routes */}
          <Route path="/student" element={<PrivateRoute roles={['student']}><Layout /></PrivateRoute>}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="attendance" element={<StudentAttendance />} />
            <Route path="leaves" element={<StudentLeaves />} />
          </Route>

          {/* Faculty routes */}
          <Route path="/faculty" element={<PrivateRoute roles={['faculty']}><Layout /></PrivateRoute>}>
            <Route path="dashboard" element={<FacultyDashboard />} />
            <Route path="mark-attendance" element={<MarkAttendance />} />
            <Route path="reports" element={<FacultyReports />} />
            <Route path="leaves" element={<ManageLeaves />} />
          </Route>

          {/* Admin routes */}
          <Route path="/admin" element={<PrivateRoute roles={['admin']}><Layout /></PrivateRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="subjects" element={<ManageSubjects />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
