import React, { useState } from 'react';
import { ToggleSwitch } from './ToggleSwitch.jsx';
import { ImpactModal } from './ImpactModal.jsx';
import { useQueryClient } from '@tanstack/react-query';
import { flagsAPI } from '../api/client.js';
import { useAuthStore } from '../store/authStore.js';

const ENV_COLORS = {
  production: 'bg-red-950 text-red-400 border border-red-800',
  staging: 'bg-yellow-950 text-yellow-400 border border-yellow-800',
  development: 'bg-green-950 text-green-400 border border-green-800',
};

export const FlagTable = ({ flags, isLoading }) => {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [impactFlag, setImpactFlag] = useState(null);
  const [impactAction, setImpactAction] = useState(null);
  const [toggling, setToggling] = useState(false);

  const canToggle = user?.role === 'admin' || user?.role === 'developer';

  const handleToggleClick = (flag) => {
    if (!canToggle) return;
    setImpactFlag(flag);
    setImpactAction(flag.enabled ? 'disable' : 'enable');
  };

  const handleConfirmToggle = async () => {
    setToggling(true);
    try {
      await flagsAPI.toggle(impactFlag.key);
      queryClient.invalidateQueries({ queryKey: ['flags'] });
      setImpactFlag(null);
    } catch (error) {
      console.error('Failed to toggle flag', error);
    } finally {
      setToggling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
        <div className="text-gray-500 text-sm">Loading flags...</div>
      </div>
    );
  }

  if (!flags.length) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
        <p className="text-gray-400 font-medium">No flags found</p>
        <p className="text-gray-600 text-sm mt-1">Create your first feature flag to get started</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Key</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Environment</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tags</th>
              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Toggle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {flags.map((flag) => (
              <tr key={flag._id} className="hover:bg-gray-800/50 transition-colors">
                <td className="px-6 py-4">
                  <a href={`/flags/${flag.key}`} className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition">
                    {flag.name}
                  </a>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-mono text-gray-400 bg-gray-800 px-2 py-1 rounded">{flag.key}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${ENV_COLORS[flag.environment] || 'bg-gray-800 text-gray-400'}`}>
                    {flag.environment}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    flag.enabled
                      ? 'bg-green-950 text-green-400 border border-green-800'
                      : 'bg-gray-800 text-gray-500 border border-gray-700'
                  }`}>
                    {flag.enabled ? '● Enabled' : '○ Disabled'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {flag.tags?.length > 0 ? (
                    <div className="flex gap-1 flex-wrap">
                      {flag.tags.map((tag) => (
                        <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-400 border border-indigo-800">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-700">—</span>
                  )}
                </td>
                <td className="px-6 py-4 text-center">
                  <ToggleSwitch
                    enabled={flag.enabled}
                    onChange={() => handleToggleClick(flag)}
                    disabled={!canToggle}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {impactFlag && (
        <ImpactModal
          flag={impactFlag}
          action={impactAction}
          onConfirm={handleConfirmToggle}
          onCancel={() => setImpactFlag(null)}
          isLoading={toggling}
        />
      )}
    </>
  );
};