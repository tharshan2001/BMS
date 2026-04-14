import api from './api';

export const ledgerService = {
  createExpense: (data) => api.post('/ledger/expense', data),
  getAll: (params) => api.get('/ledger', { params }),
  getById: (id) => api.get(`/ledger/${id}`),
  getSummary: () => api.get('/ledger/summary'),
  update: (id, data) => api.put(`/ledger/${id}`, data),
  delete: (id) => api.delete(`/ledger/${id}`),
};