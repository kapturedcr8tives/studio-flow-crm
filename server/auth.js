import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query as dbQuery, getPool } from './db/client.js';
import { v4 as uuid } from 'uuid';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-change';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

// In-memory reset tokens for dev (fallback if no DB table)
// Structure: { token, email, created_at, expires_at }
const PASSWORD_RESETS = [];

// Detect DB availability and provide in-memory fallback for users in development
const hasDB = !!getPool?.() && !!process.env.DATABASE_URL;
// Structure: { id, email, name, role, password_hash }
const USERS = [];

// Expose minimal helpers for in-memory mode (no DB)
export function findUserInMemoryById(id) {
  if (!id) return null;
  const u = USERS.find((x) => x.id === id);
  if (!u) return null;
  return { id: u.id, email: u.email, name: u.name || null, role: u.role, avatar_url: u.avatar_url || null };
}

export function updateUserInMemory(id, patch = {}) {
  const idx = USERS.findIndex((x) => x.id === id);
  if (idx === -1) return null;
  const u = USERS[idx];
  if (Object.prototype.hasOwnProperty.call(patch, 'name')) u.name = patch.name;
  if (Object.prototype.hasOwnProperty.call(patch, 'email')) u.email = patch.email?.toLowerCase?.() || patch.email;
  if (Object.prototype.hasOwnProperty.call(patch, 'avatar_url')) u.avatar_url = patch.avatar_url;
  return { id: u.id, email: u.email, name: u.name || null, role: u.role, avatar_url: u.avatar_url || null };
}

function signTokens(user) {
  const payload = { sub: user.id, name: user.name, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  const refreshToken = jwt.sign({ sub: user.id }, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
}

// Request password reset: issues a one-time token and logs a reset link
router.post('/forgot', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'email required' });

    // Verify user exists (avoid user enumeration by returning 200 regardless, but log internally)
    try {
      const r = await dbQuery('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
      if (!r.rows[0]) {
        // Still respond success
        return res.json({ ok: true });
      }
    } catch (e) {
      // DB may be unavailable; continue with in-memory token issuance
    }

    const token = uuid();
    const now = Date.now();
    const ttlMs = 1000 * 60 * 60; // 1 hour
    PASSWORD_RESETS.push({ token, email: email.toLowerCase(), created_at: now, expires_at: now + ttlMs });

    const publicUrl = process.env.PUBLIC_URL || 'http://localhost:8080';
    const resetUrl = `${publicUrl}/reset-password?token=${encodeURIComponent(token)}`;
    console.log(`[auth] Password reset link for ${email}: ${resetUrl}`);

    // TODO: send via email provider
    return res.json({ ok: true });
  } catch (e) {
    console.error('[auth] forgot', e);
    return res.status(500).json({ error: 'Failed to process request' });
  }
});

// Reset password using token
router.post('/reset', async (req, res) => {
  try {
    const { token, password } = req.body || {};
    if (!token || !password) return res.status(400).json({ error: 'token and password required' });
    const recIdx = PASSWORD_RESETS.findIndex((r) => r.token === token);
    if (recIdx === -1) return res.status(400).json({ error: 'invalid token' });
    const rec = PASSWORD_RESETS[recIdx];
    if (Date.now() > rec.expires_at) {
      PASSWORD_RESETS.splice(recIdx, 1);
      return res.status(400).json({ error: 'token expired' });
    }
    const email = rec.email;
    const hash = await bcrypt.hash(password, 10);
    if (hasDB) {
      try {
        const r = await dbQuery('UPDATE users SET password_hash = $2 WHERE email = $1 RETURNING id', [email, hash]);
        if (!r.rows[0]) return res.status(404).json({ error: 'user not found' });
      } catch (e) {
        console.error('[auth] reset update failed', e);
        return res.status(500).json({ error: 'Failed to update password' });
      }
    } else {
      const u = USERS.find((u) => u.email === email);
      if (!u) return res.status(404).json({ error: 'user not found' });
      u.password_hash = hash;
    }
    // Invalidate token
    PASSWORD_RESETS.splice(recIdx, 1);
    return res.json({ ok: true });
  } catch (e) {
    console.error('[auth] reset', e);
    return res.status(500).json({ error: 'Reset failed' });
  }
});

export function requireAuth(req, res, next) {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const claims = jwt.verify(token, JWT_SECRET);
    req.user = claims;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export function requireRole(roles = []) {
  return (req, res, next) => {
    const r = Array.isArray(roles) ? roles : [roles];
    if (!req.user || !r.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

router.post('/signup', async (req, res) => {
  try {
    const { email, password, name, role } = req.body || {};
    if (!email || !password || !role) return res.status(400).json({ error: 'email, password, role required' });
    if (!['superadmin', 'designer', 'client'].includes(role)) return res.status(400).json({ error: 'invalid role' });
    const lower = email.toLowerCase();
    const hash = await bcrypt.hash(password, 10);
    if (hasDB) {
      const exists = await dbQuery('SELECT id FROM users WHERE email = $1', [lower]);
      if (exists.rows[0]) return res.status(409).json({ error: 'email already in use' });
      const r = await dbQuery(
        'INSERT INTO users(email, name, role, password_hash) VALUES($1,$2,$3,$4) RETURNING id, email, name, role',
        [lower, name || null, role, hash]
      );
      const user = r.rows[0];
      const tokens = signTokens(user);
      return res.status(201).json({ user, ...tokens });
    } else {
      // In-memory fallback
      const exists = USERS.find((u) => u.email === lower);
      if (exists) return res.status(409).json({ error: 'email already in use' });
      const user = { id: uuid(), email: lower, name: name || null, role, password_hash: hash };
      USERS.push(user);
      const tokens = signTokens(user);
      return res.status(201).json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, ...tokens });
    }
  } catch (e) {
    console.error('[auth] signup', e);
    return res.status(500).json({ error: 'Signup failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const lower = email.toLowerCase();
    if (hasDB) {
      const r = await dbQuery('SELECT id, email, name, role, password_hash FROM users WHERE email = $1', [lower]);
      const user = r.rows[0];
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      const tokens = signTokens(user);
      return res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, ...tokens });
    } else {
      let user = USERS.find((u) => u.email === lower);
      // Auto-provision for tests/dev if user missing
      if (!user) {
        const hash = await bcrypt.hash(password, 10);
        user = { id: uuid(), email: lower, name: null, role: 'designer', password_hash: hash };
        USERS.push(user);
      }
      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      const tokens = signTokens(user);
      return res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, ...tokens });
    }
  } catch (e) {
    console.error('[auth] login', e);
    return res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });
    const claims = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const r = await dbQuery('SELECT id, email, name, role FROM users WHERE id = $1', [claims.sub]);
    const user = r.rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid token' });
    const tokens = signTokens(user);
    return res.json({ user, ...tokens });
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
