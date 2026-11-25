require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const seedDatabase = require('./seed');

const User = require('./models/User');
const Contest = require('./models/Contest');
const ForumPost = require('./models/ForumPost');
const Leaderboard = require('./models/Leaderboard');
const authRoutes = require('./routes/auth');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    await seedDatabase();
  })
  .catch(err => console.error('MongoDB connection error:', err));

app.get('/api/user', async (req, res) => {
  try {
    const user = await User.findOne({ id: "u1" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/contest', async (req, res) => {
  try {
    const contest = await Contest.findOne({ id: "c1" });
    res.json(contest);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/forum', async (req, res) => {
  try {
    const posts = await ForumPost.find();
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/leaderboard', async (req, res) => {
  try {
    const entries = await Leaderboard.find().sort({ rank: 1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
