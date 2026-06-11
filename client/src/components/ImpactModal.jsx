import React, { useState } from 'react';
import { aiAPI } from '../api/client.js';

const RISK_STYLES = {
  low: 'bg-green-950 text-green-400 border border-green-800',
  medium: 'bg-yellow-950 text-yellow-400 border border-yellow-800',
  high: 'bg-red-950 text-red-400 border border-red-800',
};

export const ImpactModal = ({ flag, action, onConfirm, onCancel, isLoading = false }) => {
  const [impact, setImpact] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(true);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    const loadImpact = async () => {
      try {
        const res = await aiAPI.analyzeImpact(flag.key, action);
        setImpact(res.data.data.analysis);
      } catch {
        setError('Failed to analyze impact');
      } finally {
        setAnalysisLoading(false);
      }
    };
    loadImpact();
  }, [flag.key, action]);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">Pre-flight Impact Check</h2>
              <p className="text-gray-400 text-sm mt-1">
                <span className="font-mono text-indigo-400">{flag.key}</span>
                {' → '}
                <span className={action === 'enable' ? 'text-green-400' : 'text-red-400'}>
                  {action.toUpperCase()}
                </span>
              </p>
            </div>
            <button onClick={onCancel} className="text-gray-600 hover:text-gray-400 text-xl">✕</button>
          </div>

          {analysisLoading ? (
            <div className="text-center py-12">
              <div className="text-2xl mb-3 animate-pulse">🤖</div>
              <p className="text-gray-400 text-sm">AI analyzing impact...</p>
            </div>
          ) : error ? (
            <div className="bg-red-950 border border-red-800 text-red-400 p-4 rounded-lg mb-4 text-sm">{error}</div>
          ) : impact ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Affected Users</p>
                  <p className="text-3xl font-bold text-white mt-1">{impact.affectedUserEstimate?.toLocaleString() || 0}</p>
                </div>
                <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Risk Level</p>
                  <span className={`text-sm font-bold px-3 py-1 rounded-full ${RISK_STYLES[impact.riskLevel] || RISK_STYLES.medium}`}>
                    {impact.riskLevel?.toUpperCase()}
                  </span>
                </div>
              </div>

              {impact.touchedEndpoints?.length > 0 && (
                <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Touched Endpoints</p>
                  <ul className="space-y-1">
                    {impact.touchedEndpoints.map((ep, i) => (
                      <li key={i} className="text-sm text-gray-300 font-mono flex items-center gap-2">
                        <span className="text-indigo-500">→</span> {ep}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-indigo-950 border border-indigo-800 p-4 rounded-xl">
                <p className="text-xs text-indigo-400 uppercase tracking-wider mb-2">Rollback Plan</p>
                <p className="text-sm text-gray-300">{impact.rollbackPlan}</p>
              </div>

              <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">AI Reasoning</p>
                <p className="text-sm text-gray-400">{impact.reasoning}</p>
              </div>
            </div>
          ) : null}

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-800">
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="px-4 py-2 border border-gray-700 text-gray-400 rounded-lg hover:bg-gray-800 text-sm transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading || analysisLoading}
              className={`px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 transition ${
                action === 'enable'
                  ? 'bg-green-600 hover:bg-green-500 text-white'
                  : 'bg-red-600 hover:bg-red-500 text-white'
              }`}
            >
              {isLoading ? 'Processing...' : `Confirm ${action.charAt(0).toUpperCase() + action.slice(1)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};