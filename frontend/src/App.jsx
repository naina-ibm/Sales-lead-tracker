import React, { useState, useEffect, useCallback } from 'react';
import StatsCard from './components/StatsCard';
import LeadForm from './components/LeadForm';
import PipelineBoard from './components/PipelineBoard';
import LeadDetails from './components/LeadDetails';
import { leadAPI, statsAPI } from './services/api';

function App() {
  // State Management
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [editingLead, setEditingLead] = useState(null);
  const [view, setView] = useState('pipeline'); // 'pipeline' or 'list'

  // Filtering State
  const [filters, setFilters] = useState({
    stage: 'all',
    minValue: '',
    maxValue: '',
    dateFrom: '',
    dateTo: '',
  });

  // Sorting State
  const [sortBy, setSortBy] = useState('date'); // 'date', 'value', 'probability'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc'

  // Real-time Updates: Poll for changes every 30 seconds
  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      loadData(true); // Silent refresh without loading state
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  /**
   * Load leads and statistics data from the API
   * @param {boolean} silent - If true, don't show loading state (for background refreshes)
   */
  const loadData = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      const [leadsData, statsData] = await Promise.all([
        leadAPI.getAll(),
        statsAPI.getStats(),
      ]);
      setLeads(leadsData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data. Please check if the backend is running.');
      if (!silent) {
        alert('Failed to load data. Please check if the backend is running.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  /**
   * Calculate weighted pipeline value for a single lead
   * Sales Logic: Weighted value = estimated_value × (probability / 100)
   * This gives a more realistic forecast of expected revenue
   */
  const calculateWeightedValue = (lead) => {
    return (lead.value || 0) * (lead.probability / 100);
  };

  /**
   * Calculate total weighted pipeline value for all leads
   * This represents the expected revenue based on probability
   */
  const calculateTotalWeightedValue = (leadsArray) => {
    return leadsArray.reduce((sum, lead) => sum + calculateWeightedValue(lead), 0);
  };

  /**
   * Calculate conversion rate by stage
   * Sales Logic: Shows what percentage of leads in each stage convert to won deals
   * This helps identify bottlenecks in the sales process
   */
  const calculateConversionRateByStage = () => {
    const wonLeads = leads.filter(l => l.stage === 'closed_won').length;
    const totalLeads = leads.length;
    
    const stageStats = {
      lead: { total: 0, won: 0, rate: 0 },
      qualified: { total: 0, won: 0, rate: 0 },
      proposal: { total: 0, won: 0, rate: 0 },
      negotiation: { total: 0, won: 0, rate: 0 },
      closed_won: { total: 0, won: 0, rate: 100 },
      closed_lost: { total: 0, won: 0, rate: 0 },
    };

    leads.forEach(lead => {
      if (stageStats[lead.stage]) {
        stageStats[lead.stage].total++;
        if (lead.stage === 'closed_won') {
          stageStats[lead.stage].won++;
        }
      }
    });

    // Calculate conversion rates (percentage of total leads that reach won)
    Object.keys(stageStats).forEach(stage => {
      if (totalLeads > 0 && stage !== 'closed_lost') {
        stageStats[stage].rate = ((wonLeads / totalLeads) * 100).toFixed(1);
      }
    });

    return stageStats;
  };

  /**
   * Filter leads based on current filter criteria
   * Supports filtering by stage, value range, and date range
   */
  const getFilteredLeads = useCallback(() => {
    let filtered = [...leads];

    // Filter by stage
    if (filters.stage !== 'all') {
      filtered = filtered.filter(lead => lead.stage === filters.stage);
    }

    // Filter by value range
    if (filters.minValue !== '') {
      const minVal = parseFloat(filters.minValue);
      filtered = filtered.filter(lead => (lead.value || 0) >= minVal);
    }
    if (filters.maxValue !== '') {
      const maxVal = parseFloat(filters.maxValue);
      filtered = filtered.filter(lead => (lead.value || 0) <= maxVal);
    }

    // Filter by date range
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      filtered = filtered.filter(lead => new Date(lead.created_at) >= fromDate);
    }
    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59, 999); // Include the entire day
      filtered = filtered.filter(lead => new Date(lead.created_at) <= toDate);
    }

    return filtered;
  }, [leads, filters]);

  /**
   * Sort leads based on current sort criteria
   * Supports sorting by value, probability, or date
   */
  const getSortedLeads = useCallback(() => {
    const filtered = getFilteredLeads();
    
    return [...filtered].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'value':
          comparison = (a.value || 0) - (b.value || 0);
          break;
        case 'probability':
          comparison = a.probability - b.probability;
          break;
        case 'date':
          comparison = new Date(a.created_at) - new Date(b.created_at);
          break;
        case 'weighted':
          // Sort by weighted value (value × probability)
          comparison = calculateWeightedValue(a) - calculateWeightedValue(b);
          break;
        default:
          comparison = 0;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [getFilteredLeads, sortBy, sortOrder]);

  // Get the processed leads (filtered and sorted)
  const processedLeads = getSortedLeads();

  /**
   * Create a new lead with error handling
   */
  const handleCreateLead = async (leadData) => {
    try {
      setError(null);
      await leadAPI.create(leadData);
      setShowLeadForm(false);
      await loadData();
    } catch (error) {
      console.error('Error creating lead:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to create lead. Please try again.';
      setError(errorMsg);
      alert(errorMsg);
    }
  };

  /**
   * Update an existing lead with error handling
   */
  const handleUpdateLead = async (leadData) => {
    try {
      setError(null);
      await leadAPI.update(editingLead.id, leadData);
      setEditingLead(null);
      setShowLeadForm(false);
      await loadData();
    } catch (error) {
      console.error('Error updating lead:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to update lead. Please try again.';
      setError(errorMsg);
      alert(errorMsg);
    }
  };

  /**
   * Delete a lead with confirmation and error handling
   */
  const handleDeleteLead = async (leadId) => {
    if (!window.confirm('Are you sure you want to delete this lead? This action cannot be undone.')) {
      return;
    }
    
    try {
      setError(null);
      await leadAPI.delete(leadId);
      setSelectedLead(null);
      await loadData();
    } catch (error) {
      console.error('Error deleting lead:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to delete lead. Please try again.';
      setError(errorMsg);
      alert(errorMsg);
    }
  };

  /**
   * Update lead stage (used for drag-and-drop in pipeline)
   * Sales Logic: Automatically adjusts probability based on stage
   */
  const handleStageChange = async (lead, newStage) => {
    try {
      setError(null);
      // Optionally adjust probability based on stage
      const stageProbabilities = {
        lead: 10,
        qualified: 25,
        proposal: 50,
        negotiation: 75,
        closed_won: 100,
        closed_lost: 0,
      };
      
      const updatedLead = {
        ...lead,
        stage: newStage,
        probability: stageProbabilities[newStage] || lead.probability,
      };
      
      await leadAPI.update(lead.id, updatedLead);
      await loadData();
    } catch (error) {
      console.error('Error updating lead stage:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to update lead stage. Please try again.';
      setError(errorMsg);
      alert(errorMsg);
    }
  };

  const handleLeadClick = (lead) => {
    setSelectedLead(lead);
  };

  const handleEditLead = (lead) => {
    setEditingLead(lead);
    setSelectedLead(null);
    setShowLeadForm(true);
  };

  /**
   * Handle filter changes
   */
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value,
    }));
  };

  /**
   * Reset all filters to default values
   */
  const handleResetFilters = () => {
    setFilters({
      stage: 'all',
      minValue: '',
      maxValue: '',
      dateFrom: '',
      dateTo: '',
    });
  };

  /**
   * Handle sort changes
   */
  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      // Toggle sort order if clicking the same column
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc'); // Default to descending for new sort
    }
  };

  /**
   * Calculate overall conversion rate
   */
  const calculateConversionRate = () => {
    if (!stats || stats.total_leads === 0) return 0;
    const wonLeads = leads.filter(l => l.stage === 'closed_won').length;
    return ((wonLeads / stats.total_leads) * 100).toFixed(1);
  };

  // Loading state with spinner
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading sales data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && leads.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => loadData()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Calculate conversion rates by stage
  const stageConversionRates = calculateConversionRateByStage();

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Sales Lead Tracker</h1>
              <p className="text-gray-600 mt-1">Manage your sales pipeline efficiently</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => loadData()}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                title="Refresh data"
              >
                🔄 Refresh
              </button>
              <button
                onClick={() => setView(view === 'pipeline' ? 'list' : 'pipeline')}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {view === 'pipeline' ? '📋 List View' : '📊 Pipeline View'}
              </button>
              <button
                onClick={() => {
                  setEditingLead(null);
                  setShowLeadForm(true);
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                + New Lead
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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

        {/* Statistics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Leads"
            value={processedLeads.length}
            icon="👥"
            color="blue"
            subtitle={`${leads.length} total`}
          />
          <StatsCard
            title="Total Value"
            value={`$${processedLeads.reduce((sum, l) => sum + (l.value || 0), 0).toLocaleString()}`}
            icon="💰"
            color="green"
          />
          <StatsCard
            title="Weighted Value"
            value={`$${Math.round(calculateTotalWeightedValue(processedLeads)).toLocaleString()}`}
            icon="📊"
            color="purple"
            subtitle="Value × Probability"
          />
          <StatsCard
            title="Conversion Rate"
            value={`${calculateConversionRate()}%`}
            icon="🎯"
            color="orange"
            subtitle={`${leads.filter(l => l.stage === 'closed_won').length} won`}
          />
        </div>

        {/* Filters and Sorting */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Filters & Sorting</h3>
            <button
              onClick={handleResetFilters}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Reset Filters
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stage Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Stage</label>
              <select
                value={filters.stage}
                onChange={(e) => handleFilterChange('stage', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Stages</option>
                <option value="lead">Lead</option>
                <option value="qualified">Qualified</option>
                <option value="proposal">Proposal</option>
                <option value="negotiation">Negotiation</option>
                <option value="closed_won">Closed Won</option>
                <option value="closed_lost">Closed Lost</option>
              </select>
            </div>

            {/* Min Value Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Min Value ($)</label>
              <input
                type="number"
                value={filters.minValue}
                onChange={(e) => handleFilterChange('minValue', e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Max Value Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Value ($)</label>
              <input
                type="number"
                value={filters.maxValue}
                onChange={(e) => handleFilterChange('maxValue', e.target.value)}
                placeholder="1000000"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="date">Date Created</option>
                <option value="value">Deal Value</option>
                <option value="probability">Probability</option>
                <option value="weighted">Weighted Value</option>
              </select>
            </div>

            {/* Date From Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Date To Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Order</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>

            {/* Results Count */}
            <div className="flex items-end">
              <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-700">
                Showing {processedLeads.length} of {leads.length} leads
              </div>
            </div>
          </div>
        </div>

        {/* Pipeline Board or List View */}
        {view === 'pipeline' ? (
          <PipelineBoard
            leads={processedLeads}
            onLeadClick={handleLeadClick}
            onStageChange={handleStageChange}
            stageConversionRates={stageConversionRates}
          />
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">All Leads</h2>
            {processedLeads.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg mb-2">No leads found</p>
                <p className="text-sm">Try adjusting your filters or create a new lead</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSortChange('company')}
                      >
                        Company {sortBy === 'company' && (sortOrder === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stage
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSortChange('value')}
                      >
                        Value {sortBy === 'value' && (sortOrder === 'asc' ? '↑' : '↓')}
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSortChange('probability')}
                      >
                        Probability {sortBy === 'probability' && (sortOrder === 'asc' ? '↑' : '↓')}
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSortChange('weighted')}
                      >
                        Weighted {sortBy === 'weighted' && (sortOrder === 'asc' ? '↑' : '↓')}
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSortChange('date')}
                      >
                        Created {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {processedLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{lead.company_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{lead.contact_name}</div>
                          <div className="text-sm text-gray-500">{lead.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {lead.stage.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${lead.value?.toLocaleString() || '0'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {lead.probability}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                          ${Math.round(calculateWeightedValue(lead)).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(lead.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleLeadClick(lead)}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleEditLead(lead)}
                            className="text-green-600 hover:text-green-900 mr-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Lead Form Modal */}
      {showLeadForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingLead ? 'Edit Lead' : 'Create New Lead'}
            </h2>
            <LeadForm
              initialData={editingLead}
              onSubmit={editingLead ? handleUpdateLead : handleCreateLead}
              onCancel={() => {
                setShowLeadForm(false);
                setEditingLead(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Lead Details Modal */}
      {selectedLead && (
        <LeadDetails
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdate={handleEditLead}
        />
      )}
    </div>
  );
}

export default App;

// Made with Bob
