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
  Wallet,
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
    {
      key: 'expenses',
      icon: <Wallet size={18} />,
      label: <Link to="/expenses">Expenses</Link>,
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
      width={220}
      className="h-screen sticky top-0 relative z-20"
      style={{ backgroundColor: '#FFFFFF', borderRight: '1px solid #E0DFDC' }}
      theme="light"
    >
      <div className="h-[52px] flex items-center justify-center border-b border-[#E0DFDC]">
        <img 
          src="/logo.png" 
          alt="Logo" 
          className={`h-8 w-auto transition-all ${collapsed ? 'w-8' : 'w-28'}`}
        />
      </div>

      <Menu
        defaultSelectedKeys={['dashboard']}
        mode="inline"
        items={items}
        className="border-none font-medium mt-2"
        style={{ backgroundColor: 'transparent', color: '#666666' }}
      />

      <div className="absolute bottom-4 w-full px-4">
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 text-[#666666] hover:text-[#CC101F] transition-colors w-full p-2 rounded ${
            collapsed ? 'justify-center' : 'justify-start'
          } hover:bg-[#F3F2EF]`}
        >
          <LogOut size={18} />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </Sider>
  );
};

export default Sidebar;
