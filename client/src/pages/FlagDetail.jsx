import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { flagsAPI, auditAPI } from '../api/client.js';
import { RulesEditor } from '../components/RulesEditor.jsx';
import { AuditTimeline } from '../components/AuditTimeline.jsx';
import { useAuthStore } from '../store/authStore.js';

const ENV_COLORS = {
  production: 'bg-red-950 text-red-400 border border-red-800',
  staging: 'bg-yellow-950 text-yellow-400 border border-yellow-800',
  development: 'bg-green-950 text-green-400 border border-green-800',
};

export const FlagDetail = () => {
  const { key } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [editingRules, setEditingRules] = useState(false);
  const [savingRules, setSavingRules] = useState(false);

  const { data: flagData, isLoading } = useQuery({
    queryKey: ['flag', key],
    queryFn: () => flagsAPI.getByKey(key),
  });

  const { data: auditData } = useQuery({
    queryKey: ['audit', key],
    queryFn: () => auditAPI.getFlagAudit(key),
  });

  const flag = flagData?.data?.data;
  const auditLogs = auditData?.data?.data || [];

  const handleSaveRules = async (rules) => {
    setSavingRules(true);
    try {
      await flagsAPI.updateRules(key, rules);
      queryClient.invalidateQueries({ queryKey: ['flag', key] });
      setEditingRules(false);
    } catch (error) {
      console.error('Failed to update rules', error);
    } finally {
      setSavingRules(false);
    }
  };

  const handleDeleteFlag = async () => {
    if (window.confirm(`Delete "${flag.name}"? This cannot be undone.`)) {
      try {
        await flagsAPI.delete(key);
        navigate('/dashboard');
      } catch (error) {
        console.error('Failed to delete flag', error);
      }
    }
  };

  if (isLoading) return <div className="p-6 text-center text-gray-500">Loading flag...</div>;
  if (!flag) return <div className="p-6 text-center text-gray-500">Flag not found</div>;

  const canEdit = user?.role === 'admin' || user?.role === 'developer';
  const canDelete = user?.role === 'admin';

  return (
    <div className="p-6 max-w-5xl">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-white">{flag.name}</h1>
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
              flag.enabled
                ? 'bg-green-950 text-green-400 border border-green-800'
                : 'bg-gray-800 text-gray-500 border border-gray-700'
            }`}>
              {flag.enabled ? '● Live' : '○ Off'}
            </span>
          </div>
          <p className="text-gray-500 font-mono text-sm">{flag.key}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-3 py-1.5 text-sm border border-gray-700 text-gray-400 rounded-lg hover:bg-gray-800 transition"
          >
            ← Back
          </button>
          {canDelete && (
            <button
              onClick={handleDeleteFlag}
              className="px-3 py-1.5 text-sm border border-red-800 text-red-400 rounded-lg hover:bg-red-950 transition"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Environment</p>
          <span className={`inline-block mt-2 text-xs font-semibold px-2 py-1 rounded-full ${ENV_COLORS[flag.environment] || 'bg-gray-800 text-gray-400'}`}>
            {flag.environment}
          </span>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Created By</p>
          <p className="text-sm font-medium text-white mt-2">{flag.createdBy?.name || 'Unknown'}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Last Modified</p>
          <p className="text-sm font-medium text-white mt-2">
            {flag.lastModifiedAt ? new Date(flag.lastModifiedAt).toLocaleDateString() : '—'}
          </p>
        </div>
      </div>

      {flag.description && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Description</p>
          <p className="text-gray-300 text-sm">{flag.description}</p>
        </div>
      )}

      {flag.tags?.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Tags</p>
          <div className="flex gap-2 flex-wrap">
            {flag.tags.map((tag) => (
              <span key={tag} className="px-2 py-1 rounded-full text-xs bg-indigo-950 text-indigo-400 border border-indigo-800">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Targeting Rules */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-4">
        {editingRules ? (
          <RulesEditor
            rules={flag.targetingRules}
            onSave={handleSaveRules}
            onCancel={() => setEditingRules(false)}
            isSaving={savingRules}
          />
        ) : (
          <>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white">Targeting Rules</h3>
              {canEdit && (
                <button onClick={() => setEditingRules(true)} className="text-xs text-indigo-400 hover:text-indigo-300 transition">
                  Edit
                </button>
              )}
            </div>
            {!flag.targetingRules?.length ? (
              <p className="text-gray-600 text-sm">No targeting rules — flag applies to all users</p>
            ) : (
              <div className="space-y-2">
                {flag.targetingRules.map((rule, idx) => (
                  <div key={idx} className="bg-gray-800 border border-gray-700 p-3 rounded-lg">
                    <p className="text-sm font-semibold text-white">
                      {rule.type === 'percentage' ? `${rule.value}% Rollout` : 'User Targeting'}
                    </p>
                    {rule.type === 'userIds' && (
                      <p className="text-xs text-gray-500 mt-1 font-mono">
                        {Array.isArray(rule.value) ? rule.value.join(', ') : String(rule.value)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Audit History */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="font-bold text-white mb-4">Audit History</h3>
        <AuditTimeline auditLogs={auditLogs} />
      </div>
    </div>
  );
};