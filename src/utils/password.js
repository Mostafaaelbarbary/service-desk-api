const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

// We NEVER store plain-text passwords. hash() is used at registration,
// compare() is used at login to check the entered password against
// the stored hash.
async function hash(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

async function compare(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

module.exports = { hash, compare };
