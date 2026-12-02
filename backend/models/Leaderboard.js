const mongoose = require('mongoose');

const leaderboardSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  username: String,
  name: String,
  score: Number,
  codingScore: Number,
  projectScore: Number,
  profileScore: Number,
  arenaScore: Number,
  rank: Number,
  indiaRank: Number,
  globalRank: Number,
  trend: String,
  region: String,
  expectedPackage: String
});

module.exports = mongoose.model('Leaderboard', leaderboardSchema);
