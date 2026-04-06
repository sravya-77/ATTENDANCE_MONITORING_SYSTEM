const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Student applies for leave
router.post('/', protect, authorizeRoles('student'), async (req, res) => {
  try {
    const leave = await Leave.create({ ...req.body, student: req.user._id });
    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get my leaves (student) or all leaves (faculty/admin)
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'student' ? { student: req.user._id } : {};
    const leaves = await Leave.find(filter)
      .populate('student', 'name rollNo email department')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Faculty/Admin approves or rejects leave
router.put('/:id', protect, authorizeRoles('faculty', 'admin'), async (req, res) => {
  try {
    const leave = await Leave.findByIdAndUpdate(req.params.id,
      { status: req.body.status, reviewedBy: req.user._id, reviewNote: req.body.reviewNote },
      { new: true }
    ).populate('student', 'name email');
    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
