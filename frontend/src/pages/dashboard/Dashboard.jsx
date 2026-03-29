import { useAuthStore } from '../../store/authStore';

export default function Dashboard() {
  const { user } = useAuthStore();

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#002747] mb-4">Dashboard</h1>
      <div className="bg-white p-6 rounded-lg border border-[#E0E0E0]">
        <p className="text-[#333333]">Welcome, {user?.username}!</p>
        <p className="text-[#333333]">Role: {user?.role}</p>
      </div>
    </div>
  );
}
