import api from '../services/api';

export const useUserStore = ((set, get) => ({
  users: [],
  loading: false,
  error: null,

  fetchUsers: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get('/users');
      set({ users: res.data, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch users', loading: false });
    }
  },

  createUser: async (userData) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/users', userData);
      set({ users: [res.data, ...get().users], loading: false });
      return res;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to create user', loading: false });
      throw err;
    }
  },

  updateUser: async (id, userData) => {
    set({ loading: true, error: null });
    try {
      const res = await api.put(`/users/${id}`, userData);
      set({
        users: get().users.map(u => u._id === id ? res.data : u),
        loading: false
      });
      return res;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to update user', loading: false });
      throw err;
    }
  },

  deleteUser: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/users/${id}`);
      set({
        users: get().users.filter(u => u._id !== id),
        loading: false
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to delete user', loading: false });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
