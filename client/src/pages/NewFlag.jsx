import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { flagsAPI } from '../api/client.js';
import { AISuggestInput } from '../components/AISuggestInput.jsx';
import { useAuthStore } from '../store/authStore.js';

export const NewFlag = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ key: '', name: '', description: '', environment: 'development', tags: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await flagsAPI.create({
        key: form.key,
        name: form.name,
        description: form.description,
        environment: form.environment,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()) : [],
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create flag');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const inputClass = "w-full px-4 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition placeholder-gray-600";
  const labelClass = "block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5";

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Create New Flag</h1>
        <p className="text-gray-500 text-sm mt-0.5">Define a new feature flag for controlled rollout</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-950 border border-red-800 text-red-400 p-3 rounded-lg text-sm">{error}</div>
            )}

            <div>
              <label className={labelClass}>Flag Key *</label>
              <input type="text" name="key" value={form.key} onChange={handleChange}
                placeholder="e.g. dark-mode-v2" pattern="[a-z0-9-]+" required className={inputClass} />
              <p className="text-xs text-gray-600 mt-1">Lowercase letters, numbers, hyphens only</p>
            </div>

            <div>
              <label className={labelClass}>Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange}
                placeholder="Human-readable name" required className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                placeholder="What does this flag control?" className={`${inputClass} h-20 resize-none`} />
            </div>

            <div>
              <label className={labelClass}>Environment</label>
              <select name="environment" value={form.environment} onChange={handleChange} className={inputClass}>
                <option value="development">Development</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Tags</label>
              <input type="text" name="tags" value={form.tags} onChange={handleChange}
                placeholder="ui, theme, beta (comma-separated)" className={inputClass} />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => navigate('/dashboard')}
                className="flex-1 px-4 py-2 border border-gray-700 text-gray-400 rounded-lg hover:bg-gray-800 text-sm transition">
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium text-sm disabled:opacity-50 transition">
                {loading ? 'Creating...' : 'Create Flag'}
              </button>
            </div>
          </form>
        </div>

        <div>
          <AISuggestInput onSelect={(key) => setForm((prev) => ({ ...prev, key }))} />
        </div>
      </div>
    </div>
  );
};