/**
 * Transparent Placify scoring, domain tagging, ranking, and job-matching engine.
 */

function inferPrimaryDomain(user) {
  const tokens = [
    ...(user.keySkills || []),
    ...(user.preferredRoles || []),
    ...(user.externalStats?.github?.topLanguages || [])
  ]
    .join(' ')
    .toLowerCase();

  if (/(machine learning|deep learning|pytorch|tensorflow|nlp|ai|data science|llm)/.test(tokens)) {
    return 'AI / ML';
  }
  if (/(node|express|django|fastapi|spring|go|rust|redis|kafka|microservices|postgres|mongodb|backend)/.test(tokens)) {
    return 'Backend';
  }
  if (/(react|next|vue|angular|tailwind|css|html|frontend|ui\/ux)/.test(tokens)) {
    return 'Frontend';
  }
  if (/(c\+\+|dsa|algorithms|competitive|codeforces)/.test(tokens)) {
    return 'DSA / CP';
  }
  return 'Full-Stack';
}

function calculateScoreBreakdown(user) {
  const lc = user.externalStats?.leetcode;
  const cf = user.externalStats?.codeforces;
  const gh = user.externalStats?.github;
  const li = user.externalStats?.linkedin;

  // 1. DSA & Competitive Coding Score
  let codingScore = 0;
  if (lc && lc.totalSolved) {
    codingScore += (lc.easySolved || 0) * 5;
    codingScore += (lc.mediumSolved || 0) * 15;
    codingScore += (lc.hardSolved || 0) * 35;
    if (lc.contestRating && lc.contestRating > 1400) {
      codingScore += Math.round((lc.contestRating - 1400) * 1.5);
    }
  }
  if (cf && cf.rating) {
    codingScore += Math.round(cf.rating * 0.6);
  }
  if (user.verifiedAccounts?.leetcode?.verified) {
    codingScore += 300;
  }

  // 2. Projects & Open Source Score
  let projectScore = 0;
  if (gh) {
    projectScore += Math.min(gh.publicRepos || 0, 40) * 60;
    projectScore += Math.min(gh.totalStars || 0, 100) * 100;
    projectScore += Math.min(gh.followers || 0, 100) * 20;
    projectScore += Math.min((gh.topLanguages || []).length, 6) * 100;
  }
  if (user.verifiedAccounts?.github?.verified) {
    projectScore += 500;
  }

  // 3. Profile, LinkedIn, Education, Experience & Resume Score
  let profileScore = 0;
  if (user.links?.linkedin) {
    profileScore += 250;
  }
  if (user.verifiedAccounts?.linkedin?.verified || li?.importedFromPdf) {
    profileScore += 750;
  }
  const experiences = user.experiences || [];
  const workCount = experiences.filter((e) => e.type === 'Internship' || e.type === 'Employment').length;
  const projectExpCount = experiences.filter((e) => e.type === 'Project').length;
  profileScore += Math.min(workCount, 4) * 500;
  profileScore += Math.min(projectExpCount, 5) * 200;
  profileScore += Math.min((user.education || []).length, 3) * 150;
  profileScore += Math.min((user.keySkills || []).length, 10) * 50;
  if (user.resumeData?.atsScore) {
    profileScore += Math.round(user.resumeData.atsScore * 5);
  } else if (user.resumeUrl) {
    profileScore += 200;
  }

  // 4. Placify Arena & Academy Score
  const solved250 = user.placify250Progress?.solvedIds?.length || 0;
  const bossCount = user.defeatedBossIds?.length || 0;
  const arenaScore = solved250 * 25 + bossCount * 500;

  const totalScore = codingScore + projectScore + profileScore + arenaScore;

  return {
    totalScore,
    codingScore,
    projectScore,
    profileScore,
    arenaScore
  };
}

function estimateExpectedPackage(totalScore, country = 'India') {
  if (country === 'India') {
    if (totalScore >= 11000) return '24 - 36 LPA';
    if (totalScore >= 8500) return '16 - 24 LPA';
    if (totalScore >= 6000) return '10 - 16 LPA';
    if (totalScore >= 3500) return '6 - 10 LPA';
    return '4 - 6 LPA';
  }
  if (totalScore >= 11000) return '$150k - $200k';
  if (totalScore >= 8500) return '$120k - $150k';
  if (totalScore >= 6000) return '$90k - $120k';
  return '$65k - $90k';
}

function applyScoringToUser(user) {
  const breakdown = calculateScoreBreakdown(user);
  const primaryDomain = inferPrimaryDomain(user);
  const githubVerified = Boolean(user.verifiedAccounts?.github?.verified);
  const leetcodeVerified = Boolean(user.verifiedAccounts?.leetcode?.verified);
  const linkedinVerified = Boolean(user.verifiedAccounts?.linkedin?.verified);

  return {
    ...user,
    scoreBreakdown: breakdown,
    publicSkillScore: breakdown.totalScore,
    primaryDomain,
    expectedPackage: user.expectedPackage || estimateExpectedPackage(breakdown.totalScore, user.country || 'India'),
    isVerified: Boolean(user.isVerified || githubVerified || leetcodeVerified || linkedinVerified),
    topRepositories:
      user.externalStats?.github?.topRepositories?.length
        ? user.externalStats.github.topRepositories.map((r) => r.name)
        : user.topRepositories || []
  };
}

function recomputeAllRankings(users) {
  const scored = users.map((u) => (u.role === 'recruiter' ? u : applyScoringToUser(u)));

  const students = scored
    .filter((u) => u.role !== 'recruiter')
    .sort((a, b) => (b.publicSkillScore || 0) - (a.publicSkillScore || 0));

  const globalRankMap = new Map();
  students.forEach((s, idx) => globalRankMap.set(s.id, idx + 1));

  const indiaStudents = students.filter((s) => (s.country || 'India').toLowerCase() === 'india');
  const indiaRankMap = new Map();
  indiaStudents.forEach((s, idx) => indiaRankMap.set(s.id, idx + 1));

  // Domain sub-ranks across India pool
  const dsaSorted = [...indiaStudents].sort((a, b) => (b.scoreBreakdown?.codingScore || 0) - (a.scoreBreakdown?.codingScore || 0));
  const backendPool = indiaStudents.filter((s) => ['Backend', 'Full-Stack'].includes(s.primaryDomain));
  const frontendPool = indiaStudents.filter((s) => ['Frontend', 'Full-Stack'].includes(s.primaryDomain));
  const aimlPool = indiaStudents.filter((s) => s.primaryDomain === 'AI / ML');

  const rankIndexMap = (arr) => {
    const m = new Map();
    arr.forEach((s, i) => m.set(s.id, i + 1));
    return m;
  };

  const dsaMap = rankIndexMap(dsaSorted);
  const backendMap = rankIndexMap(backendPool);
  const frontendMap = rankIndexMap(frontendPool);
  const aimlMap = rankIndexMap(aimlPool);

  return scored.map((u) => {
    if (u.role === 'recruiter') return u;
    return {
      ...u,
      globalRank: globalRankMap.get(u.id) || 0,
      indiaRank: indiaRankMap.get(u.id) || 0,
      domainRanks: {
        dsa: dsaMap.get(u.id) || null,
        backend: backendMap.get(u.id) || null,
        frontend: frontendMap.get(u.id) || null,
        aiml: aimlMap.get(u.id) || null
      }
    };
  });
}

function calculateJobMatch(student, job) {
  if (!student || !job) return { matchScore: 0, eligible: false };

  const studentSkills = new Set(
    [
      ...(student.keySkills || []),
      ...(student.externalStats?.github?.topLanguages || [])
    ].map((s) => s.toLowerCase())
  );

  const jobTags = (job.tags || []).map((t) => t.toLowerCase());
  let skillMatches = 0;
  jobTags.forEach((tag) => {
    for (const s of studentSkills) {
      if (s.includes(tag) || tag.includes(s)) {
        skillMatches += 1;
        break;
      }
    }
  });

  const skillRatio = jobTags.length > 0 ? skillMatches / jobTags.length : 0.5;
  const xpRatio = job.requiredXP > 0 ? Math.min((student.publicSkillScore || 0) / job.requiredXP, 1.25) : 1;
  const locBonus =
    job.workMode === 'Remote' ||
    (student.location && job.location && job.location.toLowerCase().includes(student.location.toLowerCase()))
      ? 10
      : 0;

  const rawScore = Math.round(skillRatio * 55 + Math.min(xpRatio, 1) * 35 + locBonus);
  const matchScore = Math.max(15, Math.min(99, rawScore));
  const eligible = (student.publicSkillScore || 0) >= (job.requiredXP || 0);

  return { matchScore, eligible };
}

module.exports = {
  inferPrimaryDomain,
  calculateScoreBreakdown,
  estimateExpectedPackage,
  applyScoringToUser,
  recomputeAllRankings,
  calculateJobMatch
};
