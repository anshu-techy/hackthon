const QRCode = require('qrcode');
const Timetable = require('../models/Timetable');
const AttendanceSession = require('../models/AttendanceSession');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { toCSV } = require('../utils/csvExport');
const { notifyUser } = require('../services/notificationService');

/**
 * Teacher starts a session: validates timetable ownership or admin, creates token + QR.
 */
async function createSession(req, res) {
  try {
    const { timetableId, ttlMinutes = 90 } = req.body;
    if (!timetableId) return res.status(400).json({ message: 'timetableId required' });

    const slot = await Timetable.findById(timetableId);
    if (!slot) return res.status(404).json({ message: 'Timetable entry not found' });

    if (req.user.role === 'teacher' && slot.teacherId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not your class slot' });
    }

    const token = AttendanceSession.generateToken();
    const expiresAt = new Date(Date.now() + Math.min(240, Math.max(15, Number(ttlMinutes) || 90)) * 60 * 1000);

    await AttendanceSession.updateMany(
      { timetableId: slot._id, isActive: true },
      { isActive: false }
    );

    const session = await AttendanceSession.create({
      token,
      timetableId: slot._id,
      teacherId: slot.teacherId,
      classGroup: slot.classGroup,
      expiresAt,
      isActive: true,
    });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const scanUrl = `${clientUrl}/scan?token=${token}`;

    const qrDataUrl = await QRCode.toDataURL(scanUrl, { width: 280, margin: 2 });

    const io = req.app.get('io');
    io.to(`session:${session._id}`).emit('session_reset', { sessionId: session._id.toString() });

    return res.status(201).json({
      session: {
        id: session._id,
        token: session.token,
        expiresAt: session.expiresAt,
        timetableId: slot._id,
        classGroup: slot.classGroup,
      },
      scanUrl,
      qrDataUrl,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Could not create session' });
  }
}

/**
 * Student marks attendance with session token (Bearer = student JWT in header).
 */
async function markAttendance(req, res) {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can mark attendance' });
    }

    const { token, mockFaceOk, mockProximityOk } = req.body;
    if (!token) return res.status(400).json({ message: 'Session token required' });

    const session = await AttendanceSession.findOne({ token, isActive: true });
    if (!session || session.expiresAt < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired session' });
    }

    const student = await User.findById(req.user.id);
    if (student.classGroup !== session.classGroup) {
      return res.status(403).json({ message: 'You are not in this class group' });
    }

    /** Mock face/proximity: enforced only when student enables mock biometric in profile */
    const requireMock = student.mockBiometricEnabled;
    const mockVerificationPassed = !requireMock || Boolean(mockFaceOk && mockProximityOk);
    if (requireMock && !mockVerificationPassed) {
      return res.status(400).json({ message: 'Mock face and proximity checks must pass' });
    }

    try {
      const record = await Attendance.create({
        studentId: student._id,
        sessionId: session._id,
        timetableId: session.timetableId,
        mockVerificationPassed,
      });

      const populated = await Attendance.findById(record._id)
        .populate('studentId', 'name email')
        .populate('timetableId', 'subject startTime endTime')
        .lean();

      const io = req.app.get('io');
      io.to(`session:${session._id}`).emit('attendance_marked', populated);

      await notifyUser(
        io,
        session.teacherId.toString(),
        `${student.name} marked present`,
        { type: 'attendance', sessionId: session._id.toString() }
      );

      return res.status(201).json({ attendance: populated, message: 'Attendance recorded' });
    } catch (e) {
      if (e.code === 11000) {
        return res.status(409).json({ message: 'Attendance already marked for this session' });
      }
      throw e;
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Could not record attendance' });
  }
}

/** Live list for teacher dashboard */
async function listSessionAttendance(req, res) {
  try {
    const { sessionId } = req.params;
    const session = await AttendanceSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (req.user.role === 'teacher' && session.teacherId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const records = await Attendance.find({ sessionId: session._id })
      .populate('studentId', 'name email')
      .sort({ timestamp: 1 })
      .lean();

    const slot = await Timetable.findById(session.timetableId).lean();
    const presentIds = new Set(records.map((r) => r.studentId._id.toString()));

    const students = await User.find({ role: 'student', classGroup: session.classGroup }).select('name email').lean();

    const roster = students.map((s) => ({
      student: s,
      status: presentIds.has(s._id.toString()) ? 'present' : 'absent',
    }));

    return res.json({ session, slot, records, roster });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load attendance' });
  }
}

/** Export CSV for a session */
async function exportSessionCsv(req, res) {
  try {
    const { sessionId } = req.params;
    const session = await AttendanceSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (req.user.role === 'teacher' && session.teacherId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const records = await Attendance.find({ sessionId: session._id })
      .populate('studentId', 'name email')
      .sort({ timestamp: 1 })
      .lean();

    const rows = records.map((r) => ({
      studentName: r.studentId.name,
      email: r.studentId.email,
      timestamp: r.timestamp?.toISOString?.() || '',
      mockVerification: r.mockVerificationPassed ? 'yes' : 'no',
    }));

    const csv = toCSV(['studentName', 'email', 'timestamp', 'mockVerification'], rows);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="attendance-${sessionId}.csv"`);
    return res.send(csv);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Export failed' });
  }
}

module.exports = {
  createSession,
  markAttendance,
  listSessionAttendance,
  exportSessionCsv,
};
