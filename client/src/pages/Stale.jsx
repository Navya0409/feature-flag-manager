import React, { useState } from 'react';
import { aiAPI } from '../api/client.js';

export const Stale = () => {
  const [staleFlags, setStaleFlags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await aiAPI.analyzeStaleFlags();
      setStaleFlags(response.data.data.staleFlagCandidates || []);
      setHasAnalyzed(true);
    } catch {
      setError('Failed to analyze stale flags');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Stale Flag Analysis</h1>
        <p className="text-gray-500 text-sm mt-0.5">AI-powered cleanup recommendations for your flags</p>
      </div>

      {error && (
        <div className="bg-red-950 border border-red-800 text-red-400 p-4 rounded-xl mb-6 text-sm">{error}</div>
      )}

      {!hasAnalyzed ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
          <div className="text-4xl mb-4">🤖</div>
          <h2 className="text-white font-semibold mb-2">Run AI Analysis</h2>
          <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
            Scan all your flags and identify stale, unused, or risky ones that need cleanup
          </p>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium text-sm disabled:opacity-50 transition"
          >
            {loading ? 'Analyzing...' : 'Run Analysis'}
          </button>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-400 text-sm">{staleFlags.length} flags flagged for review</p>
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="px-3 py-1.5 text-xs border border-gray-700 text-gray-400 rounded-lg hover:bg-gray-800 disabled:opacity-50 transition"
            >
              {loading ? 'Analyzing...' : 'Run Again'}
            </button>
          </div>

          {staleFlags.length === 0 ? (
            <div className="bg-green-950 border border-green-800 rounded-xl p-8 text-center">
              <p className="text-green-400 font-semibold">✓ All flags look healthy!</p>
              <p className="text-green-700 text-sm mt-1">No stale flags detected in your system.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {staleFlags.map((flag, idx) => (
                <div key={idx} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-white font-mono">{flag.key}</h3>
                      <p className="text-gray-400 text-sm mt-1">{flag.reason}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-yellow-950 text-yellow-400 border border-yellow-800 whitespace-nowrap ml-4">
                      Review Needed
                    </span>
                  </div>
                  <div className="bg-indigo-950 border border-indigo-900 p-3 rounded-lg">
                    <p className="text-xs text-indigo-400 uppercase tracking-wider mb-1">Recommendation</p>
                    <p className="text-sm text-gray-300">{flag.recommendation}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};