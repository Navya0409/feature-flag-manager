// Example usage of the Feature Flag Manager SDK

import { FlagClient } from './flagClient.js';

// Initialize the flag client
const flags = new FlagClient({
  baseUrl: 'http://localhost:5000',
  // apiKey: 'your-api-key', // Optional for public SDK endpoint
});

// Example 1: Simple flag check
async function checkDarkMode() {
  const isDarkModeEnabled = await flags.isEnabled('dark-mode-v2', 'user-123');
  
  if (isDarkModeEnabled) {
    document.body.classList.add('dark-mode');
  }
}

// Example 2: Get detailed flag information
async function getNewDashboardInfo() {
  const flag = await flags.getFlag('new-dashboard', 'user-456');
  
  console.log('Flag Info:', flag);
  // Output: { enabled: true, reason: 'user_targeted' }
  
  if (flag.enabled) {
    switch (flag.reason) {
      case 'user_targeted':
        console.log('User is in the target list');
        break;
      case 'percentage_match':
        console.log('User matches percentage rollout');
        break;
      case 'no_rules':
        console.log('Flag enabled for all users');
        break;
      default:
        console.log('Flag evaluation:', flag.reason);
    }
  }
}

// Example 3: Conditional rendering in React (conceptual)
// function MyComponent() {
//   const [featureEnabled, setFeatureEnabled] = useState(false);
//
//   useEffect(() => {
//     flags.isEnabled('advanced-analytics', userId).then(setFeatureEnabled);
//   }, [userId]);
//
//   return (
//     <>
//       {featureEnabled && <AdvancedAnalytics />}
//       <StandardUI />
//     </>
//   );
// }

// Example 4: Error handling
async function safelyCheckFlag(flagKey, userId) {
  try {
    const enabled = await flags.isEnabled(flagKey, userId);
    return enabled;
  } catch (error) {
    console.error(`Failed to check flag ${flagKey}:`, error);
    // Gracefully fall back to default behavior
    return false;
  }
}

// Example 5: Feature branching in application logic
async function initializeFeatures(userId) {
  const [darkMode, newDash, analytics] = await Promise.all([
    flags.isEnabled('dark-mode-v2', userId),
    flags.isEnabled('new-dashboard', userId),
    flags.isEnabled('advanced-analytics', userId),
  ]);

  return {
    darkMode,
    newDash,
    analytics,
  };
}

// Run examples
(async () => {
  console.log('Feature Flag Manager SDK Examples\n');
  
  try {
    await checkDarkMode();
    await getNewDashboardInfo();
    
    const features = await initializeFeatures('demo-user');
    console.log('Initialized features:', features);
  } catch (error) {
    console.error('Example failed:', error);
  }
})();
