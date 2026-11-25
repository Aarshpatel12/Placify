const mongoose = require('mongoose');

const forumPostSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  authorId: String,
  authorName: String,
  authorTitle: String,
  title: String,
  content: String,
  tags: [String],
  upvotes: Number,
  replies: Number,
  timestamp: String
});

module.exports = mongoose.model('ForumPost', forumPostSchema);
