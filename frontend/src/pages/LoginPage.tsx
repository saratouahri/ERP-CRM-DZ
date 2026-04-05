import { useState } from 'react';
import { Form, Input, Button, Card, message, Alert } from 'antd';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (values: { username: string; password: string }) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', values);
      localStorage.setItem('token', res.data.token);
      message.success('Connexion réussie');
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Échec de connexion');
      message.error('Erreur d\'authentification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f2f5' }}>
      <Card title="🔐 Connexion ERP/CRM DZ" style={{ width: 400 }}>
        {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 16 }} />}
        <Form onFinish={handleLogin} layout="vertical">
          <Form.Item name="username" label="Nom d'utilisateur" rules={[{ required: true }]}>
            <Input placeholder="admin" />
          </Form.Item>
          <Form.Item name="password" label="Mot de passe" rules={[{ required: true }]}>
            <Input.Password placeholder="test" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Se connecter
            </Button>
          </Form.Item>
        </Form>
        <div style={{ marginTop: 12, fontSize: 12, color: '#666' }}>
          💡 Démo : admin / test
        </div>
      </Card>
    </div>
  );
}
