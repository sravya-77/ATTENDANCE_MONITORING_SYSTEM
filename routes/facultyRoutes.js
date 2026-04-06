const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Get all faculty
router.get('/', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const faculty = await User.find({ role: 'faculty', isActive: true }).select('-password').sort({ name: 1 });
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const faculty = await User.findById(req.params.id).select('-password');
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
