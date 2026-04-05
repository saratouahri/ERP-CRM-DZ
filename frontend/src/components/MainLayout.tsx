import { Layout, Button, theme } from 'antd';
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import Sidebar from './Sidebar';

const { Header, Content } = Layout;

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { token } = theme.useToken();
  const navigate = useNavigate();

  // Rediriger vers /login si pas de token
  if (!localStorage.getItem('token')) {
    navigate('/login');
    return null;
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      
      <Layout>
        <Header style={{ 
          background: token.colorBgContainer, 
          padding: '0 24px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          borderBottom: `1px solid ${token.colorBorder}`,
          position: 'sticky',
          top: 0,
          zIndex: 99
        }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16, width: 40, height: 40 }}
          />
          <div style={{ fontSize: 14, color: token.colorTextSecondary }}>
            🇩🇿 ERP/CRM — Secteur Public Algérien
          </div>
        </Header>

        <Content style={{ padding: 24, background: token.colorBgLayout, minHeight: 'calc(100vh - 128px)' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
