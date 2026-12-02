const express = require('express');
const {
  findUserByUsername,
  recomputeAndSaveAllUsers,
  sanitizeUser
} = require('../db/store');
const { requireAuth } = require('../middleware/auth');
const {
  syncGitHubProfile,
  syncLeetCodeProfile,
  syncCodeforcesProfile
} = require('../services/profileSync');

const router = express.Router();

// Public verified student dossier (for HR sharing & /u/:username)
router.get('/u/:username', async (req, res) => {
  try {
    const user = await findUserByUsername(req.params.username);
    if (!user) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    const safe = sanitizeUser(user);
    // Do not leak private phone/email on unauthenticated public profiles
    delete safe.phone;
    res.json({ profile: safe });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update current user's profile & recompute rankings
router.put('/', requireAuth, async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'title',
      'avatarUrl',
      'location',
      'state',
      'country',
      'college',
      'graduationYear',
      'gender',
      'dob',
      'phone',
      'openToWork',
      'autoApplyEnabled',
      'preferredRoles',
      'preferredLocations',
      'expectedPackage',
      'companyName',
      'companyRole',
      'companyWebsite',
      'links',
      'education',
      'keySkills',
      'languages',
      'experiences',
      'competitiveExams',
      'resumeUrl'
    ];

    const patch = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        patch[key] = req.body[key];
      }
    }

    // Merge links carefully
    if (patch.links) {
      patch.links = { ...(req.user.links || {}), ...patch.links };
    }

    const updated = await recomputeAndSaveAllUsers({
      ...req.user,
      ...patch
    });

    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    console.error('Profile Update Error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Sync real GitHub, LeetCode & Codeforces stats on the backend
router.post('/sync', requireAuth, async (req, res) => {
  try {
    const currentUser = req.user;
    const incomingLinks = req.body?.links ? { ...(currentUser.links || {}), ...req.body.links } : currentUser.links || {};
    const verificationToken = currentUser.verificationToken || `placify-verify-${currentUser.id}`;

    const [ghResult, lcResult, cfResult] = await Promise.all([
      syncGitHubProfile(incomingLinks.github, verificationToken),
      syncLeetCodeProfile(incomingLinks.leetcode, verificationToken),
      syncCodeforcesProfile(incomingLinks.codeforces)
    ]);

    const nextExternalStats = { ...(currentUser.externalStats || {}) };
    const nextVerified = { ...(currentUser.verifiedAccounts || {}) };
    let mergedSkills = [...(currentUser.keySkills || [])];

    if (ghResult.ok) {
      nextExternalStats.github = ghResult.stats;
      nextVerified.github = {
        verified: ghResult.verified || Boolean(nextVerified.github?.verified),
        username: ghResult.username,
        method: ghResult.verified ? 'bio_token' : (nextVerified.github?.method || ''),
        lastSyncedAt: new Date().toISOString()
      };
      // Automatically enrich skills with top GitHub languages
      const existingLower = new Set(mergedSkills.map((s) => s.toLowerCase()));
      (ghResult.stats.topLanguages || []).forEach((lang) => {
        if (!existingLower.has(lang.toLowerCase())) {
          mergedSkills.push(lang);
          existingLower.add(lang.toLowerCase());
        }
      });
    }

    if (lcResult.ok) {
      nextExternalStats.leetcode = lcResult.stats;
      nextVerified.leetcode = {
        verified: lcResult.verified || Boolean(nextVerified.leetcode?.verified),
        username: lcResult.username,
        method: lcResult.verified ? 'bio_token' : (nextVerified.leetcode?.method || ''),
        lastSyncedAt: new Date().toISOString()
      };
    }

    if (cfResult.ok) {
      nextExternalStats.codeforces = cfResult.stats;
      nextVerified.codeforces = {
        verified: true,
        username: cfResult.username,
        method: 'api',
        lastSyncedAt: new Date().toISOString()
      };
    }

    const updated = await recomputeAndSaveAllUsers({
      ...currentUser,
      verificationToken,
      links: incomingLinks,
      externalStats: nextExternalStats,
      verifiedAccounts: nextVerified,
      keySkills: mergedSkills,
      lastSyncedAt: new Date().toISOString()
    });

    res.json({
      user: sanitizeUser(updated),
      syncReport: {
        github: { ok: ghResult.ok, status: ghResult.status, verified: ghResult.verified || false, message: ghResult.message || 'GitHub synced' },
        leetcode: { ok: lcResult.ok, status: lcResult.status, verified: lcResult.verified || false, message: lcResult.message || 'LeetCode synced' },
        codeforces: { ok: cfResult.ok, status: cfResult.status, message: cfResult.message || 'Codeforces synced' }
      }
    });
  } catch (err) {
    console.error('Sync Error:', err);
    res.status(500).json({ error: 'Profile sync failed' });
  }
});

// Persist Arena boss completion
router.post('/arena-complete', requireAuth, async (req, res) => {
  try {
    const { bossId, badge } = req.body;
    const defeated = new Set(req.user.defeatedBossIds || []);
    if (bossId) defeated.add(bossId);

    const badges = [...(req.user.unlockedBadges || [])];
    if (badge && badge.id && !badges.some((b) => b.id === badge.id)) {
      badges.push(badge);
    }

    const updated = await recomputeAndSaveAllUsers({
      ...req.user,
      defeatedBossIds: [...defeated],
      unlockedBadges: badges
    });

    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Persist Placify 250 sheet progress
router.post('/placify250', requireAuth, async (req, res) => {
  try {
    const { solvedIds, starredIds, streak, lastSolvedDate } = req.body;
    const updated = await recomputeAndSaveAllUsers({
      ...req.user,
      placify250Progress: {
        solvedIds: Array.isArray(solvedIds) ? solvedIds : req.user.placify250Progress?.solvedIds || [],
        starredIds: Array.isArray(starredIds) ? starredIds : req.user.placify250Progress?.starredIds || [],
        streak: typeof streak === 'number' ? streak : req.user.placify250Progress?.streak || 0,
        lastSolvedDate: lastSolvedDate || new Date().toISOString().slice(0, 10)
      }
    });
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
