import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function PrivateRoute({ children }) {
  const { user, hasFetchedUser } = useAuthStore();

  if (!hasFetchedUser) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return user ? children : <Navigate to="/login" replace />;
}
