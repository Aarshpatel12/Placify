const mongoose = require('mongoose');
const User = require('./models/User');
const Contest = require('./models/Contest');
const ForumPost = require('./models/ForumPost');
const Leaderboard = require('./models/Leaderboard');

const mockUser = {
  id: "u1",
  name: "Alex Dev",
  username: "alexdev",
  avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
  title: "Verified Student",
  isVerified: true,
  publicSkillScore: 1845,
  globalRank: 342,
  githubStreak: 124,
  topRepositories: ["placify-core", "algos-in-rust"],
  roadmapProgress: 68,
};

const mockContest = {
  id: "c1",
  title: "Max Subarray Sum",
  description: "Given an integer array `nums`, find the subarray with the largest sum, and return its sum.\n\nExample 1:\nInput: nums = [-2,1,-3,4,-1,2,1,-5,4]\nOutput: 6\nExplanation: The subarray [4,-1,2,1] has the largest sum 6.",
  difficulty: "Medium",
  timeLimit: 45
};

const mockForumPosts = [
  {
    id: "p1",
    authorId: "u2",
    authorName: "Sarah Connor",
    authorTitle: "Verified Senior",
    title: "My Interview Experience at Google (L4)",
    content: "Just finished my loop. Focus heavily on system design and graphs...",
    tags: ["Interview Experience", "Google"],
    upvotes: 245,
    replies: 42,
    timestamp: "2 hours ago"
  },
  {
    id: "p2",
    authorId: "u3",
    authorName: "John Smith",
    authorTitle: "Verified Alumni",
    title: "Referral for Frontend Engineers at Meta",
    content: "We have 3 spots open for E4 engineers. Must have React experience...",
    tags: ["Referral", "Meta"],
    upvotes: 120,
    replies: 15,
    timestamp: "5 hours ago"
  }
];

const mockLeaderboard = [
  { userId: "u1", username: "alexdev", score: 2500, rank: 1, trend: "up" },
  { userId: "u4", username: "code_ninja", score: 2480, rank: 2, trend: "down" },
  { userId: "u5", username: "algo_master", score: 2390, rank: 3, trend: "flat" },
  { userId: "u6", username: "byte_hacker", score: 2200, rank: 4, trend: "up" },
];

async function seedDatabase() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding data...');
      await User.create(mockUser);
      await Contest.create(mockContest);
      await ForumPost.insertMany(mockForumPosts);
      await Leaderboard.insertMany(mockLeaderboard);
      console.log('Database seeded successfully.');
    } else {
      console.log('Database already has data. Skipping seed.');
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

module.exports = seedDatabase;
