import crypto from 'crypto';

export const evaluateFlag = (flag, userId = null) => {
  // Flag is disabled - return false immediately
  if (!flag.enabled) {
    return { enabled: false, reason: 'disabled' };
  }

  // No targeting rules - if enabled, return true
  if (!flag.targetingRules || flag.targetingRules.length === 0) {
    return { enabled: true, reason: 'no_rules' };
  }

  // Check userIds rule first (higher priority)
  const userIdsRule = flag.targetingRules.find((r) => r.type === 'userIds');
  if (userIdsRule && userId && userIdsRule.value.includes(userId)) {
    return { enabled: true, reason: 'user_targeted' };
  }

  // Check percentage rule
  const percentageRule = flag.targetingRules.find((r) => r.type === 'percentage');
  if (percentageRule) {
    const identifier = userId || 'anonymous';
    const hash = crypto
      .createHash('md5')
      .update(identifier + flag.key)
      .digest('hex');
    const hashValue = parseInt(hash.substring(0, 8), 16) % 100;

    if (hashValue < percentageRule.value) {
      return { enabled: true, reason: 'percentage_match' };
    }
  }

  return { enabled: false, reason: 'targeting_mismatch' };
};
