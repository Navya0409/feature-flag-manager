import React, { useState } from 'react';

export const RulesEditor = ({ rules, onSave, onCancel, isSaving = false }) => {
  const [editedRules, setEditedRules] = useState(rules || []);

  const addRule = () => {
    setEditedRules([...editedRules, { type: 'percentage', value: 0 }]);
  };

  const removeRule = (index) => {
    setEditedRules(editedRules.filter((_, i) => i !== index));
  };

  const updateRule = (index, field, value) => {
    const updated = [...editedRules];
    if (field === 'type') {
      updated[index].type = value;
      updated[index].value = value === 'percentage' ? 0 : [];
    } else if (field === 'value') {
      if (updated[index].type === 'percentage') {
        updated[index].value = Math.min(100, Math.max(0, parseInt(value) || 0));
      } else {
        updated[index].value = value;
      }
    }
    setEditedRules(updated);
  };

  const addUserId = (index) => {
    const updated = [...editedRules];
    if (!Array.isArray(updated[index].value)) {
      updated[index].value = [];
    }
    updated[index].value.push('');
    setEditedRules(updated);
  };

  const removeUserId = (ruleIndex, userIndex) => {
    const updated = [...editedRules];
    updated[ruleIndex].value.splice(userIndex, 1);
    setEditedRules(updated);
  };

  const updateUserId = (ruleIndex, userIndex, value) => {
    const updated = [...editedRules];
    updated[ruleIndex].value[userIndex] = value;
    setEditedRules(updated);
  };

  return (
    <div className="bg-gray-900 p-6 rounded-lg border border-gray-700">
      <h3 className="text-lg font-bold mb-4">Targeting Rules</h3>

      {editedRules.length === 0 ? (
        <p className="text-gray-500 mb-4">No targeting rules. Flag will use default behavior.</p>
      ) : (
        <div className="space-y-4 mb-4">
          {editedRules.map((rule, idx) => (
            <div key={idx} className="border border-gray-700 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <select
                  value={rule.type}
                  onChange={(e) => updateRule(idx, 'type', e.target.value)}
                  className="px-3 py-2 border border-gray-700 text-black rounded"
                >
                  <option value="percentage">Percentage</option>
                  <option value="userIds">User IDs</option>
                </select>
                <button
                  onClick={() => removeRule(idx)}
                  className="text-red-600 hover:text-red-800 font-semibold"
                >
                  Remove
                </button>
              </div>

              {rule.type === 'percentage' ? (
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Percentage (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={rule.value || 0}
                    onChange={(e) => updateRule(idx, 'value', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-700 text-black rounded"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm text-gray-400 mb-2">User IDs</label>
                  <div className="space-y-2 mb-2">
                    {Array.isArray(rule.value) &&
                      rule.value.map((userId, userIdx) => (
                        <div key={userIdx} className="flex gap-2">
                          <input
                            type="text"
                            value={userId}
                            onChange={(e) => updateUserId(idx, userIdx, e.target.value)}
                            placeholder="user-id"
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-black rounded"
                          />
                          <button
                            onClick={() => removeUserId(idx, userIdx)}
                            className="text-red-600 hover:text-red-800"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                  </div>
                  <button
                    onClick={() => addUserId(idx)}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    + Add User
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={addRule}
        className="mb-4 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
        + Add Rule
      </button>

      <div className="flex justify-end gap-3">
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-700 rounded hover:bg-gray-800"
        >
          Cancel
        </button>
        <button
          onClick={() => onSave(editedRules)}
          disabled={isSaving}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save Rules'}
        </button>
      </div>
    </div>
  );
};
