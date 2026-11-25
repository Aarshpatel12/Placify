import type { User, Contest, ForumPost, LeaderboardEntry, SkillNode, ArenaBossFight, ArenaProblem, JobPosting } from '../types';

const API_BASE = 'http://localhost:5000/api';

export const fetchUser = async (): Promise<User> => {
  return {
    id: "u123",
    name: "Aarsh Patel",
    username: "aarshpatel",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=aarsh",
    title: "Verified Student",
    isVerified: true,
    publicSkillScore: 13500,
    globalRank: 42,
    githubStreak: 15,
    topRepositories: ["career-rpg", "ai-roadmap", "placify-frontend"],
    roadmapProgress: 75,
    unlockedBadges: [
      { id: "b1", title: "React Master", icon: "⚛️", color: "text-blue-400" },
      { id: "b2", title: "First Blood", icon: "⚔️", color: "text-red-400" },
      { id: "b3", title: "Night Owl", icon: "🦉", color: "text-purple-400" }
    ],
    location: "Bengaluru",
    gender: "Male",
    dob: "17th April 2004",
    phone: "9555059976",
    email: "23ec3001@rgipt.ac.in",
    links: {
      github: "https://github.com/aarshpatel",
      linkedin: "https://linkedin.com/in/aarshpatel",
      leetcode: "https://leetcode.com/aarshpatel"
    },
    education: [
      {
        degree: "B.Tech / B.E.",
        institution: "Rajiv Gandhi Institute of Petroleum Technology (RGIPT), Rae Bareli",
        passingYear: "2027",
        score: "Pursuing"
      },
      {
        degree: "Class XII",
        institution: "CBSE, English",
        passingYear: "2022",
        score: "86%"
      },
      {
        degree: "Class X",
        institution: "CBSE, English",
        passingYear: "2020",
        score: "88%"
      }
    ],
    keySkills: ["Web Development", "ML", "Artificial Intelligence", "Ui/Ux", "Machine Learning"],
    languages: ["English"],
    experiences: [
      {
        title: "Visiarise Intern",
        company: "Visiarise",
        duration: "Jan'25 to Apr'25",
        type: "Internship"
      },
      {
        title: "Pragati - Social Impact Platform",
        company: "Personal Project",
        duration: "Aug'24 to Dec'24",
        type: "Project"
      }
    ],
    competitiveExams: [
      {
        examName: "JEE Mains",
        scoreOrRank: "50000 Rank"
      }
    ],
    resumeUrl: "Aarsh_3_8.pdf"
  };
};

export const fetchContest = async (): Promise<Contest> => {
  const res = await fetch(`${API_BASE}/contest`);
  if (!res.ok) throw new Error("Failed to fetch contest");
  return res.json();
};

export const fetchForumPosts = async (): Promise<ForumPost[]> => {
  const res = await fetch(`${API_BASE}/forum`);
  if (!res.ok) throw new Error("Failed to fetch forum posts");
  return res.json();
};

export const fetchLeaderboard = async (region: "Global" | "India" = "Global"): Promise<LeaderboardEntry[]> => {
  // Mocking leaderboard since DB might be offline
  if (region === "Global") {
    return [
      { userId: 'u1', username: '0xDeveloper', score: 14200, learningScore: 5000, buildingScore: 4200, competingScore: 5000, rank: 1, trend: 'flat', region: 'Global', expectedPackage: '$150k - $200k' },
      { userId: 'u2', username: 'CodeNinja', score: 12150, learningScore: 4000, buildingScore: 3150, competingScore: 5000, rank: 2, trend: 'up', region: 'Global', expectedPackage: '$120k - $150k' },
      { userId: 'u3', username: 'Rustacean', score: 11800, learningScore: 6000, buildingScore: 4000, competingScore: 1800, rank: 3, trend: 'down', region: 'Global', expectedPackage: '$110k - $140k' },
      { userId: 'u4', username: 'ByteMe', score: 10500, learningScore: 3500, buildingScore: 2000, competingScore: 5000, rank: 4, trend: 'up', region: 'Global', expectedPackage: '$90k - $120k' },
      { userId: 'u5', username: 'DevGod', score: 9800, learningScore: 4000, buildingScore: 2800, competingScore: 3000, rank: 5, trend: 'flat', region: 'Global', expectedPackage: '$80k - $100k' },
    ];
  } else {
    return [
      { userId: 'u6', username: 'AarshPatel', score: 13500, learningScore: 5500, buildingScore: 3000, competingScore: 5000, rank: 1, trend: 'up', region: 'India', expectedPackage: '24 - 36 LPA' },
      { userId: 'u7', username: 'TechieM', score: 11200, learningScore: 4200, buildingScore: 3000, competingScore: 4000, rank: 2, trend: 'flat', region: 'India', expectedPackage: '18 - 24 LPA' },
      { userId: 'u8', username: 'CoderIn', score: 10100, learningScore: 3000, buildingScore: 2100, competingScore: 5000, rank: 3, trend: 'down', region: 'India', expectedPackage: '14 - 18 LPA' },
      { userId: 'u9', username: 'MumbaiHacker', score: 9500, learningScore: 4500, buildingScore: 2000, competingScore: 3000, rank: 4, trend: 'up', region: 'India', expectedPackage: '12 - 16 LPA' },
      { userId: 'u10', username: 'DelhiDev', score: 8900, learningScore: 2900, buildingScore: 3000, competingScore: 3000, rank: 5, trend: 'flat', region: 'India', expectedPackage: '8 - 12 LPA' },
    ];
  }
};

// Legacy Arena Problems API mock
export const fetchArenaProblems = async (): Promise<ArenaProblem[]> => {
  return [
    { id: 'p1', title: 'Reverse a Linked List', difficulty: 'Easy', successRate: 85, points: 50 },
    { id: 'p2', title: 'Dijkstra Shortest Path', difficulty: 'Medium', successRate: 45, points: 150 },
    { id: 'p3', title: 'Optimize Redis Caching Layer', difficulty: 'Hard', successRate: 12, points: 500 },
  ];
};

export const fetchJobs = async (): Promise<JobPosting[]> => {
  return [
    {
      id: "j1",
      title: "Principal Data Scientist / Senior Data Scientist - NLP",
      company: "Benovymed Healthcare",
      experience: "0-5 Yrs",
      salary: "15-25 Lacs PA",
      location: "Ludhiana",
      workMode: "Hybrid",
      department: "Data Science & Analytics",
      postedAt: "6 days ago",
      tags: ["Data Science", "algorithms", "python", "nlp", "machine learning"],
      reviews: 45,
      rating: 4.2,
      requiredXP: 15000
    },
    {
      id: "j2",
      title: "STEM Innovation Engineer",
      company: "Stemrobo",
      experience: "0-2 Yrs",
      salary: "2.5-3.5 Lacs PA",
      location: "Mumbai, Chennai, Ludhiana",
      workMode: "Hybrid",
      department: "Engineering",
      postedAt: "1 day ago",
      tags: ["Arduino", "Mechatronics", "C", "Coding", "Robotics"],
      reviews: 112,
      rating: 3.8,
      requiredXP: 2500
    },
    {
      id: "j3",
      title: "Dot Net Web Developer",
      company: "Doxbird Solutions",
      experience: "0-1 Yrs",
      salary: "Not Disclosed",
      location: "Ludhiana",
      workMode: "Office",
      department: "Software Development",
      postedAt: "3+ weeks ago",
      tags: ["MS SQL", "jQuery", "C#", "Javascript", ".Net", "Ajax"],
      reviews: 15,
      rating: 4.0,
      requiredXP: 1500
    },
    {
      id: "j4",
      title: "Website Designer/Developer",
      company: "Inda Seo",
      experience: "0-2 Yrs",
      salary: "3-5 Lacs PA",
      location: "Ahmedabad, Ludhiana",
      workMode: "Remote",
      department: "Engineering",
      postedAt: "3+ weeks ago",
      tags: ["css", "jquery", "microservices", "spring", "react.js", "java"],
      reviews: 2,
      rating: 1.6,
      requiredXP: 3000
    }
  ];
};

// --- NEW ACADEMY / RPG MOCK DATA ---

export const fetchSkillNodes = async (): Promise<SkillNode[]> => {
  return [
    { id: 'node-1', title: 'API Routing', icon: 'Terminal', status: 'completed', x: 50, y: 15, unlocks: ['node-2'] },
    { id: 'node-2', title: 'JWT Auth', icon: 'Shield', status: 'completed', x: 50, y: 35, unlocks: ['node-3', 'node-4'] },
    { 
      id: 'node-3', 
      title: 'Redis Caching', 
      icon: 'Database', 
      status: 'active', 
      x: 30, y: 55, 
      unlocks: ['node-5'],
      arenaFightId: 'boss-redis'
    },
    { 
      id: 'node-4', 
      title: 'WebSockets', 
      icon: 'Cpu', 
      status: 'locked', 
      x: 70, y: 55, 
      unlocks: ['node-5'] 
    },
    { id: 'node-5', title: 'Microservices', icon: 'Server', status: 'locked', x: 50, y: 75, unlocks: [] }
  ];
};

export const fetchBossFight = async (fightId: string): Promise<ArenaBossFight> => {
  const bossFights: Record<string, ArenaBossFight> = {
    'boss-redis': {
      id: 'boss-redis',
      title: 'The Cache Invalidater',
      description: 'The main database is buckling under heavy read traffic. You must implement a Redis caching layer for the `GET /api/users` route. Optimize the query to check the cache first, and invalidate it upon any POST request.',
      constraints: ['Must run in O(1) read time', 'Max memory overhead < 50MB', 'Cache hit ratio > 90%'],
      timeLimit: 15, // minutes
      xpReward: 500,
      language: 'typescript',
      initialCode: `import Redis from 'ioredis';\n\nconst redis = new Redis();\n\nexport async function getUsersHandler(req, res) {\n  // TODO: Implement Redis caching\n  const users = await db.users.findMany();\n  return res.json(users);\n}\n`,
      badgeReward: { id: 'badge-redis', title: 'Cache Master', icon: 'Database', color: 'text-neon-cyan' }
    }
  };
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(bossFights[fightId]);
    }, 500); // Simulate network delay
  });
};
