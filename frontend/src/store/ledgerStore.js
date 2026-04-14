import { create } from 'zustand';
import { ledgerService } from '../services/ledgerService';

export const useLedgerStore = create((set) => ({
  entries: [],
  summary: null,
  loading: false,
  error: null,

  createExpense: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await ledgerService.createExpense(data);
      console.log('[LedgerStore] Expense created:', res.data);
      set({ loading: false });
      return res.data;
    } catch (err) {
      console.error('[LedgerStore] Create expense error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  fetchEntries: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await ledgerService.getAll(params);
      set({ entries: res.data, loading: false });
      return res.data;
    } catch (err) {
      console.error('[LedgerStore] Fetch error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  fetchSummary: async () => {
    set({ loading: true, error: null });
    try {
      const res = await ledgerService.getSummary();
      set({ summary: res.data, loading: false });
      return res.data;
    } catch (err) {
      console.error('[LedgerStore] Summary error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));