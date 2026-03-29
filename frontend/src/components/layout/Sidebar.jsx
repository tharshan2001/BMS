import { useState } from 'react';
import { Layout, Menu } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  BookOpen,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const { Sider } = Layout;

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const items = [
    {
      key: 'dashboard',
      icon: <LayoutDashboard size={18} />,
      label: <Link to="/dashboard">Dashboard</Link>,
    },
    {
      key: 'clients',
      icon: <Users size={18} />,
      label: <Link to="/clients">Clients</Link>,
    },
    {
      key: 'bills',
      icon: <FileText size={18} />,
      label: <Link to="/bills">Bills</Link>,
    },
    {
      key: 'ledger',
      icon: <BookOpen size={18} />,
      label: <Link to="/ledger">Ledger</Link>,
    },
    ...(user?.role === 'admin'
      ? [
          {
            key: 'users',
            icon: <Settings size={18} />,
            label: <Link to="/users">Users</Link>,
          },
        ]
      : []),
  ];

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      width={260}
      className="min-h-screen relative z-20"
      style={{ backgroundColor: '#F8F9FA' }}
      theme="light"
    >
      <div className="h-14 flex items-center justify-center border-b border-white/20 bg-[#002747]">
        <img 
          src="/logoW.png" 
          alt="Logo" 
          className={`h-13 w-auto transition-all ${collapsed ? 'w-8' : 'w-28'}`}
        />
      </div>

      <Menu
        defaultSelectedKeys={['dashboard']}
        mode="inline"
        items={items}
        className="border-none px-2 font-medium bg-transparent"
        style={{ backgroundColor: 'transparent' }}
      />

      <div className="absolute bottom-16 w-full px-4">
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 text-[#333333] hover:text-red-600 transition-colors w-full p-2 ${
            collapsed ? 'justify-center' : 'justify-start'
          }`}
        >
          <LogOut size={18} />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </Sider>
  );
};

export default Sidebar;
