import React, { useState } from 'react';
import { aiAPI } from '../api/client.js';

export const AISuggestInput = ({ onSelect }) => {
  const [description, setDescription] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSuggest = async () => {
    if (!description.trim()) { setError('Enter a description first'); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await aiAPI.suggestName(description);
      setSuggestions(res.data.data?.suggestions || []);
    } catch {
      setError('Failed to get suggestions — check your Groq API key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">🤖</span>
        <h3 className="font-bold text-white text-sm">AI Name Suggestions</h3>
      </div>

      <p className="text-xs text-gray-500 mb-3">
        Describe what this flag does and AI will suggest kebab-case keys:
      </p>

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="e.g. Enable dark mode for beta users who opt in..."
        className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg mb-3 h-20 resize-none text-sm placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition"
      />

      {error && <p className="text-red-400 text-xs mb-3">{error}</p>}

      <button
        onClick={handleSuggest}
        disabled={loading}
        className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium disabled:opacity-50 transition mb-4"
      >
        {loading ? 'Asking AI...' : 'Get Suggestions'}
      </button>

      {suggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-gray-600 uppercase tracking-wider">Click to use:</p>
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => onSelect(s)}
              className="w-full p-2.5 border border-gray-700 hover:border-indigo-500 bg-gray-800 hover:bg-indigo-950 text-indigo-400 rounded-lg text-sm font-mono text-left transition"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};