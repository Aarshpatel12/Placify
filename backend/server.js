require('dotenv').config();
const express = require('express');
const cors = require('cors');

const {
  initDatabase,
  getStorageMode,
  findUserById,
  getAllUsers,
  recomputeAndSaveAllUsers,
  getContest,
  sanitizeUser
} = require('./db/store');
const { syncGitHubProfile, syncLeetCodeProfile, syncCodeforcesProfile } = require('./services/profileSync');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const leaderboardRoutes = require('./routes/leaderboard');
const jobsRoutes = require('./routes/jobs');
const atsRoutes = require('./routes/ats');
const forumRoutes = require('./routes/forum');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    storageMode: getStorageMode(),
    integrations: {
      googleOAuth: Boolean(process.env.GOOGLE_CLIENT_ID),
      githubTokenConfigured: Boolean(process.env.GITHUB_TOKEN),
      linkedinOAuthConfigured: Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET)
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api', jobsRoutes);
app.use('/api/ats', atsRoutes);
app.use('/api/forum', forumRoutes);

// Legacy compatibility endpoints
app.get('/api/user', async (req, res) => {
  try {
    const user = await findUserById('u1');
    res.json(sanitizeUser(user));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/contest', async (req, res) => {
  try {
    const contest = await getContest('c1');
    res.json(contest);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Background auto-refresh for stale student profiles (>24h old)
async function refreshStaleProfiles() {
  try {
    const users = await getAllUsers();
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const staleStudents = users
      .filter((u) => u.role !== 'recruiter' && (!u.lastSyncedAt || new Date(u.lastSyncedAt).getTime() < cutoff))
      .slice(0, 3); // Rate-limit friendly batch

    for (const s of staleStudents) {
      if (!s.links?.github && !s.links?.leetcode && !s.links?.codeforces) continue;
      const [gh, lc, cf] = await Promise.all([
        syncGitHubProfile(s.links?.github, s.verificationToken),
        syncLeetCodeProfile(s.links?.leetcode, s.verificationToken),
        syncCodeforcesProfile(s.links?.codeforces)
      ]);
      const nextExternal = { ...(s.externalStats || {}) };
      if (gh.ok) nextExternal.github = gh.stats;
      if (lc.ok) nextExternal.leetcode = lc.stats;
      if (cf.ok) nextExternal.codeforces = cf.stats;
      await recomputeAndSaveAllUsers({ ...s, externalStats: nextExternal, lastSyncedAt: new Date().toISOString() });
    }
  } catch (err) {
    console.warn('Background profile refresh skipped:', err.message);
  }
}

const PORT = process.env.PORT || 5000;

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} (storage: ${getStorageMode()})`);
    // Refresh stale profiles every 12 hours
    setInterval(refreshStaleProfiles, 12 * 60 * 60 * 1000);
  });
});
