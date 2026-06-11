import React from 'react';

/**
 * PipelineBoard Component
 * Displays leads in a Kanban-style board organized by sales stage
 * Supports drag-and-drop to move leads between stages
 * Shows weighted pipeline values and conversion rates
 */
const PipelineBoard = ({ leads, onLeadClick, onStageChange, stageConversionRates = {} }) => {
  const stages = [
    { id: 'lead', name: 'Lead', color: 'bg-gray-100 border-gray-300' },
    { id: 'qualified', name: 'Qualified', color: 'bg-blue-50 border-blue-300' },
    { id: 'proposal', name: 'Proposal', color: 'bg-yellow-50 border-yellow-300' },
    { id: 'negotiation', name: 'Negotiation', color: 'bg-orange-50 border-orange-300' },
    { id: 'closed_won', name: 'Closed Won', color: 'bg-green-50 border-green-300' },
    { id: 'closed_lost', name: 'Closed Lost', color: 'bg-red-50 border-red-300' },
  ];

  /**
   * Get all leads for a specific stage
   */
  const getLeadsByStage = (stageId) => {
    return leads.filter(lead => lead.stage === stageId);
  };

  /**
   * Calculate total value for leads in a stage
   */
  const getTotalValue = (stageLeads) => {
    return stageLeads.reduce((sum, lead) => sum + (lead.value || 0), 0);
  };

  /**
   * Calculate weighted pipeline value for a stage
   * Sales Logic: Sum of (value × probability) for all leads in stage
   * This gives a realistic forecast of expected revenue from this stage
   */
  const getWeightedValue = (stageLeads) => {
    return stageLeads.reduce((sum, lead) => {
      return sum + ((lead.value || 0) * (lead.probability / 100));
    }, 0);
  };

  const handleDragStart = (e, lead) => {
    e.dataTransfer.setData('leadId', lead.id.toString());
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetStage) => {
    e.preventDefault();
    const leadId = parseInt(e.dataTransfer.getData('leadId'));
    const lead = leads.find(l => l.id === leadId);
    
    if (lead && lead.stage !== targetStage) {
      onStageChange(lead, targetStage);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Sales Pipeline</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stages.map(stage => {
          const stageLeads = getLeadsByStage(stage.id);
          const totalValue = getTotalValue(stageLeads);
          const weightedValue = getWeightedValue(stageLeads);
          const conversionRate = stageConversionRates[stage.id]?.rate || 0;
          
          return (
            <div
              key={stage.id}
              className={`${stage.color} border-2 rounded-lg p-4 min-h-[400px]`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.id)}
            >
              {/* Stage Header */}
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900 mb-1">{stage.name}</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>{stageLeads.length} lead{stageLeads.length !== 1 ? 's' : ''}</div>
                  <div className="font-medium">${totalValue.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">
                    Weighted: ${Math.round(weightedValue).toLocaleString()}
                  </div>
                  {stage.id !== 'closed_won' && stage.id !== 'closed_lost' && (
                    <div className="text-xs text-gray-500">
                      Conv. Rate: {conversionRate}%
                    </div>
                  )}
                </div>
              </div>

              {/* Lead Cards */}
              <div className="space-y-3">
                {stageLeads.length === 0 ? (
                  <div className="text-center text-gray-400 text-sm py-8">
                    No leads in this stage
                  </div>
                ) : (
                  stageLeads.map(lead => (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, lead)}
                      onClick={() => onLeadClick(lead)}
                      className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer border border-gray-200"
                    >
                      <div className="mb-2">
                        <h4 className="font-semibold text-gray-900 text-sm mb-1">
                          {lead.company_name}
                        </h4>
                        <p className="text-xs text-gray-600">{lead.contact_name}</p>
                      </div>
                      
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-gray-900">
                          ${lead.value?.toLocaleString() || '0'}
                        </span>
                        <span className="text-gray-600">
                          {lead.probability}%
                        </span>
                      </div>
                      
                      {/* Probability Bar */}
                      <div className="mt-2 bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-blue-600 h-1.5 rounded-full transition-all"
                          style={{ width: `${lead.probability}%` }}
                        />
                      </div>
                      
                      {/* Email */}
                      {lead.email && (
                        <div className="mt-2 text-xs text-gray-500 truncate">
                          📧 {lead.email}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Instructions */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          💡 <strong>Tip:</strong> Drag and drop lead cards between stages to update their status. 
          Click on a card to view details and interaction history.
        </p>
      </div>
    </div>
  );
};

export default PipelineBoard;

// Made with Bob
