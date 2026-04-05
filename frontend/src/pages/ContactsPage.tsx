import { useState, useEffect } from 'react';
import { 
  Table, Button, Modal, Form, Input, Select, Space, message, 
  Popconfirm, Tag, Typography 
} from 'antd';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';

const { Text } = Typography;

interface Contact { 
  id: number; 
  firstName: string; 
  lastName: string; 
  email: string; 
  phone?: string; 
  status: 'ACTIVE' | 'INACTIVE' | 'PROSPECT';
  createdAt?: string;
}

export default function ContactsPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form] = Form.useForm();

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/contacts', { params: { page: 0, size: 20, sort: 'id,desc' } });
      setData(res.data.content || res.data);
    } catch (err) {
      console.error('Fetch error:', err);
      message.error('Erreur de chargement des contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchContacts(); }, []);

  // Ouvrir le modal : CREATE ou UPDATE
  const openModal = (contact?: Contact) => {
    setEditing(contact || null);
    if (contact) {
      form.setFieldsValue(contact);
    } else {
      form.resetFields();
    }
    setModalOpen(true);
  };

  // Soumettre le formulaire
  const handleSubmit = async (values: any) => {
    try {
      if (editing) {
        // UPDATE
        await api.put(`/contacts/${editing.id}`, values);
        message.success('Contact mis à jour avec succès');
      } else {
        // CREATE
        await api.post('/contacts', values);
        message.success('Contact créé avec succès');
      }
      setModalOpen(false);
      form.resetFields();
      fetchContacts();
    } catch (err: any) {
      console.error('Submit error:', err.response?.data);
      const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Erreur serveur';
      message.error(errorMsg);
    }
  };

  // Supprimer un contact
  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/contacts/${id}`);
      message.success('Contact supprimé');
      fetchContacts();
    } catch {
      message.error('Erreur lors de la suppression');
    }
  };

  // Statut avec badge couleur
  const statusTag = (status: string) => {
    const colors: Record<string, string> = {
      ACTIVE: 'green',
      INACTIVE: 'red',
      PROSPECT: 'blue'
    };
    const labels: Record<string, string> = {
      ACTIVE: 'Actif',
      INACTIVE: 'Inactif',
      PROSPECT: 'Prospect'
    };
    return <Tag color={colors[status]}>{labels[status] || status}</Tag>;
  };

  const columns = [
    { title: t('firstName'), dataIndex: 'firstName', key: 'firstName', sorter: (a: Contact, b: Contact) => a.firstName.localeCompare(b.firstName) },
    { title: t('lastName'), dataIndex: 'lastName', key: 'lastName' },
    { title: t('email'), dataIndex: 'email', key: 'email', render: (email: string) => <Text copyable>{email}</Text> },
    { title: t('phone'), dataIndex: 'phone', key: 'phone' },
    { title: t('status'), dataIndex: 'status', key: 'status', render: statusTag, filters: [
        { text: 'Actif', value: 'ACTIVE' },
        { text: 'Inactif', value: 'INACTIVE' },
        { text: 'Prospect', value: 'PROSPECT' }
      ], onFilter: (value: any, record: Contact) => record.status === value },
    { 
      title: t('actions'), 
      key: 'actions', 
      width: 180,
      render: (_: any, record: Contact) => (
        <Space size="small">
          <Button size="small" onClick={() => openModal(record)}>{t('edit')}</Button>
          <Popconfirm 
            title="Supprimer ce contact ?" 
            onConfirm={() => handleDelete(record.id)}
            okText="Oui" cancelText="Non"
          >
            <Button size="small" danger>{t('delete')}</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>{t('contacts')}</h1>
        <Button type="primary" onClick={() => openModal()}>+ {t('add')}</Button>
      </div>

      <Table 
        columns={columns} 
        dataSource={data} 
        loading={loading} 
        rowKey="id" 
        pagination={{ pageSize: 10, showSizeChanger: true }}
      />

      <Modal 
        open={modalOpen} 
        onCancel={() => setModalOpen(false)} 
        onOk={form.submit}
        title={editing ? `✏️ Modifier ${editing.firstName}` : `➕ Nouveau contact`}
        okText={editing ? 'Mettre à jour' : 'Créer'}
      >
        <Form 
          form={form} 
          layout="vertical" 
          onFinish={handleSubmit}
          initialValues={{ status: 'ACTIVE' }}
        >
          <Form.Item 
            name="firstName" 
            label={t('firstName')} 
            rules={[
              { required: true, message: 'Le prénom est requis' },
              { min: 2, message: 'Minimum 2 caractères' }
            ]}
          >
            <Input placeholder="Ex: Ahmed" />
          </Form.Item>

          <Form.Item 
            name="lastName" 
            label={t('lastName')} 
            rules={[
              { required: true, message: 'Le nom est requis' },
              { min: 2, message: 'Minimum 2 caractères' }
            ]}
          >
            <Input placeholder="Ex: Benali" />
          </Form.Item>

          <Form.Item 
            name="email" 
            label={t('email')} 
            rules={[
              { required: true, message: 'L\'email est requis' },
              { type: 'email', message: 'Format d\'email invalide' }
            ]}
          >
            <Input placeholder="exemple@domain.dz" />
          </Form.Item>

          <Form.Item name="phone" label={t('phone')}>
            <Input placeholder="+213 555 123 456" />
          </Form.Item>

          <Form.Item name="status" label={t('status')}>
            <Select options={[
              { value: 'ACTIVE', label: 'Actif' },
              { value: 'INACTIVE', label: 'Inactif' },
              { value: 'PROSPECT', label: 'Prospect' }
            ]} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}