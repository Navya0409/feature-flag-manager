import mongoose from 'mongoose';

const featureFlagSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/,
  },
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  enabled: {
    type: Boolean,
    default: false,
  },
  environment: {
    type: String,
    enum: ['development', 'staging', 'production'],
    default: 'development',
  },
  targetingRules: [
    {
      type: {
        type: String,
        enum: ['percentage', 'userIds'],
      },
      value: mongoose.Schema.Types.Mixed,
    },
  ],
  tags: [String],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  lastModifiedAt: {
    type: Date,
    default: Date.now,
  },
  staleAfterDays: {
    type: Number,
    default: 30,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const FeatureFlag = mongoose.model('FeatureFlag', featureFlagSchema);
