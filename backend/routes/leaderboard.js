const express = require('express');
const { getAllUsers } = require('../db/store');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const {
      region = 'India',
      domain = 'all',
      search = '',
      skill = '',
      college = '',
      graduationYear = '',
      location = '',
      minScore = '0',
      verifiedOnly = 'false',
      openToWorkOnly = 'false'
    } = req.query;

    const allUsers = await getAllUsers();
    const students = allUsers.filter((u) => u.role !== 'recruiter');

    // Compute facets across India + Global students
    const indiaPool = students.filter((s) => (s.country || 'India').toLowerCase() === 'india');
    const basePool =
      region === 'Global'
        ? students
        : indiaPool;

    const colleges = [...new Set(basePool.map((s) => s.college).filter(Boolean))].sort();
    const locations = [...new Set(basePool.map((s) => s.location).filter(Boolean))].sort();
    const graduationYears = [...new Set(basePool.map((s) => s.graduationYear).filter(Boolean))].sort();
    const skillsSet = new Set();
    basePool.forEach((s) => (s.keySkills || []).forEach((sk) => skillsSet.add(sk)));

    let filtered = [...basePool];

    if (domain && domain !== 'all') {
      const domLower = String(domain).toLowerCase();
      filtered = filtered.filter((s) => {
        const pd = (s.primaryDomain || '').toLowerCase();
        if (domLower === 'dsa') return (s.externalStats?.leetcode?.totalSolved || 0) > 0 || pd.includes('dsa');
        if (domLower === 'backend') return pd.includes('backend') || pd.includes('full-stack');
        if (domLower === 'frontend') return pd.includes('frontend') || pd.includes('full-stack');
        if (domLower === 'aiml') return pd.includes('ai') || pd.includes('ml');
        return true;
      });
    }

    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(
        (s) =>
          (s.name || '').toLowerCase().includes(q) ||
          (s.username || '').toLowerCase().includes(q) ||
          (s.college || '').toLowerCase().includes(q) ||
          (s.location || '').toLowerCase().includes(q) ||
          (s.keySkills || []).some((k) => k.toLowerCase().includes(q))
      );
    }

    if (skill) {
      const sk = String(skill).toLowerCase();
      filtered = filtered.filter((s) =>
        (s.keySkills || []).some((k) => k.toLowerCase().includes(sk)) ||
        (s.externalStats?.github?.topLanguages || []).some((l) => l.toLowerCase().includes(sk))
      );
    }

    if (college) {
      filtered = filtered.filter((s) => (s.college || '').toLowerCase() === String(college).toLowerCase());
    }

    if (graduationYear) {
      filtered = filtered.filter((s) => String(s.graduationYear || '') === String(graduationYear));
    }

    if (location) {
      filtered = filtered.filter((s) => (s.location || '').toLowerCase() === String(location).toLowerCase());
    }

    const minScoreNum = Number(minScore) || 0;
    if (minScoreNum > 0) {
      filtered = filtered.filter((s) => (s.publicSkillScore || 0) >= minScoreNum);
    }

    if (verifiedOnly === 'true') {
      filtered = filtered.filter((s) => Boolean(s.isVerified));
    }

    if (openToWorkOnly === 'true') {
      filtered = filtered.filter((s) => s.openToWork !== false);
    }

    // Sort by domain score when viewing DSA, else total score
    if (domain === 'dsa') {
      filtered.sort((a, b) => (b.scoreBreakdown?.codingScore || 0) - (a.scoreBreakdown?.codingScore || 0));
    } else {
      filtered.sort((a, b) => (b.publicSkillScore || 0) - (a.publicSkillScore || 0));
    }

    const entries = filtered.map((s, idx) => ({
      userId: s.id,
      name: s.name,
      username: s.username,
      avatarUrl: s.avatarUrl,
      title: s.title,
      college: s.college || 'Independent',
      graduationYear: s.graduationYear || '2027',
      location: s.location || 'India',
      state: s.state || '',
      country: s.country || 'India',
      primaryDomain: s.primaryDomain || 'Full-Stack',
      openToWork: s.openToWork !== false,
      isVerified: Boolean(s.isVerified),
      verifiedAccounts: s.verifiedAccounts || {},
      keySkills: s.keySkills || [],
      topRepositories: s.topRepositories || [],
      externalStats: s.externalStats || {},
      links: s.links || {},
      resumeUrl: s.resumeUrl || '',
      resumeData: s.resumeData || null,
      experiences: s.experiences || [],
      education: s.education || [],
      score: s.publicSkillScore || 0,
      codingScore: s.scoreBreakdown?.codingScore || 0,
      projectScore: s.scoreBreakdown?.projectScore || 0,
      profileScore: s.scoreBreakdown?.profileScore || 0,
      arenaScore: s.scoreBreakdown?.arenaScore || 0,
      // Backward-compatible bar fields
      learningScore: (s.scoreBreakdown?.codingScore || 0),
      buildingScore: (s.scoreBreakdown?.projectScore || 0),
      competingScore: (s.scoreBreakdown?.profileScore || 0) + (s.scoreBreakdown?.arenaScore || 0),
      rank: region === 'Global' ? (s.globalRank || idx + 1) : (s.indiaRank || idx + 1),
      filteredPosition: idx + 1,
      indiaRank: s.indiaRank || 0,
      globalRank: s.globalRank || 0,
      trend: 'up',
      region: region === 'Global' ? 'Global' : 'India',
      expectedPackage: s.expectedPackage || '10 - 16 LPA'
    }));

    res.json({
      entries,
      facets: {
        colleges,
        locations,
        graduationYears,
        skills: [...skillsSet].sort()
      },
      totals: {
        indiaCount: indiaPool.length,
        globalCount: students.length
      }
    });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
