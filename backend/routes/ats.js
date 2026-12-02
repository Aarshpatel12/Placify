const express = require('express');
const multer = require('multer');
const { optionalAuth } = require('../middleware/auth');
const { parseResumeAndAnalyze } = require('../services/profileSync');
const { recomputeAndSaveAllUsers, sanitizeUser } = require('../db/store');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.post('/analyze', optionalAuth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF, DOC, DOCX, or TXT file.' });
    }

    const analysis = await parseResumeAndAnalyze(req.file.buffer, req.file.originalname);
    const autoFill = req.body?.autoFill === 'true' || req.query?.autoFill === 'true';

    let updatedUser = null;
    if (req.user) {
      const mergedSkills = [...(req.user.keySkills || [])];
      if (autoFill && analysis.extractedSkills.length > 0) {
        const existingLower = new Set(mergedSkills.map((s) => s.toLowerCase()));
        analysis.extractedSkills.forEach((s) => {
          if (!existingLower.has(s.toLowerCase())) {
            mergedSkills.push(s);
            existingLower.add(s.toLowerCase());
          }
        });
      }

      const nextLinks = { ...(req.user.links || {}) };
      if (autoFill) {
        if (!nextLinks.github && analysis.extractedLinks.github) nextLinks.github = analysis.extractedLinks.github;
        if (!nextLinks.linkedin && analysis.extractedLinks.linkedin) nextLinks.linkedin = analysis.extractedLinks.linkedin;
        if (!nextLinks.leetcode && analysis.extractedLinks.leetcode) nextLinks.leetcode = analysis.extractedLinks.leetcode;
      }

      const nextEducation =
        autoFill && (!req.user.education || req.user.education.length === 0) && analysis.extractedEducation.length > 0
          ? analysis.extractedEducation
          : req.user.education || [];

      const nextVerified = { ...(req.user.verifiedAccounts || {}) };
      const nextExternal = { ...(req.user.externalStats || {}) };
      if (analysis.isLinkedInPdf) {
        nextVerified.linkedin = {
          verified: true,
          method: 'pdf_import',
          lastSyncedAt: new Date().toISOString()
        };
        nextExternal.linkedin = {
          headline: 'Imported from LinkedIn Save-to-PDF',
          importedFromPdf: true,
          fetchedAt: new Date().toISOString()
        };
      }

      updatedUser = await recomputeAndSaveAllUsers({
        ...req.user,
        resumeUrl: req.file.originalname,
        resumeData: {
          atsScore: analysis.atsScore,
          strengths: analysis.strengths,
          weaknesses: analysis.weaknesses,
          extractedSkills: analysis.extractedSkills,
          analyzedAt: new Date().toISOString()
        },
        keySkills: mergedSkills,
        links: nextLinks,
        education: nextEducation,
        verifiedAccounts: nextVerified,
        externalStats: nextExternal
      });
    }

    res.json({
      fileName: req.file.originalname,
      analysis,
      user: updatedUser ? sanitizeUser(updatedUser) : null
    });
  } catch (err) {
    console.error('ATS Parse Error:', err);
    res.status(500).json({ error: 'Failed to parse and analyze resume.' });
  }
});

module.exports = router;
