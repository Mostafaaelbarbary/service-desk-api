const userModel = require('../models/user.model');
const { hash, compare } = require('../utils/password');
const { signToken } = require('../utils/jwt');

const VALID_ROLES = ['customer', 'agent', 'admin'];

async function register(req, res) {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email, and password are required' });
  }

  const requestedRole = role || 'customer';
  if (!VALID_ROLES.includes(requestedRole)) {
    return res.status(400).json({ error: `role must be one of: ${VALID_ROLES.join(', ')}` });
  }

  const existing = await userModel.findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = await hash(password);
  const user = await userModel.createUser({ name, email, passwordHash, role: requestedRole });
  const token = signToken(user);

  return res.status(201).json({ user, token });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const user = await userModel.findByEmail(email);
  if (!user) {
    // Same generic message whether the email or password is wrong -
    // avoids revealing which emails are registered.
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const passwordMatches = await compare(password, user.password_hash);
  if (!passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken(user);
  const { password_hash, ...safeUser } = user;

  return res.json({ user: safeUser, token });
}

module.exports = { register, login };
