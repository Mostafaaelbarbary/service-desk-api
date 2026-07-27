const jwt = require('jsonwebtoken');

// The token payload only ever contains non-sensitive identifiers:
// user id, email, role. Never put the password (or hash) in a JWT -
// it's just base64-encoded, not encrypted, so anyone can decode it.
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

module.exports = { signToken, verifyToken };
