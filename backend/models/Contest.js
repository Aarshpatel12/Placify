const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: String,
  description: String,
  difficulty: String,
  timeLimit: Number
});

module.exports = mongoose.model('Contest', contestSchema);
