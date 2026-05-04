const User = require('../models/User');
const Timetable = require('../models/Timetable');
const Attendance = require('../models/Attendance');
const AttendanceSession = require('../models/AttendanceSession');
const Activity = require('../models/Activity');
const { computeFreeSlots } = require('../services/freeTimeService');
const { suggestForUser } = require('../services/activitySuggestionService');

/**
 * Student personalized dashboard: today's classes, attendance summary, free slots, suggested fills.
 */
async function studentDashboard(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'student') {
      return res.status(403).json({ message: 'Student dashboard only' });
    }

    const dow = new Date().getDay();
    const slots = await Timetable.find({ classGroup: user.classGroup || '__none__', dayOfWeek: dow })
      .populate('teacherId', 'name')
      .sort({ startTime: 1 })
      .lean();

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todaysAttendance = await Attendance.find({
      studentId: user._id,
      timestamp: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate('timetableId', 'subject startTime endTime')
      .lean();

    const attendedSubjectIds = new Set(
      todaysAttendance.map((a) => a.timetableId?._id?.toString()).filter(Boolean)
    );

    const classesWithStatus = slots.map((s) => ({
      ...s,
      attendanceMarked: attendedSubjectIds.has(s._id.toString()),
    }));

    const freeSlots = computeFreeSlots(
      slots.map((s) => ({ startTime: s.startTime, endTime: s.endTime }))
    );

    const suggestions = await suggestForUser(user, 5);

    const routine = {
      headline: `Your day — ${startOfDay.toDateString()}`,
      classes: classesWithStatus,
      freeSlots,
      fillIns: suggestions.map((a, i) => ({
        activity: a,
        suggestedSlot: freeSlots[i % (freeSlots.length || 1)] || null,
      })),
      stats: {
        totalClassesToday: slots.length,
        attendedMarked: todaysAttendance.length,
      },
    };

    return res.json(routine);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Dashboard failed' });
  }
}

/** Teacher: today's slots + quick stats */
async function teacherDashboard(req, res) {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Teacher dashboard only' });
    }
    const dow = new Date().getDay();
    const slots = await Timetable.find({ teacherId: req.user.id, dayOfWeek: dow })
      .sort({ startTime: 1 })
      .lean();

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const sessionsToday = await AttendanceSession.find({
      teacherId: req.user.id,
      createdAt: { $gte: startOfDay, $lte: endOfDay },
    }).lean();

    return res.json({
      todaySlots: slots,
      sessionsStarted: sessionsToday.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Dashboard failed' });
  }
}

/** Admin counts */
async function adminDashboard(req, res) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin only' });
    }
    const [users, timetables, activities] = await Promise.all([
      User.countDocuments(),
      Timetable.countDocuments(),
      Activity.countDocuments(),
    ]);
    const byRole = await User.aggregate([{ $group: { _id: '$role', c: { $sum: 1 } } }]);
    return res.json({ users, timetables, activities, byRole });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Dashboard failed' });
  }
}

/** Free slots API for any student */
async function freeSlots(req, res) {
  const user = await User.findById(req.user.id);
  if (!user || user.role !== 'student') {
    return res.status(403).json({ message: 'Students only' });
  }
  const dow = req.query.dayOfWeek !== undefined ? Number(req.query.dayOfWeek) : new Date().getDay();
  const slots = await Timetable.find({ classGroup: user.classGroup || '__none__', dayOfWeek: dow })
    .sort({ startTime: 1 })
    .lean();
  const free = computeFreeSlots(slots.map((s) => ({ startTime: s.startTime, endTime: s.endTime })));
  return res.json({ dayOfWeek: dow, busySlots: slots, freeSlots: free });
}

module.exports = {
  studentDashboard,
  teacherDashboard,
  adminDashboard,
  freeSlots,
};
