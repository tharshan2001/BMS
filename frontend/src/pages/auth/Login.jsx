import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const { login, loading, error, clearError, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const usernameInput = document.getElementById('username-input');
      const passwordInput = document.getElementById('password-input');
      if (usernameInput) usernameInput.value = form.username;
      if (passwordInput) passwordInput.value = form.password;
    }, 100);
    return () => clearTimeout(timer);
  }, [form]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const username = form.username.trim();
    const password = form.password;
    if (!username || !password) return;
    try {
      await login({ username, password });
    } catch (err) {}
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F3F2EF]">
      <div className="bg-white p-8 rounded-lg shadow-sm w-[28rem] border border-[#E0DFDC]">
        <div className="flex justify-center mb-6">
          <img src="/logo.png" alt="Logo" className="h-10 w-auto" />
        </div>
        <h2 className="text-xl font-semibold mb-6 text-center text-[#191919]">Sign in</h2>
        {error && (
          <div className="mb-4 p-3 bg-[#FEF3F2] border border-[#CC101F] text-[#CC101F] rounded text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#191919] mb-1">Username</label>
            <input
              id="username-input"
              type="text"
              name="username"
              autoComplete="off"
              onChange={handleChange}
              className="w-full px-3 py-2.5 border border-[#E0DFDC] rounded focus:outline-none focus:ring-2 focus:ring-[#0A66C2] text-[#191919]"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#191919] mb-1">Password</label>
            <input
              id="password-input"
              type="password"
              name="password"
              autoComplete="off"
              onChange={handleChange}
              className="w-full px-3 py-2.5 border border-[#E0DFDC] rounded focus:outline-none focus:ring-2 focus:ring-[#0A66C2] text-[#191919]"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0A66C2] text-white py-2.5 rounded-full font-semibold hover:bg-[#004182] disabled:opacity-50 transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
