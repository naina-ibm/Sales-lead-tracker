import React, { useState, useEffect } from 'react';
import { interactionAPI } from '../services/api';

/**
 * LeadDetails Component
 * Displays comprehensive lead information and interaction history
 * Supports adding new interactions (call, email, meeting, demo, note)
 * Real-time interaction tracking for sales activities
 */
const LeadDetails = ({ lead, onClose, onUpdate }) => {
  const [interactions, setInteractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInteractionForm, setShowInteractionForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newInteraction, setNewInteraction] = useState({
    interaction_type: 'call',
    notes: '',
  });

  /**
   * Interaction types for sales activities
   * Each type represents a different touchpoint in the sales process
   */
  const interactionTypes = [
    { value: 'call', label: '📞 Call', color: 'blue' },
    { value: 'email', label: '📧 Email', color: 'green' },
    { value: 'meeting', label: '🤝 Meeting', color: 'purple' },
    { value: 'demo', label: '🎯 Demo', color: 'orange' },
    { value: 'note', label: '📝 Note', color: 'gray' },
  ];

  useEffect(() => {
    loadInteractions();
  }, [lead.id]);

  /**
   * Load interaction history for the lead
   * Sales Logic: Track all touchpoints to understand engagement level
   */
  const loadInteractions = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await interactionAPI.getByLeadId(lead.id);
      setInteractions(data);
    } catch (error) {
      console.error('Error loading interactions:', error);
      setError('Failed to load interaction history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Add a new interaction to the lead
   * Sales Logic: Document every touchpoint for better follow-up and analysis
   */
  const handleAddInteraction = async (e) => {
    e.preventDefault();
    
    if (!newInteraction.notes.trim()) {
      alert('Please add notes for this interaction');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await interactionAPI.create(lead.id, newInteraction);
      setNewInteraction({ interaction_type: 'call', notes: '' });
      setShowInteractionForm(false);
      await loadInteractions();
    } catch (error) {
      console.error('Error adding interaction:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to add interaction. Please try again.';
      setError(errorMsg);
      alert(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStageColor = (stage) => {
    const colors = {
      lead: 'bg-gray-100 text-gray-800',
      qualified: 'bg-blue-100 text-blue-800',
      proposal: 'bg-yellow-100 text-yellow-800',
      negotiation: 'bg-orange-100 text-orange-800',
      closed_won: 'bg-green-100 text-green-800',
      closed_lost: 'bg-red-100 text-red-800',
    };
    return colors[stage] || 'bg-gray-100 text-gray-800';
  };

  /**
   * Get icon for interaction type
   */
  const getInteractionIcon = (type) => {
    const icons = {
      call: '📞',
      email: '📧',
      meeting: '🤝',
      demo: '🎯',
      note: '📝',
    };
    return icons[type] || '📝';
  };

  /**
   * Calculate weighted value for this lead
   * Sales Logic: Expected revenue = value × probability
   */
  const calculateWeightedValue = () => {
    return (lead.value || 0) * (lead.probability / 100);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold">{lead.company_name}</h2>
              <p className="text-blue-100 mt-1">{lead.contact_name}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Error Banner */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center">
                <span className="text-red-500 text-xl mr-3">⚠️</span>
                <p className="text-red-800">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-700"
              >
                ✕
              </button>
            </div>
          )}

          {/* Lead Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="text-gray-900">{lead.email}</p>
                </div>
                {lead.phone && (
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="text-gray-900">{lead.phone}</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Deal Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Stage</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStageColor(lead.stage)}`}>
                    {lead.stage.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Estimated Value</p>
                  <p className="text-gray-900 text-xl font-semibold">
                    ${lead.value?.toLocaleString() || '0'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Weighted Value (Value × Probability)</p>
                  <p className="text-gray-900 text-lg font-semibold text-purple-600">
                    ${Math.round(calculateWeightedValue()).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Probability</p>
                  <div className="flex items-center">
                    <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${lead.probability}%` }}
                      />
                    </div>
                    <span className="text-gray-900 font-medium">{lead.probability}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {lead.notes && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Notes</h3>
              <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{lead.notes}</p>
            </div>
          )}

          {/* Interactions */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Interaction History</h3>
              <button
                onClick={() => setShowInteractionForm(!showInteractionForm)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                {showInteractionForm ? 'Cancel' : '+ Add Interaction'}
              </button>
            </div>

            {/* Add Interaction Form */}
            {showInteractionForm && (
              <form onSubmit={handleAddInteraction} className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type
                    </label>
                    <select
                      value={newInteraction.interaction_type}
                      onChange={(e) => setNewInteraction({ ...newInteraction, interaction_type: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      {interactionTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes
                    </label>
                    <textarea
                      value={newInteraction.notes}
                      onChange={(e) => setNewInteraction({ ...newInteraction, notes: e.target.value })}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="What happened during this interaction?"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Saving...' : 'Save Interaction'}
                  </button>
                </div>
              </form>
            )}

            {/* Interactions List */}
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading interactions...</div>
            ) : interactions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No interactions yet. Add one to get started!
              </div>
            ) : (
              <div className="space-y-4">
                {interactions.map((interaction) => (
                  <div
                    key={interaction.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start">
                      <span className="text-2xl mr-3">
                        {getInteractionIcon(interaction.interaction_type)}
                      </span>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-gray-900 capitalize">
                            {interaction.interaction_type}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatDate(interaction.created_at)}
                          </span>
                        </div>
                        <p className="text-gray-700">{interaction.notes}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Close
          </button>
          <button
            onClick={() => onUpdate(lead)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Edit Lead
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeadDetails;

// Made with Bob
