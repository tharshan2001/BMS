import api from './api';

export const billService = {
  create: (data) => api.post('/bills', data),
  getAll: (params) => api.get('/bills', { params }),
  getById: (id) => api.get(`/bills/${id}`),
  getSummary: (params) => api.get('/bills/summary', { params }),
  getClientBills: (clientId) => api.get(`/bills/client/${clientId}`),
  recordPayment: (id, data) => api.post(`/bills/${id}/payment`, data),
  delete: (id) => api.delete(`/bills/${id}`),
};
