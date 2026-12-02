const crypto = require('crypto');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

const seedUsers = [
  {
    id: 'u1',
    name: 'Aarsh Patel',
    username: 'aarshpatel',
    email: '23ec3001@rgipt.ac.in',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=aarsh',
    role: 'student',
    title: 'Verified Student',
    isVerified: true,
    verificationToken: 'placify-verify-aarsh01',
    location: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    college: 'RGIPT, Rae Bareli',
    graduationYear: '2027',
    gender: 'Male',
    dob: '17th April 2004',
    phone: '9555059976',
    openToWork: true,
    autoApplyEnabled: true,
    preferredRoles: ['Full-Stack Engineer', 'Backend Engineer', 'AI / ML Engineer'],
    preferredLocations: ['Bengaluru', 'Pune', 'Remote'],
    expectedPackage: '24 - 36 LPA',
    links: {
      github: 'https://github.com/Aarshpatel12',
      linkedin: 'https://linkedin.com/in/aarshpatel',
      leetcode: 'https://leetcode.com/u/aarshpatel',
      codeforces: ''
    },
    verifiedAccounts: {
      github: { verified: true, username: 'Aarshpatel12', method: 'oauth', lastSyncedAt: '2026-12-01T10:00:00.000Z' },
      leetcode: { verified: true, username: 'aarshpatel', method: 'bio_token', lastSyncedAt: '2026-12-01T10:00:00.000Z' },
      codeforces: { verified: false, username: '', method: '', lastSyncedAt: '' },
      linkedin: { verified: true, method: 'pdf_import', lastSyncedAt: '2026-12-01T10:00:00.000Z' }
    },
    externalStats: {
      github: {
        username: 'Aarshpatel12',
        publicRepos: 22,
        followers: 18,
        totalStars: 24,
        topLanguages: ['TypeScript', 'Python', 'JavaScript', 'C++'],
        topRepositories: [
          { name: 'Placify', stars: 12, language: 'TypeScript', url: 'https://github.com/Aarshpatel12/Placify', description: 'Verified developer ranking & hiring ecosystem' },
          { name: 'career-ops', stars: 8, language: 'TypeScript', url: 'https://github.com/Aarshpatel12/career-ops', description: 'AI job search & evaluation pipeline' }
        ],
        status: 'seeded',
        fetchedAt: '2026-12-01T10:00:00.000Z'
      },
      leetcode: {
        username: 'aarshpatel',
        totalSolved: 315,
        easySolved: 120,
        mediumSolved: 155,
        hardSolved: 40,
        ranking: 82410,
        contestRating: 1720,
        status: 'seeded',
        fetchedAt: '2026-12-01T10:00:00.000Z'
      },
      codeforces: { username: '', rating: 0, maxRating: 0, rank: '', status: '', fetchedAt: '' },
      linkedin: { headline: 'B.Tech @ RGIPT | Full-Stack & AI Engineer', importedFromPdf: true, fetchedAt: '2026-12-01T10:00:00.000Z' }
    },
    githubStreak: 24,
    roadmapProgress: 75,
    unlockedBadges: [
      { id: 'b1', title: 'React Master', icon: 'Zap', color: 'text-neon-cyan' },
      { id: 'b2', title: 'First Blood', icon: 'Shield', color: 'text-neon-purple' },
      { id: 'b3', title: 'Night Owl', icon: 'Star', color: 'text-neon-cyan' }
    ],
    education: [
      { degree: 'B.Tech / B.E.', institution: 'Rajiv Gandhi Institute of Petroleum Technology (RGIPT), Rae Bareli', passingYear: '2027', score: 'Pursuing' },
      { degree: 'Class XII', institution: 'CBSE, English', passingYear: '2022', score: '86%' }
    ],
    keySkills: ['TypeScript', 'React', 'Node.js', 'Python', 'Machine Learning', 'MongoDB', 'System Design'],
    languages: ['English', 'Hindi'],
    experiences: [
      { title: 'Software Engineering Intern', company: 'Visiarise', duration: "Jan'25 to Apr'25", type: 'Internship' },
      { title: 'Pragati - Social Impact Platform', company: 'Personal Project', duration: "Aug'24 to Dec'24", type: 'Project' }
    ],
    competitiveExams: [{ examName: 'JEE Mains', scoreOrRank: '50000 Rank' }],
    resumeUrl: 'Aarsh_3_8.pdf',
    resumeData: {
      atsScore: 86,
      strengths: ['Quantifiable project outcomes', 'Clear engineering stack keywords'],
      weaknesses: ['Include more production scalability metrics'],
      extractedSkills: ['TypeScript', 'React', 'Node.js', 'Python', 'MongoDB'],
      analyzedAt: '2026-12-01T10:00:00.000Z'
    },
    placify250Progress: { solvedIds: [1, 2, 3, 4, 5, 6, 7, 8], starredIds: [1, 4], streak: 5, lastSolvedDate: '2026-12-01' },
    defeatedBossIds: ['boss-redis']
  },
  {
    id: 'u_ind_2',
    name: 'Ananya Iyer',
    username: 'ananya_codes',
    email: 'ananya@iitb.ac.in',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ananya',
    role: 'student',
    title: 'Backend Architect',
    isVerified: true,
    verificationToken: 'placify-verify-ananya02',
    location: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    college: 'IIT Bombay',
    graduationYear: '2026',
    openToWork: true,
    autoApplyEnabled: true,
    preferredRoles: ['Backend Engineer', 'Distributed Systems'],
    preferredLocations: ['Bengaluru', 'Mumbai', 'Hyderabad'],
    links: {
      github: 'https://github.com/ananya-iyer',
      linkedin: 'https://linkedin.com/in/ananya-iyer',
      leetcode: 'https://leetcode.com/u/ananya_iyer',
      codeforces: 'https://codeforces.com/profile/ananya_cf'
    },
    verifiedAccounts: {
      github: { verified: true, username: 'ananya-iyer', method: 'bio_token', lastSyncedAt: '2026-12-01T09:00:00.000Z' },
      leetcode: { verified: true, username: 'ananya_iyer', method: 'bio_token', lastSyncedAt: '2026-12-01T09:00:00.000Z' },
      codeforces: { verified: true, username: 'ananya_cf', method: 'api', lastSyncedAt: '2026-12-01T09:00:00.000Z' },
      linkedin: { verified: true, method: 'pdf_import', lastSyncedAt: '2026-12-01T09:00:00.000Z' }
    },
    externalStats: {
      github: {
        username: 'ananya-iyer',
        publicRepos: 28,
        followers: 42,
        totalStars: 38,
        topLanguages: ['Go', 'Python', 'Docker', 'PostgreSQL'],
        topRepositories: [
          { name: 'raft-kv-store', stars: 26, language: 'Go', url: '', description: 'Consensus-backed distributed key-value store' },
          { name: 'fast-gateway', stars: 12, language: 'Go', url: '', description: 'Zero-allocation rate limiter & proxy' }
        ],
        status: 'seeded',
        fetchedAt: '2026-12-01T09:00:00.000Z'
      },
      leetcode: {
        username: 'ananya_iyer',
        totalSolved: 410,
        easySolved: 130,
        mediumSolved: 210,
        hardSolved: 70,
        ranking: 32100,
        contestRating: 1945,
        status: 'seeded',
        fetchedAt: '2026-12-01T09:00:00.000Z'
      },
      codeforces: { username: 'ananya_cf', rating: 1740, maxRating: 1790, rank: 'expert', status: 'seeded', fetchedAt: '2026-12-01T09:00:00.000Z' },
      linkedin: { headline: 'CS Senior @ IIT Bombay | Ex-Razorpay Intern', importedFromPdf: true, fetchedAt: '2026-12-01T09:00:00.000Z' }
    },
    githubStreak: 41,
    roadmapProgress: 90,
    unlockedBadges: [{ id: 'b4', title: 'Cache Master', icon: 'Database', color: 'text-neon-cyan' }],
    education: [{ degree: 'B.Tech CSE', institution: 'IIT Bombay', passingYear: '2026', score: '9.1 CGPA' }],
    keySkills: ['Go', 'Redis', 'PostgreSQL', 'Microservices', 'Docker', 'Kubernetes', 'Python'],
    experiences: [{ title: 'Backend Intern', company: 'Razorpay', duration: 'May–Jul 2025', type: 'Internship' }],
    resumeUrl: 'Ananya_IITB_Resume.pdf',
    resumeData: { atsScore: 91, strengths: ['Distributed systems internships', 'Strong metrics'], weaknesses: [], extractedSkills: ['Go', 'Redis', 'Kubernetes'], analyzedAt: '2026-12-01T09:00:00.000Z' },
    placify250Progress: { solvedIds: [1, 2, 3, 4, 5, 6], starredIds: [2], streak: 7, lastSolvedDate: '2026-12-01' },
    defeatedBossIds: ['boss-redis']
  },
  {
    id: 'u_ind_3',
    name: 'Rohan Kulkarni',
    username: 'rohan_ml',
    email: 'rohan@iiit.ac.in',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rohan',
    role: 'student',
    title: 'AI Systems Builder',
    isVerified: true,
    verificationToken: 'placify-verify-rohan03',
    location: 'Hyderabad',
    state: 'Telangana',
    country: 'India',
    college: 'IIIT Hyderabad',
    graduationYear: '2026',
    openToWork: true,
    autoApplyEnabled: true,
    preferredRoles: ['AI / ML Engineer', 'Data Scientist'],
    preferredLocations: ['Hyderabad', 'Bengaluru', 'Remote'],
    links: {
      github: 'https://github.com/rohan-kulkarni',
      linkedin: 'https://linkedin.com/in/rohan-kulkarni',
      leetcode: 'https://leetcode.com/u/rohan_ml'
    },
    verifiedAccounts: {
      github: { verified: true, username: 'rohan-kulkarni', method: 'bio_token', lastSyncedAt: '2026-12-01T08:00:00.000Z' },
      leetcode: { verified: true, username: 'rohan_ml', method: 'bio_token', lastSyncedAt: '2026-12-01T08:00:00.000Z' },
      linkedin: { verified: true, method: 'pdf_import', lastSyncedAt: '2026-12-01T08:00:00.000Z' }
    },
    externalStats: {
      github: {
        username: 'rohan-kulkarni',
        publicRepos: 19,
        followers: 31,
        totalStars: 29,
        topLanguages: ['Python', 'PyTorch', 'FastAPI', 'TypeScript'],
        topRepositories: [
          { name: 'indic-rag-eval', stars: 21, language: 'Python', url: '', description: 'Evaluation suite for Indic LLM RAG pipelines' }
        ],
        status: 'seeded',
        fetchedAt: '2026-12-01T08:00:00.000Z'
      },
      leetcode: {
        username: 'rohan_ml',
        totalSolved: 280,
        easySolved: 100,
        mediumSolved: 140,
        hardSolved: 40,
        ranking: 95000,
        contestRating: 1680,
        status: 'seeded',
        fetchedAt: '2026-12-01T08:00:00.000Z'
      },
      linkedin: { headline: 'ML Researcher @ IIIT-H | NLP & RAG Systems', importedFromPdf: true, fetchedAt: '2026-12-01T08:00:00.000Z' }
    },
    githubStreak: 19,
    roadmapProgress: 70,
    unlockedBadges: [{ id: 'b5', title: 'NLP Pioneer', icon: 'Cpu', color: 'text-neon-purple' }],
    education: [{ degree: 'B.Tech + MS by Research', institution: 'IIIT Hyderabad', passingYear: '2026', score: '8.8 CGPA' }],
    keySkills: ['Python', 'PyTorch', 'NLP', 'Machine Learning', 'FastAPI', 'Data Science', 'Algorithms'],
    experiences: [{ title: 'AI Engineering Intern', company: 'Sarvam AI', duration: 'May–Aug 2025', type: 'Internship' }],
    resumeUrl: 'Rohan_IIITH_CV.pdf',
    resumeData: { atsScore: 88, strengths: ['Strong ML research stack'], weaknesses: [], extractedSkills: ['Python', 'PyTorch', 'NLP', 'FastAPI'], analyzedAt: '2026-12-01T08:00:00.000Z' },
    placify250Progress: { solvedIds: [1, 2, 3, 4], starredIds: [1], streak: 3, lastSolvedDate: '2026-12-01' },
    defeatedBossIds: []
  },
  {
    id: 'u_ind_4',
    name: 'Vikramaditya Nair',
    username: 'vikram_fe',
    email: 'vikram@nitk.edu.in',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vikram',
    role: 'student',
    title: 'Frontend Craftsman',
    isVerified: true,
    verificationToken: 'placify-verify-vikram04',
    location: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    college: 'NIT Surathkal',
    graduationYear: '2027',
    openToWork: true,
    autoApplyEnabled: true,
    preferredRoles: ['Frontend Engineer', 'UI Engineer'],
    preferredLocations: ['Bengaluru', 'Remote'],
    links: {
      github: 'https://github.com/vikram-nair',
      linkedin: 'https://linkedin.com/in/vikram-nair',
      leetcode: 'https://leetcode.com/u/vikram_nair'
    },
    verifiedAccounts: {
      github: { verified: true, username: 'vikram-nair', method: 'bio_token', lastSyncedAt: '2026-12-01T07:00:00.000Z' },
      leetcode: { verified: false, username: 'vikram_nair', method: '', lastSyncedAt: '2026-12-01T07:00:00.000Z' },
      linkedin: { verified: true, method: 'oauth', lastSyncedAt: '2026-12-01T07:00:00.000Z' }
    },
    externalStats: {
      github: {
        username: 'vikram-nair',
        publicRepos: 24,
        followers: 22,
        totalStars: 18,
        topLanguages: ['TypeScript', 'React', 'Next.js', 'Tailwind'],
        topRepositories: [
          { name: 'motion-grid-ui', stars: 14, language: 'TypeScript', url: '', description: 'Accessible React data grid with animations' }
        ],
        status: 'seeded',
        fetchedAt: '2026-12-01T07:00:00.000Z'
      },
      leetcode: {
        username: 'vikram_nair',
        totalSolved: 190,
        easySolved: 85,
        mediumSolved: 90,
        hardSolved: 15,
        ranking: 145000,
        contestRating: 1560,
        status: 'seeded',
        fetchedAt: '2026-12-01T07:00:00.000Z'
      },
      linkedin: { headline: 'Frontend Engineer | React, Next.js, Design Systems', importedFromPdf: false, fetchedAt: '2026-12-01T07:00:00.000Z' }
    },
    githubStreak: 16,
    roadmapProgress: 60,
    unlockedBadges: [{ id: 'b6', title: 'Pixel Wizard', icon: 'Zap', color: 'text-neon-cyan' }],
    education: [{ degree: 'B.Tech IT', institution: 'NIT Surathkal', passingYear: '2027', score: '8.5 CGPA' }],
    keySkills: ['React', 'Next.js', 'TypeScript', 'Tailwind', 'JavaScript', 'UI/UX', 'CSS'],
    experiences: [{ title: 'Frontend Intern', company: 'CRED', duration: 'Dec 2025 - Feb 2026', type: 'Internship' }],
    resumeUrl: 'Vikram_NITK.pdf',
    resumeData: { atsScore: 81, strengths: ['Modern React portfolio'], weaknesses: [], extractedSkills: ['React', 'TypeScript', 'Tailwind'], analyzedAt: '2026-12-01T07:00:00.000Z' },
    placify250Progress: { solvedIds: [1, 2], starredIds: [], streak: 2, lastSolvedDate: '2026-11-30' },
    defeatedBossIds: []
  },
  {
    id: 'u_ind_5',
    name: 'Sneha Deshmukh',
    username: 'sneha_dev',
    email: 'sneha@coep.ac.in',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sneha',
    role: 'student',
    title: 'Full-Stack Developer',
    isVerified: false,
    verificationToken: 'placify-verify-sneha05',
    location: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    college: 'COEP Technological University, Pune',
    graduationYear: '2026',
    openToWork: true,
    autoApplyEnabled: false,
    preferredRoles: ['Software Developer', 'Backend Engineer'],
    preferredLocations: ['Pune', 'Mumbai', 'Bengaluru'],
    links: {
      github: 'https://github.com/sneha-deshmukh',
      linkedin: 'https://linkedin.com/in/sneha-deshmukh',
      leetcode: 'https://leetcode.com/u/sneha_dev'
    },
    verifiedAccounts: {
      github: { verified: false, username: 'sneha-deshmukh', method: '', lastSyncedAt: '2026-12-01T06:00:00.000Z' },
      leetcode: { verified: false, username: 'sneha_dev', method: '', lastSyncedAt: '2026-12-01T06:00:00.000Z' },
      linkedin: { verified: false, method: '', lastSyncedAt: '' }
    },
    externalStats: {
      github: {
        username: 'sneha-deshmukh',
        publicRepos: 14,
        followers: 9,
        totalStars: 7,
        topLanguages: ['Java', 'Spring Boot', 'React', 'SQL'],
        topRepositories: [{ name: 'campus-erp', stars: 5, language: 'Java', url: '', description: 'Role-based placement tracker' }],
        status: 'seeded',
        fetchedAt: '2026-12-01T06:00:00.000Z'
      },
      leetcode: {
        username: 'sneha_dev',
        totalSolved: 155,
        easySolved: 70,
        mediumSolved: 70,
        hardSolved: 15,
        ranking: 210000,
        contestRating: 1490,
        status: 'seeded',
        fetchedAt: '2026-12-01T06:00:00.000Z'
      }
    },
    githubStreak: 9,
    roadmapProgress: 45,
    unlockedBadges: [],
    education: [{ degree: 'B.Tech CSE', institution: 'COEP Pune', passingYear: '2026', score: '8.3 CGPA' }],
    keySkills: ['Java', 'Spring Boot', 'React.js', 'MySQL', 'JavaScript', 'Microservices'],
    experiences: [{ title: 'Project Lead', company: 'Smart India Hackathon', duration: '2025', type: 'Project' }],
    resumeUrl: 'Sneha_COEP_Resume.pdf',
    placify250Progress: { solvedIds: [1], starredIds: [], streak: 1, lastSolvedDate: '2026-11-29' },
    defeatedBossIds: []
  },
  {
    id: 'u_glb_1',
    name: 'Elena Vance',
    username: '0xDeveloper',
    email: 'elena@stanford.edu',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=elena',
    role: 'student',
    title: 'Systems Engineer',
    isVerified: true,
    verificationToken: 'placify-verify-elena06',
    location: 'San Francisco',
    state: 'CA',
    country: 'USA',
    college: 'Stanford University',
    graduationYear: '2026',
    openToWork: true,
    links: {
      github: 'https://github.com/0xDeveloper',
      linkedin: 'https://linkedin.com/in/elena-vance',
      leetcode: 'https://leetcode.com/u/0xDeveloper'
    },
    verifiedAccounts: {
      github: { verified: true, username: '0xDeveloper', method: 'oauth', lastSyncedAt: '2026-12-01T05:00:00.000Z' },
      leetcode: { verified: true, username: '0xDeveloper', method: 'bio_token', lastSyncedAt: '2026-12-01T05:00:00.000Z' }
    },
    externalStats: {
      github: {
        username: '0xDeveloper',
        publicRepos: 36,
        followers: 88,
        totalStars: 75,
        topLanguages: ['Rust', 'C++', 'TypeScript'],
        topRepositories: [{ name: 'zero-copy-rpc', stars: 44, language: 'Rust', url: '', description: 'Ultra-low latency RPC' }],
        status: 'seeded',
        fetchedAt: '2026-12-01T05:00:00.000Z'
      },
      leetcode: {
        username: '0xDeveloper',
        totalSolved: 520,
        easySolved: 150,
        mediumSolved: 260,
        hardSolved: 110,
        ranking: 9400,
        contestRating: 2120,
        status: 'seeded',
        fetchedAt: '2026-12-01T05:00:00.000Z'
      }
    },
    education: [{ degree: 'MS Computer Science', institution: 'Stanford University', passingYear: '2026', score: '3.9 GPA' }],
    keySkills: ['Rust', 'C++', 'Distributed Systems', 'Kubernetes', 'TypeScript'],
    experiences: [{ title: 'Systems Intern', company: 'Cloudflare', duration: 'Summer 2025', type: 'Internship' }],
    placify250Progress: { solvedIds: [1, 2, 3, 4, 5], starredIds: [], streak: 4, lastSolvedDate: '2026-12-01' },
    defeatedBossIds: ['boss-redis']
  },
  {
    id: 'hr_1',
    name: 'Priya Sharma',
    username: 'priya_hr_razorpay',
    email: 'priya.sharma@razorpay.example.com',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya_hr',
    role: 'recruiter',
    title: 'Lead Technical Recruiter',
    isVerified: true,
    location: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    companyName: 'Razorpay',
    companyRole: 'Lead Technical Recruiter',
    companyWebsite: 'https://razorpay.com',
    publicSkillScore: 0,
    keySkills: ['Campus Hiring', 'Backend Engineering', 'Frontend Engineering', 'AI / ML'],
    unlockedBadges: []
  }
];

const seedJobs = [
  {
    id: 'j1',
    recruiterId: 'hr_1',
    title: 'Software Development Engineer I - Backend',
    company: 'Razorpay',
    experience: '0-2 Yrs',
    salary: '18 - 26 LPA',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    department: 'Engineering',
    description: 'Build high-throughput payment orchestration and distributed settlement services in Go, Node.js, and Redis.',
    postedAt: '2 days ago',
    tags: ['Go', 'Node.js', 'Redis', 'Microservices', 'PostgreSQL', 'System Design'],
    reviews: 340,
    rating: 4.5,
    requiredXP: 6000,
    minSolvedLeetcode: 150,
    preferredGraduationYears: ['2026', '2027'],
    isAutoMatchEnabled: true,
    status: 'open'
  },
  {
    id: 'j2',
    recruiterId: 'hr_1',
    title: 'Full-Stack Product Engineer (React + TypeScript)',
    company: 'CRED',
    experience: '0-2 Yrs',
    salary: '16 - 24 LPA',
    location: 'Bengaluru',
    workMode: 'Office',
    department: 'Engineering',
    description: 'Craft ultra-responsive web experiences and scalable Node.js APIs for millions of Indian users.',
    postedAt: '1 day ago',
    tags: ['React', 'TypeScript', 'Node.js', 'Tailwind', 'MongoDB'],
    reviews: 215,
    rating: 4.4,
    requiredXP: 5000,
    minSolvedLeetcode: 100,
    preferredGraduationYears: ['2026', '2027'],
    isAutoMatchEnabled: true,
    status: 'open'
  },
  {
    id: 'j3',
    recruiterId: 'hr_1',
    title: 'Applied AI / NLP Engineer',
    company: 'Sarvam AI',
    experience: '0-3 Yrs',
    salary: '15 - 25 LPA',
    location: 'Bengaluru, Hyderabad',
    workMode: 'Hybrid',
    department: 'Data Science',
    description: 'Train, evaluate, and serve low-latency Indic LLM and RAG systems using Python, PyTorch, and FastAPI.',
    postedAt: '4 days ago',
    tags: ['Python', 'PyTorch', 'NLP', 'Machine Learning', 'FastAPI', 'Data Science'],
    reviews: 62,
    rating: 4.6,
    requiredXP: 5500,
    minSolvedLeetcode: 100,
    preferredGraduationYears: ['2026', '2027'],
    isAutoMatchEnabled: true,
    status: 'open'
  },
  {
    id: 'j4',
    recruiterId: 'hr_1',
    title: 'Java & Spring Boot Backend Intern / FTE',
    company: 'PhonePe',
    experience: '0-1 Yrs',
    salary: '12 - 18 LPA',
    location: 'Pune, Bengaluru',
    workMode: 'Hybrid',
    department: 'Engineering',
    description: 'Develop resilient APIs and database pipelines powering UPI scale transactions.',
    postedAt: '5 days ago',
    tags: ['Java', 'Spring Boot', 'MySQL', 'Microservices', 'Algorithms'],
    reviews: 410,
    rating: 4.3,
    requiredXP: 2500,
    minSolvedLeetcode: 80,
    preferredGraduationYears: ['2026', '2027', '2028'],
    isAutoMatchEnabled: true,
    status: 'open'
  },
  {
    id: 'j5',
    recruiterId: 'hr_1',
    title: 'Frontend Developer (Remote)',
    company: 'Postman',
    experience: '0-2 Yrs',
    salary: '14 - 20 LPA',
    location: 'Remote (India)',
    workMode: 'Remote',
    department: 'Engineering',
    description: 'Build collaborative developer tooling in React, TypeScript, and modern browser APIs.',
    postedAt: '3 days ago',
    tags: ['React', 'TypeScript', 'JavaScript', 'CSS', 'UI/UX'],
    reviews: 280,
    rating: 4.7,
    requiredXP: 4000,
    minSolvedLeetcode: 80,
    preferredGraduationYears: ['2026', '2027'],
    isAutoMatchEnabled: true,
    status: 'open'
  },
  {
    id: 'j6',
    recruiterId: 'hr_1',
    title: 'Graduate Engineering Trainee - Cloud & DevOps',
    company: 'Zoho',
    experience: '0-1 Yrs',
    salary: '6 - 10 LPA',
    location: 'Chennai, Coimbatore',
    workMode: 'Office',
    department: 'Engineering',
    description: 'Automate CI/CD, Linux container orchestration, and observability for enterprise SaaS workloads.',
    postedAt: '1 week ago',
    tags: ['Docker', 'Linux', 'Python', 'SQL', 'Git'],
    reviews: 520,
    rating: 4.1,
    requiredXP: 1500,
    minSolvedLeetcode: 40,
    preferredGraduationYears: ['2026', '2027'],
    isAutoMatchEnabled: true,
    status: 'open'
  }
];

const seedApplications = [
  {
    id: 'app_seed_1',
    jobId: 'j1',
    jobTitle: 'Software Development Engineer I - Backend',
    company: 'Razorpay',
    studentId: 'u1',
    recruiterId: 'hr_1',
    type: 'hr_invite',
    status: 'interview_invited',
    matchScore: 91,
    note: 'Hi Aarsh, your India Rank & verified GitHub projects stood out for our Bengaluru Backend SDE-1 team. Would love to schedule a technical round!',
    createdAt: '2026-12-01T09:30:00.000Z',
    updatedAt: '2026-12-01T09:30:00.000Z'
  },
  {
    id: 'app_seed_2',
    jobId: 'j2',
    jobTitle: 'Full-Stack Product Engineer (React + TypeScript)',
    company: 'CRED',
    studentId: 'u_ind_2',
    recruiterId: 'hr_1',
    type: 'hr_invite',
    status: 'shortlisted',
    matchScore: 95,
    note: 'Shortlisted from All-India Rank #1 pool.',
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z'
  }
];

const seedForumPosts = [
  {
    id: 'p1',
    authorId: 'u_ind_2',
    authorName: 'Ananya Iyer',
    authorTitle: 'IIT Bombay • All-India Top 3',
    title: 'How verifying my GitHub & LeetCode on Placify got me 3 direct HR invites',
    content: 'Instead of filling 50 workday forms, I connected my GitHub + LeetCode bio verification token and uploaded my LinkedIn PDF. Two Bengaluru startups reached out directly from the India Ranklist.',
    tags: ['Interview Experience', 'India Ranklist'],
    upvotes: 245,
    upvotedBy: [],
    replies: 2,
    repliesList: [
      {
        id: 'r1',
        authorId: 'u1',
        authorName: 'Aarsh Patel',
        authorTitle: 'Verified Student',
        content: 'Same experience! Auto-matching saved me hours every evening during placements.',
        timestamp: '1 hour ago'
      },
      {
        id: 'r2',
        authorId: 'u_ind_3',
        authorName: 'Rohan Kulkarni',
        authorTitle: 'AI Systems Builder',
        content: 'Make sure to also put your Placify bio token in LeetCode About Me for the extra verified badge.',
        timestamp: '35 mins ago'
      }
    ],
    timestamp: '2 hours ago'
  },
  {
    id: 'p2',
    authorId: 'hr_1',
    authorName: 'Priya Sharma',
    authorTitle: 'Lead Technical Recruiter @ Razorpay',
    title: 'Hiring 2026/2027 Batch Backend & Full-Stack Engineers directly from India Ranklist',
    content: 'We are actively filtering the India Ranklist for candidates with strong DSA + real GitHub repositories. Enable Open-to-Work on your profile to appear in our shortlist!',
    tags: ['Hiring', 'Razorpay', 'Bengaluru'],
    upvotes: 184,
    upvotedBy: [],
    replies: 1,
    repliesList: [
      {
        id: 'r3',
        authorId: 'u_ind_4',
        authorName: 'Vikramaditya Nair',
        authorTitle: 'Frontend Craftsman',
        content: 'Enabled Open-to-Work and synced my GitHub repos — thanks for sharing!',
        timestamp: '2 hours ago'
      }
    ],
    timestamp: '5 hours ago'
  }
];

const seedContest = {
  id: 'c1',
  title: 'Max Subarray Sum',
  description:
    'Given an integer array `nums`, find the subarray with the largest sum, and return its sum.\n\nExample 1:\nInput: nums = [-2,1,-3,4,-1,2,1,-5,4]\nOutput: 6\nExplanation: The subarray [4,-1,2,1] has the largest sum 6.',
  difficulty: 'Medium',
  timeLimit: 45
};

module.exports = {
  hashPassword,
  verifyPassword,
  seedUsers,
  seedJobs,
  seedApplications,
  seedForumPosts,
  seedContest
};
