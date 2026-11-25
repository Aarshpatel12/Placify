export interface User {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  title: string; // e.g. "Verified Student", "Senior Developer"
  isVerified: boolean;
  publicSkillScore: number;
  globalRank: number;
  githubStreak: number;
  topRepositories: string[];
  roadmapProgress: number; // percentage 0-100
  unlockedBadges: Badge[];
  
  // New profile fields
  location?: string;
  gender?: string;
  dob?: string;
  phone?: string;
  email?: string;
  links?: {
    github?: string;
    linkedin?: string;
    leetcode?: string;
    portfolio?: string;
  };
  education?: {
    degree: string;
    institution: string;
    passingYear: string;
    score: string;
  }[];
  keySkills?: string[];
  languages?: string[];
  experiences?: {
    title: string;
    company: string;
    duration: string;
    type: "Internship" | "Employment" | "Project";
  }[];
  competitiveExams?: {
    examName: string;
    scoreOrRank: string;
  }[];
  resumeUrl?: string;
}

export interface Badge {
  id: string;
  title: string;
  icon: string;
  color: string;
}

export interface SkillNode {
  id: string;
  title: string;
  icon: string;
  status: 'locked' | 'active' | 'completed';
  x: number;
  y: number;
  unlocks: string[]; // IDs of nodes unlocked by this node
  arenaFightId?: string; // Links to Boss Fight
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  date: string;
  icon: string;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  experience: string;
  salary: string;
  location: string;
  workMode: "Remote" | "Hybrid" | "Office";
  department: string;
  postedAt: string;
  tags: string[];
  reviews: number;
  rating: number;
  requiredXP: number;
}

export interface ArenaBossFight {
  id: string;
  title: string;
  description: string;
  constraints: string[];
  timeLimit: number;
  xpReward: number;
  language: string;
  initialCode: string;
  badgeReward?: Badge;
}

export interface Contest {
  id: string;
  title: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  timeLimit: number; // minutes
}

export interface Submission {
  id: string;
  userId: string;
  contestId: string;
  language: string;
  code: string;
  status: "Pending" | "Accepted" | "Wrong Answer";
  timestamp: string;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorTitle: string;
  title: string;
  content: string;
  tags: string[]; // e.g. "Interview Experience", "Referral"
  upvotes: number;
  replies: number;
  timestamp: string;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  score: number;
  learningScore: number;
  buildingScore: number;
  competingScore: number;
  rank: number;
  trend: "up" | "down" | "flat";
  region?: "Global" | "India";
  expectedPackage?: string;
}

// Keeping the old ArenaProblem for legacy components just in case
export interface ArenaProblem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  successRate: number;
  points: number;
}
