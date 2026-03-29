import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientStore } from '../../store/clientStore';

export default function RegisterClient() {
  const [formData, setFormData] = useState({ name: '', phone: '', dob: '' });
  const { registerClient, loading, error, clearError } = useClientStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerClient(formData);
      navigate('/clients');
    } catch (err) {
      // error handled in store
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#002747] mb-1">Register Client</h1>
        <p className="text-[#333333]">Add a new client to your database.</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
          {error}
          <button onClick={clearError} className="float-right font-bold">×</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-[#E0E0E0] space-y-5">
        <div>
          <label className="block text-xs font-medium text-[#333333] mb-1" htmlFor="name">
            Full Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter client name"
            className="w-full px-4 py-2.5 border border-[#E0E0E0] rounded focus:outline-none focus:ring-2 focus:ring-[#002747] focus:border-transparent"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#333333] mb-1" htmlFor="phone">
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+94 XX XXX XXXX"
              className="w-full px-4 py-2.5 border border-[#E0E0E0] rounded focus:outline-none focus:ring-2 focus:ring-[#002747] focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#333333] mb-1" htmlFor="dob">
              Date of Birth
            </label>
            <input
              id="dob"
              name="dob"
              type="date"
              value={formData.dob}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-[#E0E0E0] rounded focus:outline-none focus:ring-2 focus:ring-[#002747] focus:border-transparent"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-[#002747] text-white rounded font-medium text-sm hover:bg-[#003355] transition-colors disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Register Client'}
          </button>
        </div>
      </form>
    </div>
  );
}
