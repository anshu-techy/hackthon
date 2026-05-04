const User = require('../models/User');

/** List users with optional role filter (admin). */
async function listUsers(req, res) {
  const { role } = req.query;
  const q = role ? { role } : {};
  const users = await User.find(q).select('-password').sort({ createdAt: -1 }).limit(500);
  return res.json(users);
}

/** Update another user's classGroup or role (admin). */
async function updateUser(req, res) {
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ message: 'User not found' });
  const { classGroup, role, name } = req.body;
  if (typeof classGroup === 'string') u.classGroup = classGroup;
  if (name) u.name = name;
  if (role && ['student', 'teacher', 'admin'].includes(role)) u.role = role;
  await u.save();
  return res.json(u.toJSON());
}

module.exports = { listUsers, updateUser };
