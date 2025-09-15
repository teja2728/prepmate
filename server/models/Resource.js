const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  url: {
    type: String,
    required: true
  },
  description: String,
  source: {
    type: String,
    enum: ['w3schools', 'geeksforgeeks', 'youtube', 'medium', 'glassdoor', 'interviewbit', 'other'],
    required: true
  },
  category: {
    type: String,
    enum: ['tutorial', 'article', 'video', 'practice', 'interview', 'documentation'],
    required: true
  },
  skills: [String],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  tags: [String],
  scrapedAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better search performance
resourceSchema.index({ skills: 1, category: 1, source: 1 });
resourceSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Resource', resourceSchema);
