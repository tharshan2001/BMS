import { useAuthStore } from '../../store/authStore';

export default function Dashboard() {
  const { user } = useAuthStore();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-[#191919] mb-6">Home</h1>
      <div className="bg-white p-6 rounded-lg border border-[#E0DFDC]">
        <p className="text-[#191919] text-lg">Welcome back, <span className="font-semibold">{user?.username}</span>!</p>
        <p className="text-[#666666] mt-2">Role: {user?.role}</p>
      </div>
    </div>
  );
}
