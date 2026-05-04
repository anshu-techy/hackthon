const express = require('express');
const {
  createSession,
  markAttendance,
  listSessionAttendance,
  exportSessionCsv,
} = require('../controllers/attendanceController');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

const router = express.Router();

router.post('/session', authMiddleware, requireRole('teacher', 'admin'), createSession);
router.post('/mark', authMiddleware, markAttendance);
router.get('/session/:sessionId', authMiddleware, requireRole('teacher', 'admin'), listSessionAttendance);
router.get('/session/:sessionId/export', authMiddleware, requireRole('teacher', 'admin'), exportSessionCsv);

module.exports = router;
