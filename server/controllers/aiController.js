import { z } from 'zod';
import { FeatureFlag } from '../models/FeatureFlag.js';
import { ImpactAnalysis } from '../models/ImpactAnalysis.js';
import {
  suggestFlagNames,
  analyzeStaleFlagsCandidates,
  analyzeImpact,
} from '../services/aiService.js';

const suggestNameSchema = z.object({
  description: z.string().min(10),
});

const impactSchema = z.object({
  flagKey: z.string(),
  action: z.enum(['enable', 'disable']),
});

export const suggestFlagName = async (req, res, next) => {
  try {
    const body = suggestNameSchema.parse(req.body);
    const suggestions = await suggestFlagNames(body.description);

    res.json({ success: true, data: { suggestions } });
  } catch (error) {
    next(error);
  }
};

export const analyzeStaleFlags = async (req, res, next) => {
  try {
    const flags = await FeatureFlag.find({});
    const staleFlagCandidates = await analyzeStaleFlagsCandidates(flags);

    res.json({ success: true, data: { staleFlagCandidates } });
  } catch (error) {
    next(error);
  }
};

export const analyzeImpactAction = async (req, res, next) => {
  try {
    const body = impactSchema.parse(req.body);
    const flag = await FeatureFlag.findOne({ key: body.flagKey });

    if (!flag) {
      return res.status(404).json({ success: false, error: 'Flag not found' });
    }

    const impact = await analyzeImpact(
      flag.key,
      body.action,
      flag.description,
      flag.targetingRules,
    );

    const analysis = new ImpactAnalysis({
      flagId: flag._id,
      flagKey: flag.key,
      affectedUserEstimate: impact.affectedUserEstimate || 0,
      touchedEndpoints: impact.touchedEndpoints || [],
      rollbackPlan: impact.rollbackPlan || 'Not specified',
      riskLevel: impact.riskLevel || 'medium',
      reasoning: impact.reasoning || 'Analysis performed',
      createdBy: req.user?.id || null,
    });

    await analysis.save();

    res.json({
      success: true,
      data: {
        analysis: {
          affectedUserEstimate: impact.affectedUserEstimate || 0,
          touchedEndpoints: impact.touchedEndpoints || [],
          rollbackPlan: impact.rollbackPlan || 'Not specified',
          riskLevel: impact.riskLevel || 'medium',
          reasoning: impact.reasoning || 'Analysis performed',
        },
        saved: true,
      },
    });
  } catch (error) {
    next(error);
  }
};
