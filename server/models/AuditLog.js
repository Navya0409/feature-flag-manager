import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  flagId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FeatureFlag',
  },
  flagKey: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    enum: ['created', 'updated', 'toggled', 'deleted', 'rule_changed'],
    required: true,
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  previousValue: mongoose.Schema.Types.Mixed,
  newValue: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
