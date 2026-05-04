const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');

/**
 * Register a new user. Admins can be created only via seed or first-run; here we allow register for demo with role in body (optional admin for hackathon - restrict: only student/teacher from public)
 */
async function register(req, res) {
  try {
    const { name, email, password, role, classGroup, interests, goals } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    let finalRole = role || 'student';
    // Prevent open admin registration in production-like setup
    if (finalRole === 'admin') {
      const adminExists = await User.findOne({ role: 'admin' });
      if (adminExists) {
        return res.status(403).json({ message: 'Admin registration is disabled' });
      }
    }
    if (!['student', 'teacher', 'admin'].includes(finalRole)) {
      finalRole = 'student';
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const user = await User.create({
      name,
      email,
      password,
      role: finalRole,
      classGroup: classGroup || '',
      interests: Array.isArray(interests) ? interests : [],
      goals: Array.isArray(goals) ? goals : [],
    });
    const token = generateToken({ id: user._id.toString(), role: user.role });
    return res.status(201).json({ token, user: user.toJSON() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Registration failed' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = generateToken({ id: user._id.toString(), role: user.role });
    return res.json({ token, user: user.toJSON() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Login failed' });
  }
}

/** Current user profile (from token) */
async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.json(user.toJSON());
}

/** Update interests/goals/classGroup for students */
async function updateProfile(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { name, interests, goals, classGroup, mockBiometricEnabled } = req.body;
    if (name) user.name = name;
    if (Array.isArray(interests)) user.interests = interests;
    if (Array.isArray(goals)) user.goals = goals;
    if (typeof classGroup === 'string' && user.role === 'student') user.classGroup = classGroup;
    if (typeof mockBiometricEnabled === 'boolean') user.mockBiometricEnabled = mockBiometricEnabled;
    await user.save();
    return res.json(user.toJSON());
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Update failed' });
  }
}

module.exports = { register, login, me, updateProfile };
