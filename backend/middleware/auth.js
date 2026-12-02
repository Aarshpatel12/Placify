const jwt = require('jsonwebtoken');
const { findUserById, sanitizeUser } = require('../db/store');

const JWT_SECRET = process.env.JWT_SECRET || 'placify_super_secret_jwt_key_2026';

async function resolveUserFromHeader(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await findUserById(decoded.userId);
    return user || null;
  } catch {
    return null;
  }
}

async function requireAuth(req, res, next) {
  const user = await resolveUserFromHeader(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.user = user;
  req.safeUser = sanitizeUser(user);
  next();
}

async function optionalAuth(req, res, next) {
  const user = await resolveUserFromHeader(req);
  req.user = user;
  req.safeUser = user ? sanitizeUser(user) : null;
  next();
}

function requireRecruiter(req, res, next) {
  if (!req.user || req.user.role !== 'recruiter') {
    return res.status(403).json({ error: 'HR / Recruiter access required' });
  }
  next();
}

function issueSessionToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role || 'student' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

module.exports = {
  JWT_SECRET,
  requireAuth,
  optionalAuth,
  requireRecruiter,
  issueSessionToken
};
