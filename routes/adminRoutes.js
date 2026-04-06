const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Dashboard stats
router.get('/stats', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student', isActive: true });
    const totalFaculty = await User.countDocuments({ role: 'faculty', isActive: true });
    const totalSubjects = await Subject.countDocuments({ isActive: true });
    const totalAttendance = await Attendance.countDocuments();
    res.json({ totalStudents, totalFaculty, totalSubjects, totalAttendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Activate / deactivate user
router.put('/user/:id/toggle', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all users
router.get('/users', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
