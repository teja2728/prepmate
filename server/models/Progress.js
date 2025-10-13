const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resource',
    required: [true, 'Resource ID is required']
  },
  completed: {
    type: Boolean,
    default: false
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  timeSpent: {
    type: Number, // in minutes
    default: 0
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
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

// Compound index to ensure one progress entry per user per resource
progressSchema.index({ userId: 1, resourceId: 1 }, { unique: true });

// Virtual for resource details
progressSchema.virtual('resource', {
  ref: 'Resource',
  localField: 'resourceId',
  foreignField: '_id',
  justOne: true
});

// Static method to get or create progress
dprogressSchema.statics.findOrCreate = async function(userId, resourceId) {
  let progress = await this.findOne({ userId, resourceId });
  
  if (!progress) {
    progress = await this.create({ userId, resourceId });
  }
  
  return progress;
};

// Method to mark as completed
progressSchema.methods.markCompleted = async function(timeSpent, notes, rating) {
  this.completed = true;
  this.completedAt = new Date();
  
  if (timeSpent) this.timeSpent = timeSpent;
  if (notes) this.notes = notes;
  if (rating) this.rating = rating;
  
  return this.save();
};

// Pre-save hook to update timestamps
progressSchema.pre('save', function(next) {
  if (this.isModified('completed') && this.completed && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Progress', progressSchema);
