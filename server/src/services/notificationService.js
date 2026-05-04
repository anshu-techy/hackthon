const Notification = require('../models/Notification');

/**
 * Persists a notification and optionally emits via Socket.io.
 */
async function notifyUser(io, userId, message, meta = {}) {
  const doc = await Notification.create({ userId, message, meta });
  if (io) {
    io.to(`user:${userId}`).emit('notification', doc.toJSON());
  }
  return doc;
}

module.exports = { notifyUser };
