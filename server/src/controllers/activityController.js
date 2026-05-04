const Activity = require('../models/Activity');
const { suggestForUser } = require('../services/activitySuggestionService');
const User = require('../models/User');

async function listAll(req, res) {
  const items = await Activity.find().sort({ title: 1 });
  return res.json(items);
}

async function create(req, res) {
  try {
    const row = await Activity.create(req.body);
    return res.status(201).json(row);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Create failed' });
  }
}

async function suggest(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const items = await suggestForUser(user, Number(req.query.limit) || 8);
  return res.json({ suggestions: items });
}

module.exports = { listAll, create, suggest };
