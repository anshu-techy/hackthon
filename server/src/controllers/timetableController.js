const Timetable = require('../models/Timetable');
const User = require('../models/User');

async function create(req, res) {
  try {
    const { subject, dayOfWeek, startTime, endTime, teacherId, classGroup, room } = req.body;
    if (!subject || dayOfWeek === undefined || !startTime || !endTime || !classGroup) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    let tid = teacherId;
    if (req.user.role === 'teacher') {
      tid = req.user.id;
    }
    if (!tid) return res.status(400).json({ message: 'teacherId required' });

    const teacher = await User.findById(tid);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(400).json({ message: 'Invalid teacher' });
    }

    const row = await Timetable.create({
      subject,
      dayOfWeek: Number(dayOfWeek),
      startTime,
      endTime,
      teacherId: tid,
      classGroup,
      room: room || '',
    });
    return res.status(201).json(row);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Create failed' });
  }
}

async function list(req, res) {
  try {
    let q = {};
    if (req.user.role === 'teacher') {
      q = { teacherId: req.user.id };
    } else if (req.user.role === 'student') {
      const u = await User.findById(req.user.id);
      q = { classGroup: u.classGroup || '__none__' };
    }
    const rows = await Timetable.find(q).populate('teacherId', 'name email').sort({ dayOfWeek: 1, startTime: 1 });
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'List failed' });
  }
}

async function update(req, res) {
  try {
    const row = await Timetable.findById(req.params.id);
    if (!row) return res.status(404).json({ message: 'Not found' });
    if (req.user.role === 'teacher' && row.teacherId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { subject, dayOfWeek, startTime, endTime, teacherId, classGroup, room } = req.body;
    if (subject) row.subject = subject;
    if (dayOfWeek !== undefined) row.dayOfWeek = Number(dayOfWeek);
    if (startTime) row.startTime = startTime;
    if (endTime) row.endTime = endTime;
    if (classGroup) row.classGroup = classGroup;
    if (room !== undefined) row.room = room;
    if (teacherId && req.user.role === 'admin') row.teacherId = teacherId;

    await row.save();
    return res.json(row);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Update failed' });
  }
}

async function remove(req, res) {
  try {
    const row = await Timetable.findById(req.params.id);
    if (!row) return res.status(404).json({ message: 'Not found' });
    if (req.user.role === 'teacher' && row.teacherId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await row.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Delete failed' });
  }
}

module.exports = { create, list, update, remove };
