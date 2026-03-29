import { create } from 'zustand';
import { clientService } from '../services/clientService';

export const useClientStore = create((set) => ({
  clients: [],
  currentClient: null,
  loading: false,
  error: null,

  registerClient: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await clientService.register(data);
      console.log('[ClientStore] Registered:', res.data);
      set({ loading: false });
      return res.data;
    } catch (err) {
      console.error('[ClientStore] Register error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  fetchClients: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await clientService.getAll(params);
      set({ clients: res.data, loading: false });
      return res.data;
    } catch (err) {
      console.error('[ClientStore] Fetch error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  getByPhone: async (phone) => {
    set({ loading: true, error: null });
    try {
      const res = await clientService.getByPhone(phone);
      set({ currentClient: res.data, loading: false });
      return res.data;
    } catch (err) {
      if (err.response?.status === 404) {
        set({ currentClient: null, loading: false });
        return null;
      }
      console.error('[ClientStore] getByPhone error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
