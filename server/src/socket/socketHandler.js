const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Socket.io authentication and room wiring for live attendance + notifications.
 * @param {import('socket.io').Server} io
 */
function registerSocketHandlers(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Unauthorized'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('_id role');
      if (!user) return next(new Error('Unauthorized'));
      socket.userId = user._id.toString();
      socket.userRole = user.role;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    // Personal channel for toast-style notifications
    socket.join(`user:${socket.userId}`);

    /** Teacher subscribes to a running attendance session */
    socket.on('join_session', ({ sessionId }) => {
      if (!sessionId) return;
      if (socket.userRole === 'teacher' || socket.userRole === 'admin') {
        socket.join(`session:${sessionId}`);
      }
    });

    socket.on('leave_session', ({ sessionId }) => {
      if (sessionId) socket.leave(`session:${sessionId}`);
    });
  });
}

module.exports = { registerSocketHandlers };
