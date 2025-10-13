const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  filename: {
    type: String,
    required: [true, 'Filename is required']
  },
  originalName: {
    type: String,
    required: [true, 'Original filename is required']
  },
  mimeType: {
    type: String,
    required: [true, 'MIME type is required']
  },
  size: {
    type: Number,
    required: [true, 'File size is required']
  },
  gridFsId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'GridFS file ID is required']
  },
  parsed: {
    summary: {
      type: String,
      trim: true
    },
    skills: [{
      name: String,
      level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert']
      },
      yearsOfExperience: Number
    }],
    experience: [{
      title: String,
      company: String,
      startDate: Date,
      endDate: Date,
      current: Boolean,
      description: String
    }],
    education: [{
      degree: String,
      institution: String,
      fieldOfStudy: String,
      startYear: Number,
      endYear: Number,
      gpa: Number
    }],
    projects: [{
      name: String,
      description: String,
      technologies: [String],
      url: String
    }],
    certifications: [{
      name: String,
      issuer: String,
      date: Date,
      url: String
    }]
  },
  analysis: {
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    lastAnalyzed: Date
  },
  isActive: {
    type: Boolean,
    default: true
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
resumeSchema.index({ userId: 1, isActive: 1 });
resumeSchema.index({ 'parsed.skills.name': 'text', 'parsed.summary': 'text' });

// Virtual for download URL
resumeSchema.virtual('downloadUrl').get(function() {
  return `/api/resume/download/${this._id}`;
});

// Virtual for preview URL (if applicable)
resumeSchema.virtual('previewUrl').get(function() {
  return `/api/resume/preview/${this._id}`;
});

// Method to set as inactive (soft delete)
resumeSchema.methods.softDelete = async function() {
  this.isActive = false;
  return this.save();
};

// Static method to find active resume for user
resumeSchema.statics.findActiveResume = async function(userId) {
  return this.findOne({ userId, isActive: true });
};

// Pre-save hook to ensure only one active resume per user
resumeSchema.pre('save', async function(next) {
  if (this.isActive && this.isNew) {
    await this.constructor.updateMany(
      { userId: this.userId, _id: { $ne: this._id } },
      { $set: { isActive: false } }
    );
  }
  next();
});

module.exports = mongoose.model('Resume', resumeSchema);
