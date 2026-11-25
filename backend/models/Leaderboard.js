const mongoose = require('mongoose');

const leaderboardSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  username: String,
  score: Number,
  rank: Number,
  trend: String
});

module.exports = mongoose.model('Leaderboard', leaderboardSchema);
