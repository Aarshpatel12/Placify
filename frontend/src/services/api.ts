import type {
  User,
  Contest,
  ForumPost,
  LeaderboardEntry,
  LeaderboardResponse,
  SkillNode,
  ArenaBossFight,
  ArenaProblem,
  JobPosting,
  JobApplication,
  ATSAnalysis,
  SyncReport,
  Placify250Progress,
  Badge
} from '../types';

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('placify_token');
}

export async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(`${API_BASE}${path}`, { ...options, headers });
}

// --- AUTH ---
export const apiFetchMe = async (): Promise<{ user: User }> => {
  const res = await authFetch('/auth/me');
  if (!res.ok) throw new Error('Session expired');
  return res.json();
};

export const apiStartLinkedInOAuth = async (redirectPath = '/profile', role: 'student' | 'recruiter' = 'student'): Promise<void> => {
  const params = new URLSearchParams({ redirect: redirectPath, role });
  const res = await authFetch(`/auth/linkedin?${params.toString()}`);
  const data = await res.json();
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'LinkedIn OAuth is not configured');
  }
  window.location.href = data.url;
};

export const apiLoginDemo = async (role: 'student' | 'recruiter'): Promise<{ token: string; user: User; isNewUser: boolean }> => {
  const res = await authFetch('/auth/demo', {
    method: 'POST',
    body: JSON.stringify({ role })
  });
  if (!res.ok) throw new Error('Demo login failed');
  return res.json();
};

export const apiLoginEmail = async (email: string, password: string): Promise<{ token: string; user: User; isNewUser: boolean }> => {
  const res = await authFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
};

export const apiRegisterEmail = async (payload: {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'recruiter';
  college?: string;
  companyName?: string;
}): Promise<{ token: string; user: User; isNewUser: boolean }> => {
  const res = await authFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  return data;
};

// --- PROFILE & SYNC ---
export const apiFetchPublicProfile = async (username: string): Promise<User> => {
  const res = await authFetch(`/profile/u/${encodeURIComponent(username)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Profile not found');
  return data.profile;
};

export const apiUpdateProfile = async (patch: Partial<User>): Promise<User> => {
  const res = await authFetch('/profile', {
    method: 'PUT',
    body: JSON.stringify(patch)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update profile');
  return data.user;
};

export const apiSyncProfiles = async (links?: User['links']): Promise<{ user: User; syncReport: SyncReport }> => {
  const res = await authFetch('/profile/sync', {
    method: 'POST',
    body: JSON.stringify({ links })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Sync failed');
  return data;
};

export const apiCompleteArenaBoss = async (bossId: string, badge?: Badge): Promise<User> => {
  const res = await authFetch('/profile/arena-complete', {
    method: 'POST',
    body: JSON.stringify({ bossId, badge })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save arena completion');
  return data.user;
};

export const apiSavePlacify250 = async (progress: Placify250Progress): Promise<User> => {
  const res = await authFetch('/profile/placify250', {
    method: 'POST',
    body: JSON.stringify(progress)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save Placify 250 progress');
  return data.user;
};

// --- LEADERBOARD / INDIA RANKLIST ---
export interface LeaderboardFilters {
  region?: 'India' | 'Global';
  domain?: string;
  search?: string;
  skill?: string;
  college?: string;
  graduationYear?: string;
  location?: string;
  minScore?: number;
  verifiedOnly?: boolean;
  openToWorkOnly?: boolean;
}

export const fetchLeaderboardWithFacets = async (filters: LeaderboardFilters = {}): Promise<LeaderboardResponse> => {
  const params = new URLSearchParams();
  if (filters.region) params.set('region', filters.region);
  if (filters.domain) params.set('domain', filters.domain);
  if (filters.search) params.set('search', filters.search);
  if (filters.skill) params.set('skill', filters.skill);
  if (filters.college) params.set('college', filters.college);
  if (filters.graduationYear) params.set('graduationYear', filters.graduationYear);
  if (filters.location) params.set('location', filters.location);
  if (filters.minScore) params.set('minScore', String(filters.minScore));
  if (filters.verifiedOnly) params.set('verifiedOnly', 'true');
  if (filters.openToWorkOnly) params.set('openToWorkOnly', 'true');

  const res = await authFetch(`/leaderboard?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to load ranklist');
  return res.json();
};

export const fetchLeaderboard = async (region: 'Global' | 'India' = 'India'): Promise<LeaderboardEntry[]> => {
  const data = await fetchLeaderboardWithFacets({ region });
  return data.entries;
};

// --- JOBS, AUTO-APPLY & HR RECRUITER ---
export const apiFetchJobsData = async (): Promise<{
  jobs: JobPosting[];
  applications: JobApplication[];
  invites: JobApplication[];
}> => {
  const res = await authFetch('/jobs');
  if (!res.ok) throw new Error('Failed to fetch jobs');
  return res.json();
};

export const fetchJobs = async (): Promise<JobPosting[]> => {
  const data = await apiFetchJobsData();
  return data.jobs;
};

export const apiApplyJob = async (jobId: string): Promise<JobApplication> => {
  const res = await authFetch(`/jobs/${jobId}/apply`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to apply');
  return data.application;
};

export const apiAutoApplyAll = async (): Promise<{ appliedCount: number; applications: JobApplication[] }> => {
  const res = await authFetch('/jobs/auto-apply', { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Auto-apply failed');
  return data;
};

export const apiToggleSaveJob = async (jobId: string): Promise<{ saved: boolean }> => {
  const res = await authFetch(`/jobs/${jobId}/save`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save job');
  return data;
};

export const apiRespondInvite = async (appId: string, action: 'accept' | 'decline'): Promise<JobApplication> => {
  const res = await authFetch(`/applications/${appId}/respond`, {
    method: 'POST',
    body: JSON.stringify({ action })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to respond');
  return data.application;
};

export const apiCreateJob = async (payload: Partial<JobPosting>): Promise<JobPosting> => {
  const res = await authFetch('/jobs', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to post job');
  return data.job;
};

export const apiFetchRecruiterPipeline = async (): Promise<{
  jobs: JobPosting[];
  pipeline: JobApplication[];
}> => {
  const res = await authFetch('/recruiter/pipeline');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch recruiter pipeline');
  return data;
};

export const apiRecruiterInviteCandidate = async (payload: {
  studentId: string;
  jobId?: string;
  status?: string;
  note?: string;
}): Promise<JobApplication> => {
  const res = await authFetch('/recruiter/invite', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to invite candidate');
  return data.application;
};

export const apiUpdatePipelineStatus = async (appId: string, status: string, note?: string): Promise<JobApplication> => {
  const res = await authFetch(`/recruiter/applications/${appId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update status');
  return data.application;
};

// --- ATS & LINKEDIN PDF PARSER ---
export const apiAnalyzeResume = async (
  file: File,
  autoFill = false
): Promise<{ fileName: string; analysis: ATSAnalysis; user: User | null }> => {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('autoFill', String(autoFill));

  const res = await authFetch('/ats/analyze', {
    method: 'POST',
    body: formData
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to analyze resume');
  return data;
};

// --- FORUM ---
export const fetchForumPosts = async (): Promise<ForumPost[]> => {
  const res = await authFetch('/forum');
  if (!res.ok) throw new Error('Failed to fetch forum posts');
  return res.json();
};

export const apiCreateForumPost = async (payload: { title: string; content: string; tags: string[] }): Promise<ForumPost> => {
  const res = await authFetch('/forum', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create post');
  return data.post;
};

export const apiUpvoteForumPost = async (postId: string): Promise<ForumPost> => {
  const res = await authFetch(`/forum/${postId}/upvote`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to upvote');
  return data.post;
};

export const apiReplyForumPost = async (postId: string, content: string): Promise<ForumPost> => {
  const res = await authFetch(`/forum/${postId}/reply`, {
    method: 'POST',
    body: JSON.stringify({ content })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to post reply');
  return data.post;
};

// --- CONTESTS, ACADEMY & ARENA ---
export const fetchUser = async (): Promise<User> => {
  const res = await authFetch('/user');
  if (!res.ok) throw new Error('Failed to load user');
  return res.json();
};

export const fetchContest = async (): Promise<Contest> => {
  const res = await authFetch('/contest');
  if (!res.ok) throw new Error('Failed to fetch contest');
  return res.json();
};

export const fetchArenaProblems = async (): Promise<ArenaProblem[]> => {
  return [
    { id: 'p1', title: 'Reverse a Linked List', difficulty: 'Easy', successRate: 85, points: 50 },
    { id: 'p2', title: 'Dijkstra Shortest Path', difficulty: 'Medium', successRate: 45, points: 150 },
    { id: 'p3', title: 'Optimize Redis Caching Layer', difficulty: 'Hard', successRate: 12, points: 500 }
  ];
};

export const fetchSkillNodes = async (): Promise<SkillNode[]> => {
  return [
    { id: 'node-1', title: 'API Routing', icon: 'Terminal', status: 'completed', x: 50, y: 15, unlocks: ['node-2'] },
    { id: 'node-2', title: 'JWT Auth', icon: 'Shield', status: 'completed', x: 50, y: 35, unlocks: ['node-3', 'node-4'] },
    {
      id: 'node-3',
      title: 'Redis Caching',
      icon: 'Database',
      status: 'active',
      x: 30,
      y: 55,
      unlocks: ['node-5'],
      arenaFightId: 'boss-redis'
    },
    {
      id: 'node-4',
      title: 'WebSockets',
      icon: 'Cpu',
      status: 'locked',
      x: 70,
      y: 55,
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
      description:
        'The main database is buckling under heavy read traffic. You must implement a Redis caching layer for the `GET /api/users` route. Optimize the query to check the cache first, and invalidate it upon any POST request.',
      constraints: ['Must run in O(1) read time', 'Max memory overhead < 50MB', 'Cache hit ratio > 90%'],
      timeLimit: 15,
      xpReward: 500,
      language: 'typescript',
      initialCode: `import Redis from 'ioredis';\n\nconst redis = new Redis();\n\nexport async function getUsersHandler(req, res) {\n  // TODO: Implement Redis caching\n  const users = await db.users.findMany();\n  return res.json(users);\n}\n`,
      badgeReward: { id: 'badge-redis', title: 'Cache Master', icon: 'Database', color: 'text-neon-cyan' }
    }
  };

  return bossFights[fightId] || bossFights['boss-redis'];
};
