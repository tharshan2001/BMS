import { Outlet } from 'react-router-dom';
import { Layout as AntdLayout, ConfigProvider } from 'antd';
import Sidebar from './Sidebar';
import { useAuthStore } from '../../store/authStore';
import { Bell, User } from 'lucide-react';

const { Header, Content } = AntdLayout;

export default function MainLayout() {
  const { user, logout } = useAuthStore();

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#002747',
          colorSuccess: '#27AE60',
          colorWarning: '#FDB913',
          colorError: '#E74C3C',
          colorBgContainer: '#FFFFFF',
          colorBgLayout: '#FFFFFF',
          colorText: '#1A1A1A',
          colorTextSecondary: '#333333',
          colorBorder: '#E0E0E0',
          fontFamily: 'inherit',
          borderRadius: 8,
        },
        components: {
          Menu: {
            itemBg: 'transparent',
            itemSelectedBg: 'rgba(0, 39, 71, 0.1)',
            itemSelectedColor: '#002747',
            itemHoverBg: 'rgba(0, 39, 71, 0.05)',
            itemActiveBg: 'rgba(0, 39, 71, 0.08)',
          },
          Button: {
            colorPrimary: '#002747',
            colorPrimaryHover: '#003355',
            colorPrimaryActive: '#001a33',
          },
          Table: {
            headerBg: '#F8F9FA',
            headerColor: '#002747',
            rowHoverBg: 'rgba(0, 39, 71, 0.02)',
          },
          Card: {
            colorBgContainer: '#FFFFFF',
          },
          Modal: {
            colorBgElevated: '#FFFFFF',
          },
          Segmented: {
            itemSelectedBg: '#002747',
            itemSelectedColor: '#FFFFFF',
          },
        },
      }}
    >
      <AntdLayout className="min-h-screen">
        <Sidebar />
        <AntdLayout>
          <Header
            style={{
              backgroundColor: '#002747',
              padding: '0 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              height: 56,
              lineHeight: '56px',
            }}
          >
            <div className="flex items-center gap-4">
              <button className="text-white/70 hover:text-white transition-colors">
                <Bell size={20} />
              </button>
              <div className="flex items-center gap-2 text-white">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <User size={16} />
                </div>
                <span className="text-sm font-medium">{user?.username}</span>
              </div>
            </div>
          </Header>
          <Content className="p-6 bg-[#F8F9FA]">
            <Outlet />
          </Content>
        </AntdLayout>
      </AntdLayout>
    </ConfigProvider>
  );
}
