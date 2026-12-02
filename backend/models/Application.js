const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  jobId: String,
  jobTitle: String,
  company: String,
  studentId: { type: String, required: true },
  recruiterId: String,
  type: { type: String, enum: ['applied', 'auto_matched', 'hr_invite'], default: 'applied' },
  status: {
    type: String,
    enum: ['saved', 'applied', 'shortlisted', 'interview_invited', 'interview_scheduled', 'rejected', 'hired'],
    default: 'applied'
  },
  matchScore: { type: Number, default: 0 },
  note: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Application', applicationSchema);
