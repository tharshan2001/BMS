import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/auth/Login';
import MainLayout from './components/layout/Layout';
import PrivateRoute from './components/common/PrivateRoute';
import Dashboard from './pages/dashboard/Dashboard';
import RegisterClient from './pages/clients/RegisterClient';
import Bills from './pages/bills/Bills';

function App() {
  const { fetchUser, hasFetchedUser } = useAuthStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (!hasFetchedUser) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="clients" element={<RegisterClient />} />
          <Route path="bills" element={<Bills />} />
          <Route path="ledger" element={<div>Ledger Page</div>} />
          <Route path="photo-income" element={<div>Photo Income Page</div>} />
          <Route path="product-sales" element={<div>Product Sales Page</div>} />
          <Route path="users" element={<div>Users Page</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
