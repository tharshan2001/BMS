import { Outlet } from 'react-router-dom';
import { Layout as AntdLayout, ConfigProvider } from 'antd';
import Sidebar from './Sidebar';
import { useAuthStore } from '../../store/authStore';
import { Bell, User } from 'lucide-react';

const { Header, Content } = AntdLayout;

export default function MainLayout() {
  const { user } = useAuthStore();

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#0A66C2',
          colorSuccess: '#057642',
          colorWarning: '#9E5000',
          colorError: '#CC101F',
          colorBgContainer: '#FFFFFF',
          colorBgLayout: '#F3F2EF',
          colorText: '#191919',
          colorTextSecondary: '#666666',
          colorBorder: '#E0DFDC',
          borderRadius: 4,
        },
        components: {
          Menu: {
            itemBg: 'transparent',
            itemSelectedBg: '#E7F3FF',
            itemSelectedColor: '#0A66C2',
            itemHoverBg: '#F3F2EF',
            itemActiveBg: '#E7F3FF',
          },
          Button: {
            colorPrimary: '#0A66C2',
            colorPrimaryHover: '#004182',
            colorPrimaryActive: '#004182',
          },
          Table: {
            headerBg: '#F3F2EF',
            headerColor: '#191919',
            rowHoverBg: '#F3F2EF',
          },
          Card: {
            colorBgContainer: '#FFFFFF',
          },
          Modal: {
            colorBgElevated: '#FFFFFF',
          },
          Segmented: {
            itemSelectedBg: '#0A66C2',
            itemSelectedColor: '#FFFFFF',
          },
          Input: {
            colorBgContainer: '#FFFFFF',
            colorBorder: '#E0DFDC',
            activeBorderColor: '#0A66C2',
            hoverBorderColor: '#0A66C2',
          },
        },
      }}
    >
      <AntdLayout className="h-screen overflow-hidden">
        <Sidebar />
        <AntdLayout>
          <Header
            style={{
              backgroundColor: '#FFFFFF',
              padding: '0 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              height: 52,
              lineHeight: '52px',
              borderBottom: '1px solid #E0DFDC',
            }}
          >
            <div className="flex items-center gap-4">
              <button className="text-[#666666] hover:text-[#0A66C2] transition-colors">
                <Bell size={20} />
              </button>
              <div className="flex items-center gap-2 text-[#191919]">
                <div className="w-8 h-8 rounded-full bg-[#0A66C2] flex items-center justify-center">
                  <User size={16} className="text-white" />
                </div>
                <span className="text-sm font-medium">{user?.username}</span>
              </div>
            </div>
          </Header>
          <Content className="p-6 bg-[#F3F2EF] overflow-y-auto">
            <Outlet />
          </Content>
        </AntdLayout>
      </AntdLayout>
    </ConfigProvider>
  );
}
