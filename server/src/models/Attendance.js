const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'AttendanceSession', required: true },
    timetableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Timetable', required: true },
    timestamp: { type: Date, default: Date.now },
    /** Mock proximity / face check passed */
    mockVerificationPassed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// One mark per student per session
attendanceSchema.index({ studentId: 1, sessionId: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
