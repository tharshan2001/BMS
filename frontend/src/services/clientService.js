import api from './api';

export const clientService = {
  register: (data) => api.post('/clients', data),
  getAll: (params) => api.get('/clients', { params }),
  getById: (id) => api.get(`/clients/${id}`),
  getByPhone: (phone) => api.get(`/clients/phone/${phone}`),
  update: (id, data) => api.put(`/clients/${id}`, data),
};
