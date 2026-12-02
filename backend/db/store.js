const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const UserModel = require('../models/User');
const JobModel = require('../models/Job');
const ApplicationModel = require('../models/Application');
const ForumPostModel = require('../models/ForumPost');
const ContestModel = require('../models/Contest');
const LeaderboardModel = require('../models/Leaderboard');

const { recomputeAllRankings } = require('../services/scoring');
const {
  seedUsers,
  seedJobs,
  seedApplications,
  seedForumPosts,
  seedContest
} = require('./seedData');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'placify-db.json');

let mode = 'json'; // 'mongo' | 'json'
let memoryState = null;

function cleanDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  return obj;
}

function loadJsonState() {
  if (memoryState) return memoryState;
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      memoryState = JSON.parse(raw);
      return memoryState;
    }
  } catch (err) {
    console.error('Failed to read local JSON store, re-seeding:', err.message);
  }
  const rankedUsers = recomputeAllRankings(seedUsers);
  memoryState = {
    users: rankedUsers,
    jobs: [...seedJobs],
    applications: [...seedApplications],
    forumPosts: [...seedForumPosts],
    contests: [seedContest]
  };
  saveJsonState();
  return memoryState;
}

function saveJsonState() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(memoryState, null, 2), 'utf8');
}

async function initDatabase() {
  const uri = process.env.MONGODB_URI;
  if (uri && !uri.includes('your_mongodb_connection_string') && process.env.SKIP_MONGO !== 'true') {
    try {
      let timer;
      await Promise.race([
        mongoose.connect(uri, { serverSelectionTimeoutMS: 7500 }),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('MongoDB connection timed out')), 8000);
        })
      ]);
      clearTimeout(timer);
      mode = 'mongo';
      console.log('MongoDB Connected');

      const count = await UserModel.countDocuments();
      if (count === 0) {
        const rankedUsers = recomputeAllRankings(seedUsers);
        await UserModel.insertMany(rankedUsers);
        await JobModel.insertMany(seedJobs);
        await ApplicationModel.insertMany(seedApplications);
        await ForumPostModel.insertMany(seedForumPosts);
        await ContestModel.create(seedContest);
        await syncLeaderboardCollection(rankedUsers);
        console.log('MongoDB seeded successfully.');
      }
      return mode;
    } catch (err) {
      mongoose.disconnect().catch(() => {});
      console.warn(`MongoDB unavailable (${err.message}). Using local persistent store: backend/data/placify-db.json`);
    }
  } else {
    console.log('Using local persistent store: backend/data/placify-db.json');
  }

  mode = 'json';
  loadJsonState();
  return mode;
}

function getStorageMode() {
  return mode;
}

async function syncLeaderboardCollection(rankedUsers) {
  if (mode !== 'mongo') return;
  const students = rankedUsers.filter((u) => u.role !== 'recruiter');
  for (const s of students) {
    await LeaderboardModel.findOneAndUpdate(
      { userId: s.id },
      {
        userId: s.id,
        username: s.username,
        name: s.name,
        score: s.publicSkillScore || 0,
        codingScore: s.scoreBreakdown?.codingScore || 0,
        projectScore: s.scoreBreakdown?.projectScore || 0,
        profileScore: s.scoreBreakdown?.profileScore || 0,
        arenaScore: s.scoreBreakdown?.arenaScore || 0,
        rank: s.indiaRank || s.globalRank || 0,
        indiaRank: s.indiaRank || 0,
        globalRank: s.globalRank || 0,
        trend: 'up',
        region: (s.country || 'India').toLowerCase() === 'india' ? 'India' : 'Global',
        expectedPackage: s.expectedPackage
      },
      { upsert: true }
    );
  }
}

// --- USERS ---
async function getAllUsers() {
  if (mode === 'mongo') {
    const docs = await UserModel.find().lean();
    return docs.map(cleanDoc);
  }
  return loadJsonState().users;
}

async function findUserById(id) {
  if (mode === 'mongo') {
    return cleanDoc(await UserModel.findOne({ id }).lean());
  }
  return loadJsonState().users.find((u) => u.id === id) || null;
}

async function findUserByEmail(email) {
  if (!email) return null;
  const lower = email.toLowerCase();
  if (mode === 'mongo') {
    const docs = await UserModel.find({ email: new RegExp(`^${lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).lean();
    return cleanDoc(docs[0]);
  }
  return loadJsonState().users.find((u) => (u.email || '').toLowerCase() === lower) || null;
}

async function findUserByUsername(username) {
  if (!username) return null;
  const lower = username.toLowerCase();
  if (mode === 'mongo') {
    const docs = await UserModel.find({ username: new RegExp(`^${lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).lean();
    return cleanDoc(docs[0]);
  }
  return loadJsonState().users.find((u) => (u.username || '').toLowerCase() === lower) || null;
}

async function recomputeAndSaveAllUsers(mutatedUser) {
  let users = await getAllUsers();
  const idx = users.findIndex((u) => u.id === mutatedUser.id);
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...mutatedUser, updatedAt: new Date().toISOString() };
  } else {
    users.push({ ...mutatedUser, createdAt: mutatedUser.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() });
  }

  const ranked = recomputeAllRankings(users);

  if (mode === 'mongo') {
    await Promise.all(
      ranked.map((u) =>
        UserModel.findOneAndUpdate({ id: u.id }, u, { upsert: true, new: true })
      )
    );
    await syncLeaderboardCollection(ranked);
  } else {
    const state = loadJsonState();
    state.users = ranked;
    saveJsonState();
  }

  return ranked.find((u) => u.id === mutatedUser.id);
}

// --- JOBS ---
async function getAllJobs() {
  if (mode === 'mongo') {
    const docs = await JobModel.find().sort({ createdAt: -1 }).lean();
    return docs.map(cleanDoc);
  }
  return [...loadJsonState().jobs];
}

async function findJobById(id) {
  if (mode === 'mongo') {
    return cleanDoc(await JobModel.findOne({ id }).lean());
  }
  return loadJsonState().jobs.find((j) => j.id === id) || null;
}

async function createJob(jobData) {
  const job = {
    ...jobData,
    createdAt: new Date().toISOString()
  };
  if (mode === 'mongo') {
    const created = await JobModel.create(job);
    return cleanDoc(created);
  }
  const state = loadJsonState();
  state.jobs.unshift(job);
  saveJsonState();
  return job;
}

// --- APPLICATIONS & HR INVITES ---
async function getApplications(filter = {}) {
  let apps;
  if (mode === 'mongo') {
    apps = (await ApplicationModel.find(filter).sort({ updatedAt: -1 }).lean()).map(cleanDoc);
  } else {
    apps = loadJsonState().applications.filter((a) => {
      if (filter.studentId && a.studentId !== filter.studentId) return false;
      if (filter.recruiterId && a.recruiterId !== filter.recruiterId) return false;
      if (filter.jobId && a.jobId !== filter.jobId) return false;
      return true;
    });
  }
  return apps;
}

async function upsertApplication(appData) {
  const now = new Date().toISOString();
  const matchCriteria = (a) => {
    if (appData.jobId) {
      return a.studentId === appData.studentId && a.jobId === appData.jobId && (appData.status === 'saved' ? a.status === 'saved' : a.status !== 'saved');
    }
    return a.studentId === appData.studentId && !a.jobId && a.recruiterId === appData.recruiterId && a.type === appData.type;
  };

  if (mode === 'mongo') {
    const query = appData.jobId
      ? {
          studentId: appData.studentId,
          jobId: appData.jobId,
          status: appData.status === 'saved' ? 'saved' : { $ne: 'saved' }
        }
      : {
          studentId: appData.studentId,
          jobId: null,
          recruiterId: appData.recruiterId,
          type: appData.type
        };
    const existing = await ApplicationModel.findOne(query);
    if (existing) {
      Object.assign(existing, appData, { updatedAt: now });
      await existing.save();
      return cleanDoc(existing);
    }
    const doc = await ApplicationModel.create({ ...appData, createdAt: now, updatedAt: now });
    return cleanDoc(doc);
  }

  const state = loadJsonState();
  const idx = state.applications.findIndex(
    (a) => a.id === appData.id || matchCriteria(a)
  );
  if (idx >= 0) {
    state.applications[idx] = { ...state.applications[idx], ...appData, updatedAt: now };
    saveJsonState();
    return state.applications[idx];
  }
  const newApp = { ...appData, createdAt: now, updatedAt: now };
  state.applications.unshift(newApp);
  saveJsonState();
  return newApp;
}

async function updateApplicationById(id, patch) {
  const now = new Date().toISOString();
  if (mode === 'mongo') {
    const updated = await ApplicationModel.findOneAndUpdate(
      { id },
      { ...patch, updatedAt: now },
      { new: true }
    ).lean();
    return cleanDoc(updated);
  }
  const state = loadJsonState();
  const idx = state.applications.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  state.applications[idx] = { ...state.applications[idx], ...patch, updatedAt: now };
  saveJsonState();
  return state.applications[idx];
}

async function deleteApplicationByMatch(studentId, jobId, status) {
  if (mode === 'mongo') {
    await ApplicationModel.deleteOne({ studentId, jobId, status });
    return;
  }
  const state = loadJsonState();
  state.applications = state.applications.filter(
    (a) => !(a.studentId === studentId && a.jobId === jobId && a.status === status)
  );
  saveJsonState();
}

// --- FORUM ---
async function getForumPosts() {
  if (mode === 'mongo') {
    return (await ForumPostModel.find().sort({ createdAt: -1 }).lean()).map(cleanDoc);
  }
  return [...loadJsonState().forumPosts];
}

async function createForumPost(post) {
  const doc = { ...post, createdAt: new Date().toISOString() };
  if (mode === 'mongo') {
    return cleanDoc(await ForumPostModel.create(doc));
  }
  const state = loadJsonState();
  state.forumPosts.unshift(doc);
  saveJsonState();
  return doc;
}

async function updateForumPost(id, updater) {
  if (mode === 'mongo') {
    const post = await ForumPostModel.findOne({ id });
    if (!post) return null;
    const next = updater(cleanDoc(post));
    Object.assign(post, next);
    await post.save();
    return cleanDoc(post);
  }
  const state = loadJsonState();
  const idx = state.forumPosts.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  state.forumPosts[idx] = updater(state.forumPosts[idx]);
  saveJsonState();
  return state.forumPosts[idx];
}

// --- CONTESTS ---
async function getContest(id = 'c1') {
  if (mode === 'mongo') {
    return cleanDoc(await ContestModel.findOne({ id }).lean());
  }
  const state = loadJsonState();
  return state.contests.find((c) => c.id === id) || state.contests[0] || seedContest;
}

function sanitizeUser(user) {
  if (!user) return null;
  const copy = { ...user };
  delete copy.passwordHash;
  return copy;
}

module.exports = {
  initDatabase,
  getStorageMode,
  getAllUsers,
  findUserById,
  findUserByEmail,
  findUserByUsername,
  recomputeAndSaveAllUsers,
  getAllJobs,
  findJobById,
  createJob,
  getApplications,
  upsertApplication,
  updateApplicationById,
  deleteApplicationByMatch,
  getForumPosts,
  createForumPost,
  updateForumPost,
  getContest,
  sanitizeUser
};
