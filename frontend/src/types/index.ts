export interface Badge {
  id: string;
  title: string;
  icon: string;
  color: string;
}

export interface Education {
  degree: string;
  institution: string;
  passingYear: string;
  score: string;
}

export interface Experience {
  title: string;
  company: string;
  duration: string;
  type: 'Internship' | 'Employment' | 'Project';
}

export interface CompetitiveExam {
  examName: string;
  scoreOrRank: string;
}

export interface VerifiedAccountStatus {
  verified: boolean;
  username?: string;
  method?: string;
  lastSyncedAt?: string;
}

export interface GitHubRepoSummary {
  name: string;
  stars: number;
  language: string;
  url: string;
  description: string;
}

export interface ExternalStats {
  github?: {
    username: string;
    publicRepos: number;
    followers: number;
    totalStars: number;
    topLanguages: string[];
    topRepositories: GitHubRepoSummary[];
    status: string;
    fetchedAt: string;
  };
  leetcode?: {
    username: string;
    totalSolved: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    ranking: number;
    contestRating: number;
    status: string;
    fetchedAt: string;
  };
  codeforces?: {
    username: string;
    rating: number;
    maxRating: number;
    rank: string;
    status: string;
    fetchedAt: string;
  };
  linkedin?: {
    headline?: string;
    importedFromPdf?: boolean;
    fetchedAt?: string;
  };
}

export interface ScoreBreakdown {
  totalScore: number;
  codingScore: number;
  projectScore: number;
  profileScore: number;
  arenaScore: number;
}

export interface Placify250Progress {
  solvedIds: number[];
  starredIds: number[];
  streak: number;
  lastSolvedDate: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  role?: 'student' | 'recruiter';
  title: string;
  isVerified: boolean;
  verificationToken?: string;
  publicSkillScore: number;
  globalRank: number;
  indiaRank?: number;
  primaryDomain?: string;
  domainRanks?: {
    dsa?: number | null;
    backend?: number | null;
    frontend?: number | null;
    aiml?: number | null;
  };
  scoreBreakdown?: ScoreBreakdown;
  githubStreak: number;
  topRepositories: string[];
  roadmapProgress: number;
  unlockedBadges: Badge[];

  location?: string;
  state?: string;
  country?: string;
  college?: string;
  graduationYear?: string;
  gender?: string;
  dob?: string;
  phone?: string;
  email?: string;
  openToWork?: boolean;
  autoApplyEnabled?: boolean;
  preferredRoles?: string[];
  preferredLocations?: string[];
  expectedPackage?: string;

  companyName?: string;
  companyRole?: string;
  companyWebsite?: string;

  links?: {
    github?: string;
    linkedin?: string;
    leetcode?: string;
    codeforces?: string;
    portfolio?: string;
  };
  verifiedAccounts?: {
    github?: VerifiedAccountStatus;
    leetcode?: VerifiedAccountStatus;
    codeforces?: VerifiedAccountStatus;
    linkedin?: VerifiedAccountStatus;
  };
  externalStats?: ExternalStats;
  education?: Education[];
  keySkills?: string[];
  languages?: string[];
  experiences?: Experience[];
  competitiveExams?: CompetitiveExam[];
  resumeUrl?: string;
  resumeData?: {
    atsScore: number;
    strengths: string[];
    weaknesses: string[];
    extractedSkills: string[];
    analyzedAt: string;
  };
  placify250Progress?: Placify250Progress;
  defeatedBossIds?: string[];
  lastSyncedAt?: string;
}

export interface SyncReportItem {
  ok: boolean;
  status: string;
  verified?: boolean;
  message: string;
}

export interface SyncReport {
  github: SyncReportItem;
  leetcode: SyncReportItem;
  codeforces: SyncReportItem;
}

export interface SkillNode {
  id: string;
  title: string;
  icon: string;
  status: 'locked' | 'active' | 'completed';
  x: number;
  y: number;
  unlocks: string[];
  arenaFightId?: string;
}

export interface JobPosting {
  id: string;
  recruiterId?: string;
  title: string;
  company: string;
  experience: string;
  salary: string;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'Office';
  department: string;
  description?: string;
  postedAt: string;
  tags: string[];
  reviews: number;
  rating: number;
  requiredXP: number;
  minSolvedLeetcode?: number;
  preferredGraduationYears?: string[];
  isAutoMatchEnabled?: boolean;
  matchScore?: number;
  eligible?: boolean;
  isSaved?: boolean;
  applicationStatus?: string | null;
  applicationType?: string | null;
  applicationId?: string | null;
}

export interface JobApplication {
  id: string;
  jobId: string | null;
  jobTitle: string;
  company: string;
  studentId: string;
  recruiterId?: string;
  type: 'applied' | 'auto_matched' | 'hr_invite';
  status: 'saved' | 'applied' | 'shortlisted' | 'interview_invited' | 'interview_scheduled' | 'rejected' | 'hired';
  matchScore: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
  student?: User | null;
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
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeLimit: number;
}

export interface ForumReply {
  id: string;
  authorId: string;
  authorName: string;
  authorTitle: string;
  content: string;
  timestamp: string;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorTitle: string;
  title: string;
  content: string;
  tags: string[];
  upvotes: number;
  upvotedBy?: string[];
  replies: number;
  repliesList?: ForumReply[];
  timestamp: string;
}

export interface LeaderboardEntry {
  userId: string;
  name?: string;
  username: string;
  avatarUrl?: string;
  title?: string;
  college?: string;
  graduationYear?: string;
  location?: string;
  state?: string;
  country?: string;
  primaryDomain?: string;
  openToWork?: boolean;
  isVerified?: boolean;
  verifiedAccounts?: User['verifiedAccounts'];
  keySkills?: string[];
  topRepositories?: string[];
  externalStats?: ExternalStats;
  links?: User['links'];
  resumeUrl?: string;
  resumeData?: User['resumeData'];
  experiences?: Experience[];
  education?: Education[];
  score: number;
  codingScore?: number;
  projectScore?: number;
  profileScore?: number;
  arenaScore?: number;
  learningScore: number;
  buildingScore: number;
  competingScore: number;
  rank: number;
  filteredPosition?: number;
  indiaRank?: number;
  globalRank?: number;
  trend: 'up' | 'down' | 'flat';
  region?: 'Global' | 'India';
  expectedPackage?: string;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  facets: {
    colleges: string[];
    locations: string[];
    graduationYears: string[];
    skills: string[];
  };
  totals: {
    indiaCount: number;
    globalCount: number;
  };
}

export interface ATSAnalysis {
  atsScore: number;
  isLinkedInPdf: boolean;
  wordCount: number;
  strengths: string[];
  weaknesses: string[];
  extractedSkills: string[];
  extractedLinks: {
    github: string;
    linkedin: string;
    leetcode: string;
  };
  extractedEmail: string;
  extractedPhone: string;
  extractedEducation: Education[];
  rawSnippet: string;
}

export interface ArenaProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  successRate: number;
  points: number;
}

export function getLevelInfo(score = 0) {
  const safeScore = Math.max(0, score || 0);
  const level = Math.floor(safeScore / 1000) + 1;
  const currentXP = safeScore % 1000;
  const xpToNextLevel = 1000;
  const xpPercent = Math.round((currentXP / xpToNextLevel) * 100);
  return { level, currentXP, xpToNextLevel, xpPercent };
}
