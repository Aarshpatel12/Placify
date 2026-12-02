const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, index: true },
  passwordHash: String,
  avatarUrl: String,
  role: { type: String, enum: ['student', 'recruiter'], default: 'student' },
  title: String,
  isVerified: { type: Boolean, default: false },
  verificationToken: String,

  // Student location, campus & job preferences (India Ranklist + Auto-Match)
  location: String,
  state: String,
  country: { type: String, default: 'India' },
  college: String,
  graduationYear: String,
  gender: String,
  dob: String,
  phone: String,
  openToWork: { type: Boolean, default: true },
  autoApplyEnabled: { type: Boolean, default: false },
  preferredRoles: [String],
  preferredLocations: [String],
  expectedPackage: String,

  // Recruiter profile fields
  companyName: String,
  companyRole: String,
  companyWebsite: String,

  // External links
  links: {
    github: String,
    linkedin: String,
    leetcode: String,
    codeforces: String,
    portfolio: String
  },

  // Ownership verification status per platform
  verifiedAccounts: {
    github: {
      verified: { type: Boolean, default: false },
      username: String,
      method: String,
      lastSyncedAt: String
    },
    leetcode: {
      verified: { type: Boolean, default: false },
      username: String,
      method: String,
      lastSyncedAt: String
    },
    codeforces: {
      verified: { type: Boolean, default: false },
      username: String,
      method: String,
      lastSyncedAt: String
    },
    linkedin: {
      verified: { type: Boolean, default: false },
      method: String,
      lastSyncedAt: String
    }
  },

  // Real fetched stats from external platforms
  externalStats: {
    github: {
      username: String,
      publicRepos: Number,
      followers: Number,
      totalStars: Number,
      topLanguages: [String],
      topRepositories: [
        {
          name: String,
          stars: Number,
          language: String,
          url: String,
          description: String
        }
      ],
      status: String,
      fetchedAt: String
    },
    leetcode: {
      username: String,
      totalSolved: Number,
      easySolved: Number,
      mediumSolved: Number,
      hardSolved: Number,
      ranking: Number,
      contestRating: Number,
      status: String,
      fetchedAt: String
    },
    codeforces: {
      username: String,
      rating: Number,
      maxRating: Number,
      rank: String,
      status: String,
      fetchedAt: String
    },
    linkedin: {
      headline: String,
      importedFromPdf: Boolean,
      fetchedAt: String
    }
  },

  // Transparent score breakdown & ranks
  scoreBreakdown: {
    totalScore: { type: Number, default: 0 },
    codingScore: { type: Number, default: 0 },
    projectScore: { type: Number, default: 0 },
    profileScore: { type: Number, default: 0 },
    arenaScore: { type: Number, default: 0 }
  },
  publicSkillScore: { type: Number, default: 0 },
  globalRank: { type: Number, default: 0 },
  indiaRank: { type: Number, default: 0 },
  primaryDomain: { type: String, default: 'Full-Stack' },
  domainRanks: {
    dsa: Number,
    backend: Number,
    frontend: Number,
    aiml: Number
  },

  githubStreak: { type: Number, default: 0 },
  topRepositories: [String],
  roadmapProgress: { type: Number, default: 0 },
  unlockedBadges: [
    {
      id: String,
      title: String,
      icon: String,
      color: String
    }
  ],

  education: [
    {
      degree: String,
      institution: String,
      passingYear: String,
      score: String
    }
  ],
  keySkills: [String],
  languages: [String],
  experiences: [
    {
      title: String,
      company: String,
      duration: String,
      type: { type: String, enum: ['Internship', 'Employment', 'Project'] }
    }
  ],
  competitiveExams: [
    {
      examName: String,
      scoreOrRank: String
    }
  ],
  resumeUrl: String,
  resumeData: {
    atsScore: Number,
    strengths: [String],
    weaknesses: [String],
    extractedSkills: [String],
    analyzedAt: String
  },
  placify250Progress: {
    solvedIds: [Number],
    starredIds: [Number],
    streak: { type: Number, default: 0 },
    lastSolvedDate: String
  },
  defeatedBossIds: [String],
  lastSyncedAt: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
