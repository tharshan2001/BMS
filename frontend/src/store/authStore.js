import { create } from 'zustand';
import { authService } from '../services/authService';

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: false,
  hasFetchedUser: false,
  error: null,

  login: async (credentials) => {
    console.log('[AuthStore] Login attempt:', credentials);
    console.log('[AuthStore] Current state before login:', { user: get().user, loading: get().loading });
    set({ loading: true, error: null });
    try {
      console.log('[AuthStore] Calling authService.login...');
      const res = await authService.login(credentials);
      console.log('[AuthStore] authService.login returned:', res);
      console.log('[AuthStore] Response data:', res.data);
      const userData = res.data.user || res.data;
      const normalizedUser = {
        ...userData,
        _id: userData._id || userData.id
      };
      console.log('[AuthStore] Normalized user:', normalizedUser);
      console.log('[AuthStore] Setting state...');
      set({ user: normalizedUser, loading: false, hasFetchedUser: true });
      console.log('[AuthStore] State after set:', { user: get().user, loading: get().loading });
      return normalizedUser;
    } catch (err) {
      console.error('[AuthStore] Login error:', err);
      console.error('[AuthStore] Error response:', err.response?.data);
      console.error('[AuthStore] Error message:', err.message);
      const errorMsg = err.response?.data?.message || err.message;
      set({ error: errorMsg, loading: false });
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
