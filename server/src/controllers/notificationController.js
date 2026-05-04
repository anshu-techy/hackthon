const Notification = require('../models/Notification');

async function listMine(req, res) {
  const items = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(100).lean();
  return res.json(items);
}

async function markRead(req, res) {
  await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
  return res.json({ ok: true });
}

module.exports = { listMine, markRead };
