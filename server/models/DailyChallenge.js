const mongoose = require('mongoose');

const dailyChallengeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  challengeText: {
    type: String,
    required: [true, 'Challenge text is required'],
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Challenge type is required'],
    enum: {
      values: ['coding', 'theory', 'behavioral', 'system-design'],
      message: '{VALUE} is not a valid challenge type'
    }
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty is required'],
    enum: ['easy', 'medium', 'hard']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date
  },
  expiresAt: {
    type: Date,
    required: [true, 'Expiration date is required']
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
dailyChallengeSchema.index({ userId: 1, expiresAt: 1 });
dailyChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Check if challenge is expired
dailyChallengeSchema.virtual('isExpired').get(function() {
  return new Date() > this.expiresAt;
});

// Static method to get active challenge for user
dailyChallengeSchema.statics.findActiveChallenge = async function(userId) {
  return this.findOne({
    userId,
    expiresAt: { $gt: new Date() },
    completed: false
  });
};

// Method to mark challenge as completed
dailyChallengeSchema.methods.markCompleted = async function() {
  if (this.completed) return this;
  
  this.completed = true;
  this.completedAt = new Date();
  return this.save();
};

// Pre-save hook to ensure expiresAt is in the future
dailyChallengeSchema.pre('save', function(next) {
  if (this.isNew && this.expiresAt <= new Date()) {
    throw new Error('Expiration date must be in the future');
  }
  next();
});

module.exports = mongoose.model('DailyChallenge', dailyChallengeSchema);
