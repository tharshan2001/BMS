import { create } from 'zustand';
import { billService } from '../services/billService';

export const useBillStore = create((set) => ({
  bills: [],
  currentBill: null,
  summary: null,
  loading: false,
  error: null,

  fetchBills: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await billService.getAll(params);
      set({ bills: res.data, loading: false });
      return res.data;
    } catch (err) {
      console.error('[BillStore] Fetch error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  fetchSummary: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await billService.getSummary(params);
      set({ summary: res.data, loading: false });
      return res.data;
    } catch (err) {
      console.error('[BillStore] Summary error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  createBill: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await billService.create(data);
      console.log('[BillStore] Created:', res.data);
      set({ loading: false });
      return res.data;
    } catch (err) {
      console.error('[BillStore] Create error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  recordPayment: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const res = await billService.recordPayment(id, data);
      console.log('[BillStore] Payment recorded:', res.data);
      set({ loading: false });
      return res.data;
    } catch (err) {
      console.error('[BillStore] Payment error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  deleteBill: async (id) => {
    set({ loading: true, error: null });
    try {
      await billService.delete(id);
      set({ loading: false });
    } catch (err) {
      console.error('[BillStore] Delete error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
