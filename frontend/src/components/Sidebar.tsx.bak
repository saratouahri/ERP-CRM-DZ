import { Layout, Menu, Avatar, Dropdown, theme } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  UserOutlined, FileTextOutlined, TagOutlined,
  ProjectOutlined, DashboardOutlined, LogoutOutlined,
  GlobalOutlined, MenuFoldOutlined, MenuUnfoldOutlined
} from '@ant-design/icons';
import { useState } from 'react';

const { Sider } = Layout;

interface SidebarProps { collapsed: boolean; onToggle: () => void }

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const menuItems = [
    { key: '/', icon: <UserOutlined />, label: 'Contacts' },
    { key: '/contracts', icon: <FileTextOutlined />, label: 'Contrats' },
  { key: '/tickets', icon: <TagOutlined />, label: 'Tickets' },
  { key: '/workflows', icon: <ProjectOutlined />, label: 'Workflows' },
  ];

  const handleMenuClick = ({ key }: { key: string }) => navigate(key);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const toggleLang = () => {
    const newLang = i18n.language === 'fr' ? 'ar' : 'fr';
    i18n.changeLanguage(newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    setLangMenuOpen(false);
  };

  const langItems = [{ key: 'fr', label: '🇫🇷 Français' }, { key: 'ar', label: '🇩🇿 العربية' }];

  return (
    <Sider 
      trigger={null} 
      collapsible 
      collapsed={collapsed}
      style={{ 
        background: token.colorBgContainer, 
        borderRight: `1px solid ${token.colorBorder}`,
        overflow: 'auto', 
        height: '100vh', 
        position: 'sticky', 
        top: 0,
        zIndex: 100
      }}
    >
      {/* Logo / Header */}
      <div style={{ 
        height: 64, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: collapsed ? 'center' : 'space-between',
        padding: '0 16px',
        borderBottom: `1px solid ${token.colorBorder}`,
        background: token.colorPrimary,
        color: '#fff'
      }}>
        {!collapsed && <span style={{ fontWeight: 600, fontSize: 16 }}>ERP/CRM DZ</span>}
        <Dropdown 
          menu={{ items: langItems, onClick: toggleLang }} 
          trigger={['click']} 
          open={langMenuOpen}
          onOpenChange={setLangMenuOpen}
        >
          <GlobalOutlined style={{ fontSize: 18, cursor: 'pointer', color: '#fff' }} />
        </Dropdown>
      </div>

      {/* Menu Navigation */}
      <Menu
        theme="light"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
        style={{ borderRight: 0 }}
      />

      {/* Footer: User + Logout */}
      <div style={{ 
        position: 'absolute', 
        bottom: 0, 
        width: '100%', 
        padding: 12, 
        borderTop: `1px solid ${token.colorBorder}`,
        background: token.colorBgContainer
      }}>
        <Dropdown menu={{ items: [{ key: 'logout', icon: <LogoutOutlined />, label: 'Déconnexion', onClick: handleLogout }] }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '4px 8px', borderRadius: 6 }}>
            <Avatar size="small" icon={<UserOutlined />} style={{ background: token.colorPrimary }} />
            {!collapsed && <span style={{ fontSize: 13 }}>admin</span>}
          </div>
        </Dropdown>
      </div>
    </Sider>
  );
}
