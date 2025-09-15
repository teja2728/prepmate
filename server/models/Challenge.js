const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['coding', 'aptitude', 'hr', 'technical', 'behavioral'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  question: {
    type: String,
    required: true
  },
  options: [String], // For MCQ type questions
  correctAnswer: String,
  explanation: String,
  hints: [String],
  skills: [String],
  timeLimit: {
    type: Number, // in minutes
    default: 30
  },
  points: {
    type: Number,
    default: 10
  },
  date: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  completedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    completedAt: Date,
    score: Number,
    timeTaken: Number // in minutes
  }]
}, {
  timestamps: true
});

// Index for better performance
challengeSchema.index({ date: -1, type: 1, isActive: 1 });

module.exports = mongoose.model('Challenge', challengeSchema);
