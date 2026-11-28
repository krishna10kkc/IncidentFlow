import api from './api';

export const dashboardService = {
  async getStats() {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  async getTrends() {
    const response = await api.get('/dashboard/trends');
    return response.data;
  },

  async getTechnicianWorkload() {
    const response = await api.get('/dashboard/technician-workload');
    return response.data;
  },
};

export default dashboardService;
