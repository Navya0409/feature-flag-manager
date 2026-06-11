import React from 'react';

export const AuditTimeline = ({ auditLogs }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  const getActionColor = (action) => {
    return action === 'created' ? 'bg-green-100 text-green-800' :
           action === 'deleted' ? 'bg-red-100 text-red-800' :
           action === 'toggled' ? 'bg-blue-100 text-blue-800' :
           action === 'rule_changed' ? 'bg-yellow-100 text-yellow-800' :
           'bg-gray-100 text-gray-800';
  };

  if (!auditLogs || auditLogs.length === 0) {
    return <p className="text-gray-500">No audit history</p>;
  }

  return (
    <div className="space-y-6">
      {auditLogs.map((log, idx) => (
        <div key={log._id} className="flex gap-4">
          <div className="relative">
            <div className={`w-3 h-3 rounded-full mt-1.5 ${getActionColor(log.action).split(' ')[0]}`} />
            {idx < auditLogs.length - 1 && (
              <div className="absolute left-1.5 top-4 w-0.5 h-12 bg-gray-300" />
            )}
          </div>
          <div className="flex-1 pb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-semibold px-2 py-1 rounded ${getActionColor(log.action)}`}>
                {log.action.toUpperCase()}
              </span>
              <span className="text-sm text-gray-600">by {log.changedBy?.name || 'Unknown'}</span>
            </div>
            <p className="text-sm text-gray-500">{formatDate(log.timestamp)}</p>
            {log.previousValue && (
              <p className="text-xs text-gray-600 mt-2">
                <strong>Previous:</strong> {JSON.stringify(log.previousValue).substring(0, 100)}...
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
