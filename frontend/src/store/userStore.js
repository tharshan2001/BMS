import { create } from 'zustand';
import { userService } from '../services/userService';

export const useUserStore = create((set, get) => ({
  users: [],
  loading: false,
  error: null,

  fetchUsers: async () => {
    console.log('[UserStore] Fetching users...');
    set({ loading: true, error: null });
    try {
      const res = await userService.getAll();
      console.log('[UserStore] Users fetched:', res.data);
      set({ users: res.data, loading: false });
    } catch (err) {
      console.error('[UserStore] Fetch error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || 'Failed to fetch users', loading: false });
      throw err;
    }
  },

  createUser: async (userData) => {
    console.log('[UserStore] Creating user:', userData);
    set({ loading: true, error: null });
    try {
      const res = await userService.create(userData);
      console.log('[UserStore] User created:', res.data);
      set({ users: [res.data, ...get().users], loading: false });
      return res;
    } catch (err) {
      console.error('[UserStore] Create error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || 'Failed to create user', loading: false });
      throw err;
    }
  },

  updateUser: async (id, userData) => {
    console.log('[UserStore] Updating user:', id, userData);
    set({ loading: true, error: null });
    try {
      const res = await userService.update(id, userData);
      console.log('[UserStore] User updated:', res.data);
      set({
        users: get().users.map(u => u._id === id ? res.data : u),
        loading: false
      });
      return res;
    } catch (err) {
      console.error('[UserStore] Update error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || 'Failed to update user', loading: false });
      throw err;
    }
  },

  deleteUser: async (id) => {
    console.log('[UserStore] Deleting user:', id);
    set({ loading: true, error: null });
    try {
      await userService.delete(id);
      console.log('[UserStore] User deleted:', id);
      set({
        users: get().users.filter(u => u._id !== id),
        loading: false
      });
    } catch (err) {
      console.error('[UserStore] Delete error:', err.response?.data || err.message);
      set({ error: err.response?.data?.message || 'Failed to delete user', loading: false });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
