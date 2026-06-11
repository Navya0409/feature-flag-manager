import { z } from 'zod';
import { FeatureFlag } from '../models/FeatureFlag.js';
import { AuditLog } from '../models/AuditLog.js';
import { getClientIp } from '../middleware/clientIp.js';

const createFlagSchema = z.object({
  key: z.string().regex(/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/),
  name: z.string().min(1),
  description: z.string().optional(),
  environment: z.enum(['development', 'staging', 'production']).optional(),
  tags: z.array(z.string()).optional(),
});

const updateFlagSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

const updateRulesSchema = z.object({
  targetingRules: z.array(
    z.object({
      type: z.enum(['percentage', 'userIds']),
      value: z.union([z.number(), z.array(z.string())]),
    }),
  ),
});

export const listFlags = async (req, res, next) => {
  try {
    const { environment, tag, status } = req.query;
    const filter = {};

    if (environment) filter.environment = environment;
    if (tag) filter.tags = tag;
    if (status === 'enabled') filter.enabled = true;
    if (status === 'disabled') filter.enabled = false;

    const flags = await FeatureFlag.find(filter)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: flags });
  } catch (error) {
    next(error);
  }
};

export const createFlag = async (req, res, next) => {
  try {
    const body = createFlagSchema.parse(req.body);

    const existing = await FeatureFlag.findOne({ key: body.key });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Flag key already exists' });
    }

    const flag = new FeatureFlag({
      key: body.key,
      name: body.name,
      description: body.description || '',
      environment: body.environment || 'development',
      tags: body.tags || [],
      createdBy: req.user.id,
      updatedBy: req.user.id,
    });

    await flag.save();

    const audit = new AuditLog({
      flagId: flag._id,
      flagKey: flag.key,
      action: 'created',
      changedBy: req.user.id,
      newValue: flag.toObject(),
      ipAddress: getClientIp(req),
    });

    await audit.save();
    await flag.populate('createdBy', 'name email');

    res.status(201).json({ success: true, data: flag });
  } catch (error) {
    next(error);
  }
};

export const getFlag = async (req, res, next) => {
  try {
    const flag = await FeatureFlag.findOne({ key: req.params.key })
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!flag) {
      return res.status(404).json({ success: false, error: 'Flag not found' });
    }

    res.json({ success: true, data: flag });
  } catch (error) {
    next(error);
  }
};

export const updateFlag = async (req, res, next) => {
  try {
    const body = updateFlagSchema.parse(req.body);
    const flag = await FeatureFlag.findOne({ key: req.params.key });

    if (!flag) {
      return res.status(404).json({ success: false, error: 'Flag not found' });
    }

    const previousValue = flag.toObject();
    Object.assign(flag, body);
    flag.updatedBy = req.user.id;
    flag.lastModifiedAt = new Date();

    await flag.save();

    const audit = new AuditLog({
      flagId: flag._id,
      flagKey: flag.key,
      action: 'updated',
      changedBy: req.user.id,
      previousValue,
      newValue: flag.toObject(),
      ipAddress: getClientIp(req),
    });

    await audit.save();

    // Refetch with populated references
    const updatedFlag = await FeatureFlag.findById(flag._id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    res.json({ success: true, data: updatedFlag });
  } catch (error) {
    next(error);
  }
};

export const deleteFlag = async (req, res, next) => {
  try {
    const flag = await FeatureFlag.findOne({ key: req.params.key });

    if (!flag) {
      return res.status(404).json({ success: false, error: 'Flag not found' });
    }

    const previousValue = flag.toObject();
    await FeatureFlag.deleteOne({ _id: flag._id });

    const audit = new AuditLog({
      flagId: flag._id,
      flagKey: flag.key,
      action: 'deleted',
      changedBy: req.user.id,
      previousValue,
      ipAddress: getClientIp(req),
    });

    await audit.save();

    res.json({ success: true, data: { message: 'Flag deleted' } });
  } catch (error) {
    next(error);
  }
};

export const toggleFlag = async (req, res, next) => {
  try {
    const flag = await FeatureFlag.findOne({ key: req.params.key });

    if (!flag) {
      return res.status(404).json({ success: false, error: 'Flag not found' });
    }

    const previousValue = flag.toObject();
    flag.enabled = !flag.enabled;
    flag.updatedBy = req.user.id;
    flag.lastModifiedAt = new Date();

    await flag.save();

    const audit = new AuditLog({
      flagId: flag._id,
      flagKey: flag.key,
      action: 'toggled',
      changedBy: req.user.id,
      previousValue,
      newValue: flag.toObject(),
      ipAddress: getClientIp(req),
    });

    await audit.save();

    // Refetch with populated references
    const updatedFlag = await FeatureFlag.findById(flag._id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    res.json({ success: true, data: updatedFlag });
  } catch (error) {
    next(error);
  }
};

export const updateRules = async (req, res, next) => {
  try {
    const body = updateRulesSchema.parse(req.body);
    const flag = await FeatureFlag.findOne({ key: req.params.key });

    if (!flag) {
      return res.status(404).json({ success: false, error: 'Flag not found' });
    }

    const previousValue = flag.toObject();
    flag.targetingRules = body.targetingRules;
    flag.updatedBy = req.user.id;
    flag.lastModifiedAt = new Date();

    await flag.save();

    const audit = new AuditLog({
      flagId: flag._id,
      flagKey: flag.key,
      action: 'rule_changed',
      changedBy: req.user.id,
      previousValue,
      newValue: flag.toObject(),
      ipAddress: getClientIp(req),
    });

    await audit.save();

    // Refetch with populated references
    const updatedFlag = await FeatureFlag.findById(flag._id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    res.json({ success: true, data: updatedFlag });
  } catch (error) {
    next(error);
  }
};
