const express = require('express');
const {
  studentDashboard,
  teacherDashboard,
  adminDashboard,
  freeSlots,
} = require('../controllers/dashboardController');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

const router = express.Router();

router.get('/student', authMiddleware, requireRole('student'), studentDashboard);
router.get('/teacher', authMiddleware, requireRole('teacher'), teacherDashboard);
router.get('/admin', authMiddleware, requireRole('admin'), adminDashboard);
router.get('/free-slots', authMiddleware, requireRole('student'), freeSlots);

module.exports = router;
