import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { flagsAPI } from '../api/client.js';
import { FlagTable } from '../components/FlagTable.jsx';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';

export const Dashboard = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [environment, setEnvironment] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['flags', { environment, status: statusFilter }],
    queryFn: () => flagsAPI.list({ environment: environment || undefined, status: statusFilter || undefined }),
  });

  const flags = data?.data?.data || data?.data || [];
  const canCreate = user?.role === 'admin' || user?.role === 'developer';

  const enabledCount = flags.filter(f => f.enabled).length;
  const prodCount = flags.filter(f => f.environment === 'production').length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Feature Flags</h1>
          <p className="text-gray-500 text-sm mt-0.5">{flags.length} total flags</p>
        </div>
        {canCreate && (
          <button
            onClick={() => navigate('/flags/new')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium text-sm transition flex items-center gap-2"
          >
            <span className="text-lg leading-none">+</span> New Flag
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Total Flags</p>
          <p className="text-3xl font-bold text-white mt-1">{flags.length}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Enabled</p>
          <p className="text-3xl font-bold text-green-400 mt-1">{enabledCount}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Production</p>
          <p className="text-3xl font-bold text-red-400 mt-1">{prodCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Environment</label>
            <select
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="">All Environments</option>
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="enabled">Enabled</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>
        </div>
      </div>

      <FlagTable flags={flags} isLoading={isLoading} />
    </div>
  );
};