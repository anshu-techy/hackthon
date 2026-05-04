const express = require('express');
const { listMine, markRead } = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, listMine);
router.post('/read-all', authMiddleware, markRead);

module.exports = router;
