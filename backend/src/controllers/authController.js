// src/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const pool   = require('../config/db');
const { OAuth2Client } = require('google-auth-library');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge:   7 * 24 * 60 * 60 * 1000, // 7 days
};

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const googleClient = new OAuth2Client();

const ensureCart = async (userId) => {
  const [cart] = await pool.execute('SELECT id FROM cart WHERE user_id = ?', [userId]);
  if (!cart.length) {
    await pool.execute('INSERT INTO cart (user_id) VALUES (?)', [userId]);
  }
};

// POST /api/auth/register
exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
  }

  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) {
    return res.status(409).json({ success: false, message: 'Email already registered.' });
  }

  const hashed = await bcrypt.hash(password, 12);
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)',
    [name.trim(), email.toLowerCase(), hashed, phone || null]
  );

  // Create empty cart for the user
  await pool.execute('INSERT INTO cart (user_id) VALUES (?)', [result.insertId]);

  const token = signToken(result.insertId);
  res.cookie('token', token, COOKIE_OPTIONS);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    user: { id: result.insertId, name: name.trim(), email, role: 'user' },
  });
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
  if (!rows.length) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const user = rows[0];
  if (!user.password) {
    return res.status(401).json({
      success: false,
      message: 'This account uses Google Sign-In. Please continue with Google.',
    });
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  // Ensure cart exists
  await ensureCart(user.id);

  const token = signToken(user.id);
  res.cookie('token', token, COOKIE_OPTIONS);

  res.json({
    success: true,
    message: 'Logged in successfully.',
    user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone },
  });
};

// POST /api/auth/google
exports.googleLogin = async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ success: false, message: 'Google credential is required.' });
  }

  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(503).json({
      success: false,
      message: 'Google Sign-In is not configured on the server.',
    });
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();

  if (!payload?.email || payload.email_verified !== true) {
    return res.status(401).json({
      success: false,
      message: 'Google account email could not be verified.',
    });
  }

  const email = payload.email.toLowerCase();
  const name = payload.name || email.split('@')[0];

  const [existing] = await pool.execute(
    'SELECT id, name, email, role, phone FROM users WHERE google_id = ? OR email = ?',
    [payload.sub, email]
  );

  let user;
  if (existing.length) {
    user = existing[0];
    await pool.execute(
      'UPDATE users SET google_id = COALESCE(google_id, ?) WHERE id = ?',
      [payload.sub, user.id]
    );
  } else {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, google_id) VALUES (?, ?, NULL, ?)',
      [name, email, payload.sub]
    );
    user = { id: result.insertId, name, email, role: 'user', phone: null };
  }

  await ensureCart(user.id);

  const token = signToken(user.id);
  res.cookie('token', token, COOKIE_OPTIONS);

  res.json({
    success: true,
    message: 'Logged in with Google successfully.',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
    },
  });
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: COOKIE_OPTIONS.secure,
    sameSite: COOKIE_OPTIONS.sameSite,
  });
  res.json({ success: true, message: 'Logged out successfully.' });
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?',
    [req.user.id]
  );
  res.json({ success: true, user: rows[0] });
};

// PUT /api/auth/update-profile
exports.updateProfile = async (req, res) => {
  const { name, phone } = req.body;
  if (!name?.trim()) {
    return res.status(400).json({ success: false, message: 'Name is required.' });
  }
  await pool.execute('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name.trim(), phone || null, req.user.id]);
  res.json({ success: true, message: 'Profile updated.' });
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Current and new passwords are required.' });
  }

  const [rows] = await pool.execute('SELECT password FROM users WHERE id = ?', [req.user.id]);
  if (!rows[0].password) {
    return res.status(400).json({
      success: false,
      message: 'Set a password by signing in with Google is not supported. Create a password with account recovery.',
    });
  }
  const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
  }

  const hashed = await bcrypt.hash(newPassword, 12);
  await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
  res.json({ success: true, message: 'Password changed successfully.' });
};
