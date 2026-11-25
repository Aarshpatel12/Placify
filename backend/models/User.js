const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: String,
  username: String,
  avatarUrl: String,
  title: String,
  isVerified: Boolean,
  publicSkillScore: Number,
  globalRank: Number,
  githubStreak: Number,
  topRepositories: [String],
  roadmapProgress: Number
});

module.exports = mongoose.model('User', userSchema);
