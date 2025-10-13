const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  profile: {
    phone: String,
    college: String,
    branch: String,
    graduationYear: Number,
    skills: [String],
    experience: String,
    targetRole: String
  },
  resume: {
    filename: String,
    uploadDate: Date,
    parsedContent: String,
    analysis: {
      strengths: [String],
      weaknesses: [String],
      suggestions: [String],
      score: Number
    }
  },
  progress: {
    completedModules: [String],
    currentPlan: {
      type: String,
      enum: ['7-day', '15-day', '30-day'],
      default: '7-day'
    },
    planStartDate: Date,
    tasksCompleted: Number,
    totalTasks: Number,
    streak: {
      type: Number,
      default: 0
    },
    lastActivity: Date
  },
  savedResources: [{
    title: String,
    url: String,
    source: String,
    category: String,
    savedAt: {
      type: Date,
      default: Date.now
    }
  }],
  notifications: [{
    title: String,
    message: String,
    type: {
      type: String,
      enum: ['challenge', 'reminder', 'achievement', 'update']
    },
    read: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  questionsHistory: [{
    companyName: String,
    jobRole: String,
    jobDescription: String,
    questions: [{
      question: String,
      type: String,
      category: String,
      difficulty: String,
      hints: [String],
      expectedApproach: String,
      tags: [String]
    }],
    generatedAt: {
      type: Date,
      default: Date.now
    },
    totalQuestions: Number
  }]
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

module.exports = mongoose.model('User', userSchema);
