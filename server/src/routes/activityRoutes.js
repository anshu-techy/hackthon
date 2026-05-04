const express = require('express');
const { listAll, create, suggest } = require('../controllers/activityController');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', authMiddleware, listAll);
router.get('/suggestions', authMiddleware, suggest);
router.post('/', authMiddleware, requireRole('admin', 'teacher'), create);

module.exports = router;
