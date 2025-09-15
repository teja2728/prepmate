const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['technical', 'behavioral', 'hr', 'coding', 'aptitude'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['frontend', 'backend', 'fullstack', 'data-science', 'devops', 'mobile', 'general'],
    required: true
  },
  skills: [String],
  answer: String,
  hints: [String],
  source: {
    type: String,
    enum: ['glassdoor', 'medium', 'interviewbit', 'leetcode', 'manual'],
    required: true
  },
  sourceUrl: String,
  experienceLevel: {
    type: String,
    enum: ['fresher', '1-3years', '3-5years', '5+years'],
    default: 'fresher'
  },
  tags: [String],
  upvotes: {
    type: Number,
    default: 0
  },
  scrapedAt: {
    type: Date,
    default: Date.now
  },
  isVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for better search performance
questionSchema.index({ company: 1, role: 1, type: 1 });
questionSchema.index({ skills: 1, category: 1 });
questionSchema.index({ question: 'text', answer: 'text' });

module.exports = mongoose.model('Question', questionSchema);
