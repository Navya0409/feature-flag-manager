import { Groq } from 'groq-sdk';

let groq = null;

const getGroqClient = () => {
  if (!groq) {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groq;
};

const chat = async (systemPrompt, userPrompt, maxTokens = 1024) => {
  const client = getGroqClient();
  const completion = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });
  return completion.choices[0]?.message?.content || '';
};

export const suggestFlagNames = async (description) => {
  try {
    const content = await chat(
      'You are a senior engineer. Respond ONLY with a JSON array of 3 feature flag key suggestions in kebab-case, no explanation, no markdown.',
      `Suggest feature flag keys for: ${description}`,
      256
    );
    const clean = content.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (error) {
  console.error('Groq suggestFlagNames FULL error:', error);
  return ['feature-flag-one', 'feature-flag-two', 'feature-flag-three'];
}
};

export const analyzeStaleFlagsCandidates = async (flags) => {
  try {
    const flagsSummary = flags
      .map(
        (f) =>
          `${f.key}: ${f.name} (enabled: ${f.enabled}, env: ${f.environment}, created: ${new Date(f.createdAt).toISOString().split('T')[0]})`
      )
      .join('\n');

    const content = await chat(
      'You are a DevOps engineer reviewing feature flags for cleanup. Return ONLY a JSON array of { key, reason, recommendation } objects. No markdown, no explanation.',
      `Here are our feature flags:\n${flagsSummary}\n\nIdentify stale or risky flags.`
    );
    const clean = content.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (error) {
    console.error('Groq analyzeStaleFlagsCandidates error:', error.message);
    return [];
  }
};

export const analyzeImpact = async (flagKey, action, description, currentRules) => {
  const rulesString = JSON.stringify(currentRules || []);
  try {
    const content = await chat(
      'You are a senior release engineer doing pre-flight checks. Return ONLY valid JSON with: { affectedUserEstimate: number, touchedEndpoints: string[], rollbackPlan: string, riskLevel: "low"|"medium"|"high", reasoning: string }. No markdown.',
      `Flag key: ${flagKey}. Action: ${action}. Description: ${description || 'No description'}. Current rules: ${rulesString}.`
    );
    const clean = content.replace(/```json|```/g, '').trim();
const match = clean.match(/\[.*\]/s);
return match ? JSON.parse(match[0]) : JSON.parse(clean);
  } catch (error) {
    console.error('Groq analyzeImpact error:', error.message);
    return {
      affectedUserEstimate: 0,
      touchedEndpoints: [],
      rollbackPlan: 'Disable the flag immediately',
      riskLevel: 'medium',
      reasoning: 'Impact analysis unavailable',
    };
  }
};