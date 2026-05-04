const express = require('express');
const { listUsers, updateUser } = require('../controllers/adminController');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

const router = express.Router();

router.get('/users', authMiddleware, requireRole('admin'), listUsers);
router.patch('/users/:id', authMiddleware, requireRole('admin'), updateUser);

module.exports = router;
