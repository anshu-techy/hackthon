const mongoose = require('mongoose');
const crypto = require('crypto');

const attendanceSessionSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true, index: true },
    timetableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Timetable', required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    classGroup: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/** Generate opaque session token for QR payloads */
attendanceSessionSchema.statics.generateToken = function generateToken() {
  return crypto.randomBytes(24).toString('hex');
};

module.exports = mongoose.model('AttendanceSession', attendanceSessionSchema);
