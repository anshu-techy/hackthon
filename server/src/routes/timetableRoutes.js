const express = require('express');
const { create, list, update, remove } = require('../controllers/timetableController');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', authMiddleware, list);
router.post('/', authMiddleware, requireRole('teacher', 'admin'), create);
router.patch('/:id', authMiddleware, requireRole('teacher', 'admin'), update);
router.delete('/:id', authMiddleware, requireRole('teacher', 'admin'), remove);

module.exports = router;
