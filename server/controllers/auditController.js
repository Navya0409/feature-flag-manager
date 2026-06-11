import { AuditLog } from '../models/AuditLog.js';

export const getFlagAudit = async (req, res, next) => {
  try {
    const audit = await AuditLog.find({ flagKey: req.params.key })
      .populate('changedBy', 'name email')
      .sort({ timestamp: -1 });

    res.json({ success: true, data: audit });
  } catch (error) {
    next(error);
  }
};

export const getGlobalAudit = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const skip = parseInt(req.query.skip) || 0;

    const audit = await AuditLog.find()
      .populate('flagId', 'key name')
      .populate('changedBy', 'name email')
      .sort({ timestamp: -1 })
      .limit(limit)
      .skip(skip);

    const total = await AuditLog.countDocuments();

    res.json({ success: true, data: audit, pagination: { total, limit, skip } });
  } catch (error) {
    next(error);
  }
};
