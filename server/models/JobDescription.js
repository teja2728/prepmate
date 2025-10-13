const mongoose = require('mongoose');

const jobDescriptionSchema = new mongoose.Schema({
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
  extracted: {
    jobTitle: {
      type: String,
      trim: true
    },
    company: {
      type: String,
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'temporary']
    },
    experienceLevel: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'lead', 'executive']
    },
    salaryRange: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'USD'
      },
      period: {
        type: String,
        enum: ['hourly', 'monthly', 'yearly'],
        default: 'yearly'
      }
    },
    skills: [{
      name: String,
      required: Boolean,
      experience: String
    }],
    responsibilities: [String],
    qualifications: [String],
    benefits: [String],
    education: [{
      degree: String,
      field: String,
      required: Boolean
    }],
    applicationDeadline: Date
  },
  analysis: {
    missingSkills: [{
      skill: String,
      importance: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      resources: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource'
      }]
    }],
    compatibilityScore: {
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
jobDescriptionSchema.index({ userId: 1, isActive: 1 });
jobDescriptionSchema.index({ 'extracted.skills.name': 'text', 'extracted.jobTitle': 'text' });

// Virtual for download URL
jobDescriptionSchema.virtual('downloadUrl').get(function() {
  return `/api/jd/download/${this._id}`;
});

// Method to set as inactive (soft delete)
jobDescriptionSchema.methods.softDelete = async function() {
  this.isActive = false;
  return this.save();
};

// Static method to find active JD for user
jobDescriptionSchema.statics.findActiveJD = async function(userId) {
  return this.findOne({ userId, isActive: true });
};

// Pre-save hook to ensure only one active JD per user
jobDescriptionSchema.pre('save', async function(next) {
  if (this.isActive && this.isNew) {
    await this.constructor.updateMany(
      { userId: this.userId, _id: { $ne: this._id } },
      { $set: { isActive: false } }
    );
  }
  next();
});

module.exports = mongoose.model('JobDescription', jobDescriptionSchema);
