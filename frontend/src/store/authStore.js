import { create } from 'zustand';
import { authService } from '../services/authService';

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: false,
  hasFetchedUser: false,
  error: null,

  login: async (credentials) => {
    console.log('[AuthStore] Login attempt:', credentials);
    set({ loading: true, error: null });
    try {
      const res = await authService.login(credentials);
      const userData = res.data.user || res.data;
      console.log('[AuthStore] Login success:', userData);
      set({ user: userData, loading: false, hasFetchedUser: true });
      return userData;
    } catch (err) {
      console.error('[AuthStore] Login error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  logout: async () => {
    console.log('[AuthStore] Logout');
    set({ loading: true });
    try {
      await authService.logout();
      set({ user: null, loading: false });
    } catch (err) {
      console.error('[AuthStore] Logout error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },

  fetchUser: async () => {
    console.log('[AuthStore] Fetching user...');
    set({ loading: true });
    try {
      const res = await authService.getMe();
      console.log('[AuthStore] User fetched:', res.data);
      set({ user: res.data, loading: false, hasFetchedUser: true });
      return res.data;
    } catch (err) {
      console.log('[AuthStore] No user session (expected if not logged in):', err.response?.status);
      set({ user: null, loading: false, hasFetchedUser: true });
      return null;
    }
  },

  clearError: () => set({ error: null }),
}));
