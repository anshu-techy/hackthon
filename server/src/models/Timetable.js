const mongoose = require('mongoose');

/**
 * Single scheduled class slot. Students in matching classGroup see these entries.
 */
const timetableSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true },
    /** 0 = Sunday ... 6 = Saturday (JS Date convention) */
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    /** "HH:MM" 24h */
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    classGroup: { type: String, required: true, trim: true },
    room: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Timetable', timetableSchema);
