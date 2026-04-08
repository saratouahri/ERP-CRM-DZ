import { ConfigProvider, Spin } from 'antd';
import arEG from 'antd/locale/ar_EG';
import frFR from 'antd/locale/fr_FR';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ContactsPage from './pages/ContactsPage';
import ContractsPage from './pages/ContractsPage';
import TicketsPage from './pages/TicketsPage';
import WorkflowsPage from './pages/WorkflowsPage';
import MainLayout from './components/MainLayout';
import LoginPage from './pages/LoginPage';

// Composant de protection de route
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

function App() {
  const { i18n } = useTranslation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Petit délai pour éviter les flashs
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const locale = i18n.language === 'ar' ? arEG : frFR;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  return (
    <ConfigProvider locale={locale} direction={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<MainLayout />}>
            <Route path="/" element={<ContactsPage />} />
            <Route path="/contracts" element={<ContractsPage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/workflows" element={<WorkflowsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}
export default App;