const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  recruiterId: String,
  title: { type: String, required: true },
  company: { type: String, required: true },
  experience: String,
  salary: String,
  location: String,
  workMode: { type: String, enum: ['Remote', 'Hybrid', 'Office'], default: 'Hybrid' },
  department: String,
  description: String,
  postedAt: String,
  tags: [String],
  reviews: { type: Number, default: 0 },
  rating: { type: Number, default: 4.2 },
  requiredXP: { type: Number, default: 1000 },
  minSolvedLeetcode: { type: Number, default: 0 },
  preferredGraduationYears: [String],
  isAutoMatchEnabled: { type: Boolean, default: true },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);
