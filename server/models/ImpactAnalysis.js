import mongoose from 'mongoose';

const impactAnalysisSchema = new mongoose.Schema({
  flagId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FeatureFlag',
    required: true,
  },
  flagKey: {
    type: String,
    required: true,
  },
  affectedUserEstimate: {
    type: Number,
    required: true,
  },
  touchedEndpoints: [String],
  rollbackPlan: String,
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true,
  },
  reasoning: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const ImpactAnalysis = mongoose.model('ImpactAnalysis', impactAnalysisSchema);
