/**
 * Feature Flag Manager - Client SDK
 *
 * A lightweight, dependency-free JavaScript SDK for evaluating feature flags.
 *
 * Usage Example:
 * ──────────────
 * import { FlagClient } from './flagClient.js';
 *
 * const client = new FlagClient({
 *   baseUrl: 'https://flags.example.com',
 *   apiKey: 'your-api-key'
 * });
 *
 * // Check if flag is enabled
 * const enabled = await client.isEnabled('dark-mode-v2', 'user-123');
 * if (enabled) {
 *   enableDarkMode();
 * }
 *
 * // Get detailed flag info
 * const flag = await client.getFlag('new-dashboard', 'user-456');
 * console.log(flag); // { enabled: true, reason: 'percentage_match' }
 */

class FlagClient {
  constructor({ baseUrl, apiKey }) {
    if (!baseUrl) {
      throw new Error('baseUrl is required');
    }
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
  }

  async isEnabled(flagKey, userId = null) {
    try {
      const result = await this.getFlag(flagKey, userId);
      return result.enabled;
    } catch (error) {
      console.error(`Failed to evaluate flag ${flagKey}:`, error);
      return false;
    }
  }

  async getFlag(flagKey, userId = null) {
    try {
      const url = new URL(`${this.baseUrl}/api/v1/sdk/evaluate/${flagKey}`);

      if (userId) {
        url.searchParams.append('userId', userId);
      }

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      return data.data;
    } catch (error) {
      console.error(`Error evaluating flag ${flagKey}:`, error);
      throw error;
    }
  }
}

export { FlagClient };
