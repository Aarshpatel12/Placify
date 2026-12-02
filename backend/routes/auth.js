const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const {
  findUserByEmail,
  findUserByUsername,
  findUserById,
  recomputeAndSaveAllUsers,
  sanitizeUser
} = require('../db/store');
const { hashPassword, verifyPassword } = require('../db/seedData');
const { requireAuth, optionalAuth, issueSessionToken, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function buildNewUserPayload({ name, email, picture, role = 'student', college, companyName, passwordHash }) {
  const baseHandle = (email ? email.split('@')[0] : name || 'user')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 18) || 'placifyuser';
  const suffix = crypto.randomBytes(2).toString('hex');
  const id = `u_${crypto.randomBytes(4).toString('hex')}`;

  return {
    id,
    name: name || baseHandle,
    username: `${baseHandle}_${suffix}`,
    email: email || '',
    passwordHash,
    avatarUrl: picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name || baseHandle)}`,
    role: role === 'recruiter' ? 'recruiter' : 'student',
    title: role === 'recruiter' ? 'Technical Recruiter' : 'New Recruit',
    isVerified: false,
    verificationToken: `placify-verify-${crypto.randomBytes(4).toString('hex')}`,
    location: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    college: college || '',
    graduationYear: '2027',
    openToWork: role !== 'recruiter',
    autoApplyEnabled: role !== 'recruiter',
    preferredRoles: role === 'recruiter' ? [] : ['Full-Stack Engineer'],
    preferredLocations: ['Bengaluru', 'Remote'],
    companyName: companyName || '',
    companyRole: role === 'recruiter' ? 'Technical Recruiter' : '',
    links: { github: '', linkedin: '', leetcode: '', codeforces: '' },
    verifiedAccounts: {
      github: { verified: false, username: '', method: '', lastSyncedAt: '' },
      leetcode: { verified: false, username: '', method: '', lastSyncedAt: '' },
      codeforces: { verified: false, username: '', method: '', lastSyncedAt: '' },
      linkedin: { verified: false, method: '', lastSyncedAt: '' }
    },
    externalStats: {},
    scoreBreakdown: { totalScore: 0, codingScore: 0, projectScore: 0, profileScore: 0, arenaScore: 0 },
    publicSkillScore: 0,
    globalRank: 0,
    indiaRank: 0,
    githubStreak: 0,
    topRepositories: [],
    roadmapProgress: 0,
    unlockedBadges: [],
    education: [],
    keySkills: [],
    languages: ['English'],
    experiences: [],
    competitiveExams: [],
    placify250Progress: { solvedIds: [], starredIds: [], streak: 0, lastSolvedDate: '' },
    defeatedBossIds: []
  };
}

router.post('/google', async (req, res) => {
  try {
    const { token, role } = req.body;
    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(6000)
    });

    if (!userRes.ok) {
      return res.status(401).json({ error: 'Invalid Google Access Token' });
    }

    const payload = await userRes.json();
    const { email, name, picture } = payload;

    let user = await findUserByEmail(email);
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const newUser = buildNewUserPayload({ name, email, picture, role });
      user = await recomputeAndSaveAllUsers(newUser);
    }

    const sessionToken = issueSessionToken(user);
    res.json({
      token: sessionToken,
      user: sanitizeUser(user),
      isNewUser
    });
  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(401).json({ error: 'Invalid Google Token' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'student', college, companyName } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const newUser = buildNewUserPayload({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      college,
      companyName,
      passwordHash: hashPassword(password)
    });

    // Ensure unique username
    if (await findUserByUsername(newUser.username)) {
      newUser.username = `${newUser.username}_${crypto.randomBytes(2).toString('hex')}`;
    }

    const saved = await recomputeAndSaveAllUsers(newUser);
    const sessionToken = issueSessionToken(saved);

    res.status(201).json({
      token: sessionToken,
      user: sanitizeUser(saved),
      isNewUser: true
    });
  } catch (err) {
    console.error('Register Error:', err);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await findUserByEmail(email.trim());
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const sessionToken = issueSessionToken(user);
    res.json({
      token: sessionToken,
      user: sanitizeUser(user),
      isNewUser: false
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/demo', async (req, res) => {
  try {
    const { role = 'student' } = req.body || {};
    const targetId = role === 'recruiter' ? 'hr_1' : 'u1';
    const user = await findUserById(targetId);
    if (!user) {
      return res.status(404).json({ error: 'Demo account not found' });
    }
    const token = issueSessionToken(user);
    res.json({
      token,
      user: sanitizeUser(user),
      isNewUser: false
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: req.safeUser });
});

router.get('/linkedin', optionalAuth, (req, res) => {
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI || 'http://localhost:5000/api/auth/linkedin/callback';
  if (!clientId) {
    return res.status(501).json({
      configured: false,
      error: 'LinkedIn OAuth is not configured yet. Add LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in .env, or upload your LinkedIn Save-to-PDF export in Profile / ATS.'
    });
  }

  const role = req.query.role === 'recruiter' ? 'recruiter' : 'student';
  const redirectPath = typeof req.query.redirect === 'string' && req.query.redirect.startsWith('/')
    ? req.query.redirect
    : '/profile';

  const state = jwt.sign(
    {
      userId: req.user ? req.user.id : null,
      role,
      redirectPath,
      nonce: crypto.randomBytes(6).toString('hex')
    },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  const scope = encodeURIComponent('openid profile email');
  const url = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}&scope=${scope}`;
  res.json({ configured: true, url });
});

router.get('/linkedin/callback', async (req, res) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5555';
  const { code, state } = req.query;
  if (!code || !process.env.LINKEDIN_CLIENT_ID || !process.env.LINKEDIN_CLIENT_SECRET) {
    return res.redirect(`${frontendUrl}/profile?linkedin=unconfigured`);
  }

  let stateData = { userId: null, role: 'student', redirectPath: '/profile' };
  if (state) {
    try {
      stateData = jwt.verify(String(state), JWT_SECRET);
    } catch {
      return res.redirect(`${frontendUrl}/profile?linkedin=invalid_state`);
    }
  }

  try {
    const redirectUri = process.env.LINKEDIN_REDIRECT_URI || 'http://localhost:5000/api/auth/linkedin/callback';
    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: String(code),
        client_id: process.env.LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
        redirect_uri: redirectUri
      })
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      return res.redirect(`${frontendUrl}/profile?linkedin=failed`);
    }

    const profileRes = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = await profileRes.json();

    // Case 1: Logged-in user linking/verifying their LinkedIn identity
    let user = stateData.userId ? await findUserById(stateData.userId) : null;
    if (user) {
      await recomputeAndSaveAllUsers({
        ...user,
        avatarUrl: user.avatarUrl || profile.picture,
        verifiedAccounts: {
          ...(user.verifiedAccounts || {}),
          linkedin: { verified: true, method: 'oauth', lastSyncedAt: new Date().toISOString() }
        },
        externalStats: {
          ...(user.externalStats || {}),
          linkedin: {
            ...(user.externalStats?.linkedin || {}),
            headline: user.externalStats?.linkedin?.headline || `${profile.name || user.name} (LinkedIn Verified)`,
            fetchedAt: new Date().toISOString()
          }
        }
      });
      return res.redirect(`${frontendUrl}${stateData.redirectPath || '/profile'}?linkedin=verified`);
    }

    // Case 2: Signing in / creating a new account via LinkedIn
    if (profile.email) {
      user = await findUserByEmail(profile.email);
      let isNewUser = false;
      if (!user) {
        isNewUser = true;
        user = buildNewUserPayload({
          name: profile.name || profile.given_name || 'LinkedIn User',
          email: profile.email,
          picture: profile.picture,
          role: stateData.role || 'student'
        });
      }
      const saved = await recomputeAndSaveAllUsers({
        ...user,
        verifiedAccounts: {
          ...(user.verifiedAccounts || {}),
          linkedin: { verified: true, method: 'oauth', lastSyncedAt: new Date().toISOString() }
        },
        externalStats: {
          ...(user.externalStats || {}),
          linkedin: {
            ...(user.externalStats?.linkedin || {}),
            headline: user.externalStats?.linkedin?.headline || `${profile.name || user.name} (LinkedIn Verified)`,
            fetchedAt: new Date().toISOString()
          }
        }
      });
      const sessionToken = issueSessionToken(saved);
      const targetPath = saved.role === 'recruiter' ? '/recruiter' : (isNewUser ? '/onboarding' : '/profile');
      return res.redirect(`${frontendUrl}${targetPath}?linkedin=verified&authToken=${encodeURIComponent(sessionToken)}`);
    }

    return res.redirect(`${frontendUrl}/profile?linkedin=failed`);
  } catch (err) {
    console.error('LinkedIn OAuth Error:', err);
    return res.redirect(`${frontendUrl}/profile?linkedin=error`);
  }
});

module.exports = router;
