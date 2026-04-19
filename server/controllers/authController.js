const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, display_name: user.display_name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { email, password, display_name } = req.body;

  if (User.findByEmail(email)) {
    return res.status(409).json({ error: 'An account with that email already exists.' });
  }

  const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
  const password_hash = await bcrypt.hash(password, rounds);

  const user = User.create({ email, password_hash, display_name });
  const token = signToken(user);

  res.status(201).json({
    token,
    user: { id: user.id, email: user.email, display_name: user.display_name, role: user.role },
  });
}

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { email, password } = req.body;
  const user = User.findByEmail(email);

  // Always run bcrypt compare to prevent timing-based email enumeration
  const dummyHash = '$2a$12$invalidhashforenumerationdefense000000000000000000000';
  const match = await bcrypt.compare(password, user ? user.password_hash : dummyHash);

  if (!user || !match) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  User.updateLastLogin(user.id);
  const token = signToken(user);

  res.json({
    token,
    user: { id: user.id, email: user.email, display_name: user.display_name, role: user.role },
  });
}

function verify(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, verify };
