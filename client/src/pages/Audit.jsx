import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditAPI } from '../api/client.js';

const ACTION_STYLES = {
  created: 'bg-green-950 text-green-400 border border-green-800',
  deleted: 'bg-red-950 text-red-400 border border-red-800',
  toggled: 'bg-blue-950 text-blue-400 border border-blue-800',
  rule_changed: 'bg-yellow-950 text-yellow-400 border border-yellow-800',
  updated: 'bg-purple-950 text-purple-400 border border-purple-800',
};

export const Audit = () => {
  const [limit] = useState(50);
  const [skip, setSkip] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['globalAudit', { limit, skip }],
    queryFn: () => auditAPI.getGlobal({ limit, skip }),
  });

  const auditLogs = data?.data?.data || [];

  const formatDate = (date) => new Date(date).toLocaleString();

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Audit Log</h1>
        <p className="text-gray-500 text-sm mt-0.5">Every change, every actor, every timestamp</p>
      </div>

      {isLoading ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500 text-sm">
          Loading audit log...
        </div>
      ) : auditLogs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500 text-sm">
          No audit entries yet
        </div>
      ) : (
        <>
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Flag</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Changed By</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-white">{log.flagId?.name || '—'}</p>
                      <p className="text-xs font-mono text-gray-500 mt-0.5">{log.flagKey}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${ACTION_STYLES[log.action] || 'bg-gray-800 text-gray-400'}`}>
                        {log.action?.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {log.changedBy?.name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-mono text-xs">
                      {formatDate(log.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <p className="text-xs text-gray-600">Showing {auditLogs.length} entries</p>
            <div className="flex gap-2">
              <button
                onClick={() => setSkip(Math.max(0, skip - limit))}
                disabled={skip === 0}
                className="px-3 py-1.5 text-xs border border-gray-700 text-gray-400 rounded-lg disabled:opacity-30 hover:bg-gray-800 transition"
              >
                ← Previous
              </button>
              <button
                onClick={() => setSkip(skip + limit)}
                disabled={auditLogs.length < limit}
                className="px-3 py-1.5 text-xs border border-gray-700 text-gray-400 rounded-lg disabled:opacity-30 hover:bg-gray-800 transition"
              >
                Next →
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};