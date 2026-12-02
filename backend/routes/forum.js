const crypto = require('crypto');
const express = require('express');
const { getForumPosts, createForumPost, updateForumPost } = require('../db/store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const posts = await getForumPosts();
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, content, tags = [] } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required.' });
    }

    const post = await createForumPost({
      id: `p_${crypto.randomBytes(4).toString('hex')}`,
      authorId: req.user.id,
      authorName: req.user.name,
      authorTitle: req.user.role === 'recruiter'
        ? `${req.user.companyRole || 'Recruiter'} @ ${req.user.companyName || 'Hiring Partner'}`
        : (req.user.title || 'Verified Student'),
      title: title.trim(),
      content: content.trim(),
      tags: Array.isArray(tags) ? tags : String(tags).split(',').map((t) => t.trim()).filter(Boolean),
      upvotes: 1,
      upvotedBy: [req.user.id],
      replies: 0,
      repliesList: [],
      timestamp: 'Just now'
    });

    res.status(201).json({ post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/upvote', requireAuth, async (req, res) => {
  try {
    const updated = await updateForumPost(req.params.id, (post) => {
      const upvotedBy = new Set(post.upvotedBy || []);
      if (upvotedBy.has(req.user.id)) {
        upvotedBy.delete(req.user.id);
      } else {
        upvotedBy.add(req.user.id);
      }
      const delta = upvotedBy.has(req.user.id) ? 1 : -1;
      return {
        ...post,
        upvotedBy: [...upvotedBy],
        upvotes: Math.max(0, (post.upvotes || 0) + delta)
      };
    });

    if (!updated) return res.status(404).json({ error: 'Post not found' });
    res.json({ post: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/reply', requireAuth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Reply content is required.' });
    }

    const updated = await updateForumPost(req.params.id, (post) => {
      const repliesList = [...(post.repliesList || [])];
      repliesList.push({
        id: `rep_${crypto.randomBytes(3).toString('hex')}`,
        authorId: req.user.id,
        authorName: req.user.name,
        authorTitle: req.user.title || 'Member',
        content: content.trim(),
        timestamp: 'Just now'
      });
      return {
        ...post,
        repliesList,
        replies: repliesList.length
      };
    });

    if (!updated) return res.status(404).json({ error: 'Post not found' });
    res.json({ post: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
