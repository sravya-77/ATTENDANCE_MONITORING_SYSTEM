const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// GET all subjects
router.get('/', protect, async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.department) filter.department = req.query.department;
    if (req.query.semester) filter.semester = req.query.semester;
    if (req.query.faculty) filter.faculty = req.query.faculty;
    const subjects = await Subject.find(filter).populate('faculty', 'name email');
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single subject
router.get('/:id', protect, async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id).populate('faculty', 'name email');
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create subject (admin only)
router.post('/', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const subject = await Subject.create(req.body);
    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update subject
router.put('/:id', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE (soft delete)
router.delete('/:id', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    await Subject.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Subject removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
