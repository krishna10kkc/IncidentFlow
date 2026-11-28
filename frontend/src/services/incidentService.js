import api from './api';

export const incidentService = {
  async getIncidents(params = {}) {
    const response = await api.get('/incidents', { params });
    return response.data;
  },

  async getIncidentById(id) {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
  },

  async createIncident(incidentData) {
    const response = await api.post('/incidents', incidentData);
    return response.data;
  },

  async updateIncident(id, incidentData) {
    const response = await api.put(`/incidents/${id}`, incidentData);
    return response.data;
  },

  async deleteIncident(id) {
    const response = await api.delete(`/incidents/${id}`);
    return response.data;
  },

  async updateStatus(id, { status, resolutionNotes }) {
    const response = await api.patch(`/incidents/${id}/status`, {
      status,
      resolutionNotes,
    });
    return response.data;
  },

  async assignTechnician(id, technicianId) {
    const response = await api.patch(`/incidents/${id}/assign`, { technicianId });
    return response.data;
  },

  async acceptIncident(id) {
    const response = await api.patch(`/incidents/${id}/accept`);
    return response.data;
  },

  async updatePriority(id, priority) {
    const response = await api.patch(`/incidents/${id}/priority`, { priority });
    return response.data;
  },

  async getComments(id) {
    const response = await api.get(`/incidents/${id}/comments`);
    return response.data;
  },

  async addComment(id, { content, isInternal }) {
    const response = await api.post(`/incidents/${id}/comments`, {
      content,
      isInternal,
    });
    return response.data;
  },

  async deleteComment(id, commentId) {
    const response = await api.delete(`/incidents/${id}/comments/${commentId}`);
    return response.data;
  },

  async getActivity(id) {
    const response = await api.get(`/incidents/${id}/activity`);
    return response.data;
  },
};

export default incidentService;
