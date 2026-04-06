const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// @route POST /api/attendance/mark  — Faculty marks attendance for a class
router.post('/mark', protect, authorizeRoles('faculty', 'admin'), async (req, res) => {
  const { subjectId, date, records } = req.body;
  // records = [{ studentId, status, remarks }]
  try {
    const ops = records.map(r => ({
      updateOne: {
        filter: { subject: subjectId, student: r.studentId, date: new Date(date) },
        update: { $set: { status: r.status, markedBy: req.user._id, remarks: r.remarks || '' } },
        upsert: true,
      }
    }));
    await Attendance.bulkWrite(ops);

    // Increment totalClasses on subject (only once per date)
    const already = await Attendance.countDocuments({ subject: subjectId, date: new Date(date) });
    if (already <= records.length) {
      await Subject.findByIdAndUpdate(subjectId, { $inc: { totalClasses: 1 } });
    }
    res.json({ message: 'Attendance marked successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/attendance/subject/:subjectId  — Faculty views all attendance for a subject
router.get('/subject/:subjectId', protect, authorizeRoles('faculty', 'admin'), async (req, res) => {
  try {
    const { date } = req.query;
    const filter = { subject: req.params.subjectId };
    if (date) filter.date = new Date(date);
    const records = await Attendance.find(filter)
      .populate('student', 'name rollNo email')
      .populate('subject', 'name code')
      .sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/attendance/student/:studentId  — Student views own attendance
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    // Students can only view their own
    if (req.user.role === 'student' && req.user._id.toString() !== req.params.studentId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const records = await Attendance.find({ student: req.params.studentId })
      .populate('subject', 'name code totalClasses');

    // Calculate percentage per subject
    const summary = {};
    records.forEach(r => {
      const sid = r.subject._id.toString();
      if (!summary[sid]) {
        summary[sid] = { subject: r.subject, total: r.subject.totalClasses, present: 0, absent: 0, late: 0 };
      }
      summary[sid][r.status]++;
    });

    const result = Object.values(summary).map(s => ({
      ...s,
      percentage: s.total > 0 ? ((s.present + s.late * 0.5) / s.total * 100).toFixed(1) : 0,
    }));
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/attendance/report/low  — Get students with attendance below threshold
router.get('/report/low', protect, authorizeRoles('faculty', 'admin'), async (req, res) => {
  try {
    const threshold = parseFloat(req.query.threshold) || 75;
    const students = await User.find({ role: 'student', isActive: true });
    const subjects = await Subject.find({ isActive: true });
    const lowList = [];

    for (const student of students) {
      for (const subject of subjects) {
        const records = await Attendance.find({ student: student._id, subject: subject._id });
        if (records.length === 0) continue;
        const present = records.filter(r => r.status === 'present').length;
        const pct = subject.totalClasses > 0 ? (present / subject.totalClasses) * 100 : 0;
        if (pct < threshold) {
          lowList.push({ student: { name: student.name, rollNo: student.rollNo, email: student.email }, subject: subject.name, percentage: pct.toFixed(1) });
        }
      }
    }
    res.json(lowList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route PUT /api/attendance/:id  — Edit single attendance record
router.put('/:id', protect, authorizeRoles('faculty', 'admin'), async (req, res) => {
  try {
    const updated = await Attendance.findByIdAndUpdate(req.params.id, { status: req.body.status, remarks: req.body.remarks }, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
