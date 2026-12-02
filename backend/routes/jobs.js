const crypto = require('crypto');
const express = require('express');
const {
  getAllJobs,
  findJobById,
  createJob,
  getApplications,
  upsertApplication,
  updateApplicationById,
  deleteApplicationByMatch,
  findUserById,
  sanitizeUser
} = require('../db/store');
const { requireAuth, optionalAuth, requireRecruiter } = require('../middleware/auth');
const { calculateJobMatch } = require('../services/scoring');

const router = express.Router();

// Get all jobs with match score & student's application/invite state
router.get('/jobs', optionalAuth, async (req, res) => {
  try {
    const jobs = await getAllJobs();
    const student = req.user;
    const myApps = student ? await getApplications({ studentId: student.id }) : [];

    const enrichedJobs = jobs.map((job) => {
      const { matchScore, eligible } = student
        ? calculateJobMatch(student, job)
        : { matchScore: 70, eligible: false };

      const appForJob = myApps.find((a) => a.jobId === job.id && a.status !== 'saved');
      const isSaved = myApps.some((a) => a.jobId === job.id && a.status === 'saved');

      return {
        ...job,
        matchScore,
        eligible,
        isSaved,
        applicationStatus: appForJob ? appForJob.status : null,
        applicationType: appForJob ? appForJob.type : null,
        applicationId: appForJob ? appForJob.id : null
      };
    });

    res.json({
      jobs: enrichedJobs,
      applications: myApps.filter((a) => a.status !== 'saved'),
      invites: myApps.filter((a) => a.type === 'hr_invite')
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Recruiter creates a job posting
router.post('/jobs', requireAuth, requireRecruiter, async (req, res) => {
  try {
    const {
      title,
      company,
      experience = '0-2 Yrs',
      salary,
      location,
      workMode = 'Hybrid',
      department = 'Engineering',
      description = '',
      tags = [],
      requiredXP = 2000,
      preferredGraduationYears = ['2026', '2027'],
      isAutoMatchEnabled = true
    } = req.body;

    if (!title || !salary || !location) {
      return res.status(400).json({ error: 'Job title, salary, and location are required.' });
    }

    const job = await createJob({
      id: `job_${crypto.randomBytes(4).toString('hex')}`,
      recruiterId: req.user.id,
      title: title.trim(),
      company: (company || req.user.companyName || 'Hiring Partner').trim(),
      experience,
      salary,
      location,
      workMode,
      department,
      description,
      postedAt: 'Just now',
      tags: Array.isArray(tags) ? tags : String(tags).split(',').map((t) => t.trim()).filter(Boolean),
      reviews: 12,
      rating: 4.5,
      requiredXP: Number(requiredXP) || 0,
      preferredGraduationYears,
      isAutoMatchEnabled: Boolean(isAutoMatchEnabled),
      status: 'open'
    });

    res.status(201).json({ job });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student 1-click applies with verified Placify profile
router.post('/jobs/:id/apply', requireAuth, async (req, res) => {
  try {
    const job = await findJobById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const { matchScore } = calculateJobMatch(req.user, job);
    const app = await upsertApplication({
      id: `app_${crypto.randomBytes(4).toString('hex')}`,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      studentId: req.user.id,
      recruiterId: job.recruiterId,
      type: 'applied',
      status: 'applied',
      matchScore,
      note: 'Applied via 1-Click Verified Placify Profile'
    });

    res.json({ application: app });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student "Auto-Apply All Eligible Jobs" in 1 click
router.post('/jobs/auto-apply', requireAuth, async (req, res) => {
  try {
    const jobs = await getAllJobs();
    const existing = await getApplications({ studentId: req.user.id });
    const existingJobIds = new Set(existing.filter((a) => a.status !== 'saved').map((a) => a.jobId));

    const created = [];
    for (const job of jobs) {
      if (job.status === 'closed' || existingJobIds.has(job.id)) continue;
      const { matchScore, eligible } = calculateJobMatch(req.user, job);
      if (eligible) {
        const app = await upsertApplication({
          id: `app_${crypto.randomBytes(4).toString('hex')}`,
          jobId: job.id,
          jobTitle: job.title,
          company: job.company,
          studentId: req.user.id,
          recruiterId: job.recruiterId,
          type: 'auto_matched',
          status: 'applied',
          matchScore,
          note: `Auto-matched (${matchScore}% match, verified ${req.user.publicSkillScore} XP)`
        });
        created.push(app);
      }
    }

    res.json({ appliedCount: created.length, applications: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle saved job
router.post('/jobs/:id/save', requireAuth, async (req, res) => {
  try {
    const job = await findJobById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const existing = await getApplications({ studentId: req.user.id, jobId: job.id });
    const saved = existing.find((a) => a.status === 'saved');

    if (saved) {
      await deleteApplicationByMatch(req.user.id, job.id, 'saved');
      return res.json({ saved: false });
    }

    await upsertApplication({
      id: `app_${crypto.randomBytes(4).toString('hex')}`,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      studentId: req.user.id,
      recruiterId: job.recruiterId,
      type: 'applied',
      status: 'saved',
      matchScore: calculateJobMatch(req.user, job).matchScore,
      note: ''
    });

    res.json({ saved: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student responds to an HR invite
router.post('/applications/:id/respond', requireAuth, async (req, res) => {
  try {
    const { action } = req.body; // 'accept' | 'decline'
    const status = action === 'accept' ? 'interview_scheduled' : 'rejected';
    const updated = await updateApplicationById(req.params.id, { status });
    if (!updated) return res.status(404).json({ error: 'Invite not found' });
    res.json({ application: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR Recruiter Pipeline
router.get('/recruiter/pipeline', requireAuth, requireRecruiter, async (req, res) => {
  try {
    const allJobs = await getAllJobs();
    const myJobs = allJobs.filter((j) => j.recruiterId === req.user.id);
    const myJobIds = new Set(myJobs.map((j) => j.id));

    const allApps = await getApplications();
    const relevantApps = allApps.filter(
      (a) => a.status !== 'saved' && (a.recruiterId === req.user.id || (a.jobId && myJobIds.has(a.jobId)))
    );

    const enrichedPipeline = await Promise.all(
      relevantApps.map(async (app) => {
        const student = await findUserById(app.studentId);
        return {
          ...app,
          student: student ? sanitizeUser(student) : null
        };
      })
    );

    res.json({
      jobs: myJobs,
      pipeline: enrichedPipeline
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR Recruiter shortlists or sends an interview invite to a candidate
router.post('/recruiter/invite', requireAuth, requireRecruiter, async (req, res) => {
  try {
    const { studentId, jobId, status = 'interview_invited', note = '' } = req.body;
    if (!studentId) return res.status(400).json({ error: 'studentId is required' });

    const student = await findUserById(studentId);
    if (!student) return res.status(404).json({ error: 'Candidate not found' });

    const job = jobId ? await findJobById(jobId) : null;
    const matchScore = job ? calculateJobMatch(student, job).matchScore : 90;

    const app = await upsertApplication({
      id: `inv_${crypto.randomBytes(4).toString('hex')}`,
      jobId: job ? job.id : null,
      jobTitle: job ? job.title : `Direct Engineering Invite — ${req.user.companyName || 'Hiring Team'}`,
      company: job ? job.company : req.user.companyName || 'Hiring Partner',
      studentId: student.id,
      recruiterId: req.user.id,
      type: 'hr_invite',
      status,
      matchScore,
      note:
        note ||
        `Shortlisted from India Ranklist (#${student.indiaRank || student.globalRank || '-'}) by ${req.user.name}.`
    });

    res.status(201).json({ application: app });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR updates candidate pipeline status
router.patch('/recruiter/applications/:id', requireAuth, requireRecruiter, async (req, res) => {
  try {
    const { status, note } = req.body;
    const patch = {};
    if (status) patch.status = status;
    if (note !== undefined) patch.note = note;
    const updated = await updateApplicationById(req.params.id, patch);
    if (!updated) return res.status(404).json({ error: 'Pipeline entry not found' });
    res.json({ application: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
