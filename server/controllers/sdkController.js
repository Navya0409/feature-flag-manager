import { FeatureFlag } from '../models/FeatureFlag.js';
import { evaluateFlag } from '../services/flagEvaluator.js';

export const evaluateFlagSdk = async (req, res, next) => {
  try {
    const { flagKey } = req.params;
    const { userId } = req.query;

    const flag = await FeatureFlag.findOne({ key: flagKey });

    if (!flag) {
      return res.status(404).json({ success: false, error: 'Flag not found' });
    }

    const result = evaluateFlag(flag, userId || null);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
