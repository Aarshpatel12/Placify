const mongoose = require('mongoose');

const forumPostSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  authorId: String,
  authorName: String,
  authorTitle: String,
  title: String,
  content: String,
  tags: [String],
  upvotes: { type: Number, default: 0 },
  upvotedBy: [String],
  replies: { type: Number, default: 0 },
  repliesList: [
    {
      id: String,
      authorId: String,
      authorName: String,
      authorTitle: String,
      content: String,
      timestamp: String
    }
  ],
  timestamp: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ForumPost', forumPostSchema);
