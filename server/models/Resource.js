const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  url: {
    type: String,
    required: [true, 'URL is required'],
    validate: {
      validator: function(v) {
        return /^https?:\/\//.test(v);
      },
      message: props => `${props.value} is not a valid URL!`
    }
  },
  snippet: {
    type: String,
    required: [true, 'Snippet is required']
  },
  source: {
    type: String,
    required: [true, 'Source is required'],
    enum: {
      values: ['YouTube', 'Medium', 'GeeksforGeeks', 'LeetCode', 'HackerRank', 'Other'],
      message: '{VALUE} is not a valid source'
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  recommendedFor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  estTimeMin: {
    type: Number,
    min: [1, 'Estimated time must be at least 1 minute'],
    required: [true, 'Estimated time is required']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  metadata: {
    type: Map,
    of: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
resourceSchema.index({ title: 'text', snippet: 'text', tags: 'text' });
resourceSchema.index({ source: 1, 'tags': 1 });

// Virtual for resource URL
resourceSchema.virtual('resourceUrl').get(function() {
  return `/api/resources/${this._id}`;
});

// Static method to find resources by tags
resourceSchema.statics.findByTags = function(tags) {
  return this.find({ tags: { $in: tags } });
};

// Instance method to check if resource is recommended for user
resourceSchema.methods.isRecommendedFor = function(userId) {
  return this.recommendedFor.includes(userId);
};
resourceSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Resource', resourceSchema);
