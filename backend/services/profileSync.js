const pdfParse = require('pdf-parse');

const KNOWN_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue', 'Angular', 'HTML', 'CSS', 'Tailwind',
  'Node.js', 'Express', 'Python', 'Django', 'FastAPI', 'Flask', 'Java', 'Spring Boot', 'C++', 'C#', '.NET',
  'Go', 'Rust', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'GraphQL', 'REST API',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Linux', 'Git', 'CI/CD',
  'Machine Learning', 'Deep Learning', 'NLP', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'Pandas',
  'Data Structures', 'Algorithms', 'System Design', 'Microservices', 'WebSockets', 'Kafka', 'UI/UX', 'Figma'
];

function extractHandle(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  // Remove query string & hash
  const clean = trimmed.split('?')[0].split('#')[0];
  if (!clean.includes('/')) return clean.replace(/^@/, '');
  const parts = clean.split('/').filter(Boolean);
  // Handle URLs like leetcode.com/u/username or github.com/username
  const last = parts[parts.length - 1];
  if (parts.length >= 2 && parts[parts.length - 2] === 'u') {
    return last;
  }
  return last.replace(/^@/, '');
}

async function syncGitHubProfile(githubInput, verificationToken) {
  const username = extractHandle(githubInput);
  if (!username) {
    return { ok: false, status: 'missing', message: 'No GitHub username or URL provided.' };
  }

  const headers = {
    'User-Agent': 'Placify-Career-Platform',
    Accept: 'application/vnd.github+json'
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers,
      signal: AbortSignal.timeout(6000)
    });

    if (userRes.status === 404) {
      return { ok: false, status: 'not_found', username, message: `GitHub user "${username}" not found.` };
    }
    if (userRes.status === 403 || userRes.status === 429) {
      return {
        ok: false,
        status: 'rate_limited',
        username,
        message: 'GitHub API rate limit reached. Add GITHUB_TOKEN in .env for 5,000 req/hr.'
      };
    }
    if (!userRes.ok) {
      return { ok: false, status: 'error', username, message: `GitHub returned HTTP ${userRes.status}.` };
    }

    const userData = await userRes.json();

    let totalStars = 0;
    let topLanguages = [];
    let topRepositories = [];

    const reposRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`,
      { headers, signal: AbortSignal.timeout(6000) }
    );

    if (reposRes.ok) {
      const repos = await reposRes.json();
      if (Array.isArray(repos)) {
        const langCounts = {};
        const nonForkRepos = repos.filter((r) => !r.fork);
        nonForkRepos.forEach((r) => {
          totalStars += r.stargazers_count || 0;
          if (r.language) {
            langCounts[r.language] = (langCounts[r.language] || 0) + 1;
          }
        });
        topLanguages = Object.entries(langCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([lang]) => lang);

        topRepositories = [...nonForkRepos]
          .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
          .slice(0, 5)
          .map((r) => ({
            name: r.name,
            stars: r.stargazers_count || 0,
            language: r.language || 'Code',
            url: r.html_url,
            description: r.description || ''
          }));
      }
    }

    const bio = userData.bio || '';
    const verified = Boolean(verificationToken && bio.includes(verificationToken));

    return {
      ok: true,
      status: 'synced',
      username,
      verified,
      stats: {
        username,
        publicRepos: userData.public_repos || 0,
        followers: userData.followers || 0,
        totalStars,
        topLanguages,
        topRepositories,
        status: 'synced',
        fetchedAt: new Date().toISOString()
      }
    };
  } catch (err) {
    return {
      ok: false,
      status: 'network_error',
      username,
      message: err.message || 'Unable to reach GitHub API.'
    };
  }
}

async function syncLeetCodeProfile(leetcodeInput, verificationToken) {
  const username = extractHandle(leetcodeInput);
  if (!username) {
    return { ok: false, status: 'missing', message: 'No LeetCode username or URL provided.' };
  }

  const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile {
          ranking
          aboutMe
        }
        submitStats {
          acSubmissionNum {
            difficulty
            count
          }
        }
      }
      userContestRanking(username: $username) {
        rating
      }
    }
  `;

  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; PlacifyBot/1.0)',
        Referer: 'https://leetcode.com'
      },
      body: JSON.stringify({ query, variables: { username } }),
      signal: AbortSignal.timeout(6000)
    });

    if (!res.ok) {
      return { ok: false, status: 'error', username, message: `LeetCode returned HTTP ${res.status}.` };
    }

    const json = await res.json();
    const matched = json?.data?.matchedUser;
    if (!matched) {
      return { ok: false, status: 'not_found', username, message: `LeetCode user "${username}" not found.` };
    }

    const acList = matched.submitStats?.acSubmissionNum || [];
    const findCount = (diff) => acList.find((x) => x.difficulty === diff)?.count || 0;

    const easySolved = findCount('Easy');
    const mediumSolved = findCount('Medium');
    const hardSolved = findCount('Hard');
    const totalSolved = findCount('All') || easySolved + mediumSolved + hardSolved;
    const aboutMe = matched.profile?.aboutMe || '';
    const verified = Boolean(verificationToken && aboutMe.includes(verificationToken));

    return {
      ok: true,
      status: 'synced',
      username,
      verified,
      stats: {
        username: matched.username || username,
        totalSolved,
        easySolved,
        mediumSolved,
        hardSolved,
        ranking: matched.profile?.ranking || 0,
        contestRating: Math.round(json?.data?.userContestRanking?.rating || 0),
        status: 'synced',
        fetchedAt: new Date().toISOString()
      }
    };
  } catch (err) {
    return {
      ok: false,
      status: 'network_error',
      username,
      message: err.message || 'Unable to reach LeetCode GraphQL API.'
    };
  }
}

async function syncCodeforcesProfile(cfInput) {
  const username = extractHandle(cfInput);
  if (!username) {
    return { ok: false, status: 'missing', message: 'No Codeforces handle provided.' };
  }

  try {
    const res = await fetch(
      `https://codeforces.com/api/user.info?handles=${encodeURIComponent(username)}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) {
      return { ok: false, status: 'error', username, message: `Codeforces returned HTTP ${res.status}.` };
    }
    const json = await res.json();
    if (json.status !== 'OK' || !Array.isArray(json.result) || json.result.length === 0) {
      return { ok: false, status: 'not_found', username, message: `Codeforces user "${username}" not found.` };
    }
    const info = json.result[0];
    return {
      ok: true,
      status: 'synced',
      username,
      stats: {
        username: info.handle || username,
        rating: info.rating || 0,
        maxRating: info.maxRating || 0,
        rank: info.rank || 'unrated',
        status: 'synced',
        fetchedAt: new Date().toISOString()
      }
    };
  } catch (err) {
    return {
      ok: false,
      status: 'network_error',
      username,
      message: err.message || 'Unable to reach Codeforces API.'
    };
  }
}

async function parseResumeAndAnalyze(buffer, originalName = 'resume.pdf') {
  let rawText = '';
  const lowerName = originalName.toLowerCase();

  if (lowerName.endsWith('.pdf')) {
    try {
      const parsed = await pdfParse(buffer);
      rawText = parsed.text || '';
    } catch {
      rawText = buffer.toString('utf8');
    }
  } else {
    rawText = buffer.toString('utf8');
  }

  // Strip control chars and normalize whitespace
  const text = rawText.replace(/\u0000/g, ' ').replace(/\s+/g, ' ').trim();
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const lower = text.toLowerCase();
  const wordCount = text ? text.split(/\s+/).length : 0;

  // Detect LinkedIn PDF Export ("Save to PDF" feature on LinkedIn)
  const isLinkedInPdf =
    lower.includes('linkedin.com/in/') &&
    (lower.includes('top skills') || lower.includes('summary') || lower.includes('page 1 of'));

  // Extract links
  const githubMatch = text.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i);
  const linkedinMatch = text.match(/https?:\/\/(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9_.-]+/i);
  const leetcodeMatch = text.match(/https?:\/\/(?:www\.)?leetcode\.com\/(?:u\/)?[A-Za-z0-9_.-]+/i);
  const emailMatch = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  const phoneMatch = text.match(/(?:\+91[\s-]?)?[6-9]\d{9}/);

  // Extract technical skills
  const extractedSkills = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
    return regex.test(text);
  });

  // Extract education hints
  const extractedEducation = [];
  const collegeLine = lines.find((l) =>
    /(institute|university|college|iit|nit|iiit|bits|rgipt|b\.tech|b\.e\.|bachelor|m\.tech|master)/i.test(l)
  );
  if (collegeLine) {
    const yearMatch = text.match(/\b(202[0-9])\b/);
    extractedEducation.push({
      degree: /(m\.tech|master)/i.test(collegeLine) ? 'M.Tech / Masters' : 'B.Tech / B.E.',
      institution: collegeLine.slice(0, 100),
      passingYear: yearMatch ? yearMatch[1] : '2027',
      score: 'Verified via PDF'
    });
  }

  // Deterministic ATS Scoring across 5 real dimensions
  let score = 0;
  const strengths = [];
  const weaknesses = [];

  // 1. Contact & Proof-of-Work Links (20 pts)
  let contactPts = 0;
  if (emailMatch) contactPts += 6;
  if (phoneMatch) contactPts += 4;
  if (githubMatch) contactPts += 5;
  if (linkedinMatch) contactPts += 5;
  score += contactPts;
  if (contactPts >= 14) {
    strengths.push('Contact details and proof-of-work URLs (GitHub / LinkedIn) are clearly parsable.');
  } else {
    weaknesses.push('Missing clear email, phone, or clickable GitHub/LinkedIn profile links.');
  }

  // 2. Section Completeness (25 pts)
  const hasEdu = /(education|university|college|b\.tech|bachelor|cgpa|gpa)/i.test(lower);
  const hasExp = /(experience|internship|intern|employment|work history)/i.test(lower);
  const hasProjects = /(projects|built|developed|repository)/i.test(lower);
  const hasSkills = /(skills|technologies|tech stack|languages|frameworks)/i.test(lower);
  const sectionCount = [hasEdu, hasExp, hasProjects, hasSkills].filter(Boolean).length;
  score += Math.round((sectionCount / 4) * 25);
  if (sectionCount >= 3) {
    strengths.push(`Well-structured sections detected (${[hasEdu && 'Education', hasExp && 'Experience', hasProjects && 'Projects', hasSkills && 'Skills'].filter(Boolean).join(', ')}).`);
  } else {
    weaknesses.push('Include dedicated headings for Education, Experience, Projects, and Technical Skills.');
  }

  // 3. Action Verbs & Quantified Metrics (25 pts)
  const actionVerbs = ['built', 'engineered', 'designed', 'optimized', 'reduced', 'improved', 'implemented', 'deployed', 'scaled', 'developed', 'architected', 'automated'];
  const verbHits = actionVerbs.filter((v) => lower.includes(v)).length;
  const metricMatches = text.match(/\b\d+(?:\.\d+)?%|\b\d+x\b|\b\d+\+\s*(?:users|requests|ms|repos|problems)/gi) || [];
  const impactPts = Math.min(15, verbHits * 3) + Math.min(10, metricMatches.length * 4);
  score += impactPts;
  if (verbHits >= 3 && metricMatches.length >= 1) {
    strengths.push(`Strong engineering action verbs (${verbHits} found) backed by quantifiable metrics.`);
  } else if (verbHits >= 2) {
    strengths.push(`Uses engineering action verbs (${verbHits} detected).`);
    weaknesses.push('Add measurable impact numbers (e.g., "reduced latency by 35%", "served 1,000+ users").');
  } else {
    weaknesses.push('Use stronger action verbs (Built, Optimized, Scaled) and quantify your impact with metrics.');
  }

  // 4. Technical Skill Density (20 pts)
  const skillPts = Math.min(20, extractedSkills.length * 3);
  score += skillPts;
  if (extractedSkills.length >= 5) {
    strengths.push(`Identified ${extractedSkills.length} in-demand technical keywords (${extractedSkills.slice(0, 6).join(', ')}).`);
  } else {
    weaknesses.push('Too few recognizable technical keywords extracted; explicitly list languages, frameworks, and databases.');
  }

  // 5. Readability & Length (10 pts)
  if (wordCount >= 180 && wordCount <= 900) {
    score += 10;
    strengths.push(`Clean ATS-friendly document length (${wordCount} words parsed).`);
  } else if (wordCount > 60) {
    score += 6;
    if (wordCount > 900) weaknesses.push(`Resume is slightly verbose (${wordCount} words); aim for 350–700 concise words.`);
    else weaknesses.push(`Document text appears sparse (${wordCount} words); avoid image-only PDFs so ATS parsers can read your content.`);
  } else {
    score += 2;
    weaknesses.push('Very little selectable text detected — ensure your PDF is not a scanned image.');
  }

  const finalScore = Math.max(20, Math.min(98, score));

  return {
    atsScore: finalScore,
    isLinkedInPdf,
    wordCount,
    strengths: strengths.slice(0, 4),
    weaknesses: weaknesses.slice(0, 4),
    extractedSkills,
    extractedLinks: {
      github: githubMatch ? githubMatch[0] : '',
      linkedin: linkedinMatch ? linkedinMatch[0] : '',
      leetcode: leetcodeMatch ? leetcodeMatch[0] : ''
    },
    extractedEmail: emailMatch ? emailMatch[0] : '',
    extractedPhone: phoneMatch ? phoneMatch[0] : '',
    extractedEducation,
    rawSnippet: text.slice(0, 400)
  };
}

module.exports = {
  extractHandle,
  syncGitHubProfile,
  syncLeetCodeProfile,
  syncCodeforcesProfile,
  parseResumeAndAnalyze
};
