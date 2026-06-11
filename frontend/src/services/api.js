import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Lead API calls
export const leadAPI = {
  // Get all leads
  getAll: async () => {
    const response = await api.get('/leads');
    return response.data;
  },

  // Get lead by ID
  getById: async (id) => {
    const response = await api.get(`/leads/${id}`);
    return response.data;
  },

  // Create new lead
  create: async (leadData) => {
    const response = await api.post('/leads', leadData);
    return response.data;
  },

  // Update lead
  update: async (id, leadData) => {
    const response = await api.put(`/leads/${id}`, leadData);
    return response.data;
  },

  // Delete lead
  delete: async (id) => {
    const response = await api.delete(`/leads/${id}`);
    return response.data;
  },

  // Get leads by stage
  getByStage: async (stage) => {
    const response = await api.get(`/leads/stage/${stage}`);
    return response.data;
  },
};

// Interaction API calls
export const interactionAPI = {
  // Get interactions for a lead
  getByLeadId: async (leadId) => {
    const response = await api.get(`/leads/${leadId}/interactions`);
    return response.data;
  },

  // Add interaction to a lead
  create: async (leadId, interactionData) => {
    const response = await api.post(`/leads/${leadId}/interactions`, interactionData);
    return response.data;
  },
};

// Statistics API calls
export const statsAPI = {
  // Get dashboard statistics
  getStats: async () => {
    const response = await api.get('/stats');
    return response.data;
  },
};

export default api;

// Made with Bob
