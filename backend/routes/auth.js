const express = require('express');
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const JWT_SECRET = process.env.JWT_SECRET || 'placify_super_secret_jwt_key_2026';

router.post('/google', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    // Verify the Google token by fetching user info
    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!userRes.ok) {
      return res.status(401).json({ error: 'Invalid Google Access Token' });
    }
    
    const payload = await userRes.json();
    const { sub: googleId, email, name, picture } = payload;

    // Check if user exists
    let user = await User.findOne({ email });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Create a new User document
      user = new User({
        id: `u_${googleId.substring(0, 8)}`,
        name,
        username: email.split('@')[0],
        email,
        avatarUrl: picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
        title: "New Recruit",
        isVerified: false,
        publicSkillScore: 0,
        globalRank: 0,
        githubStreak: 0,
        topRepositories: [],
        roadmapProgress: 0,
        unlockedBadges: [],
        createdAt: new Date()
      });
      await user.save();
    }

    // Issue our own JWT
    const sessionToken = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token: sessionToken,
      user,
      isNewUser
    });
  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(401).json({ error: 'Invalid Google Token' });
  }
});

module.exports = router;
