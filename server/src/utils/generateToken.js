const jwt = require('jsonwebtoken');

/**
 * Creates a signed JWT for authenticated API access.
 * @param {object} payload - { id, role }
 * @returns {string}
 */
function generateToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

module.exports = { generateToken };
