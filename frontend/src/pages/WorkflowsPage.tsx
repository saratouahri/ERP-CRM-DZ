import { ConfigProvider } from 'antd';
import arEG from 'antd/locale/ar_EG';
import frFR from 'antd/locale/fr_FR';
import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Switch, Space, message, Tag, Popconfirm } from 'antd';
import api from '../api/axios';
import { useTranslation } from 'react-i18next';

interface Workflow { id: number; name: string; description?: string; entityType: string; stepsJson: string; active: boolean }

export default function WorkflowsPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Workflow | null>(null);
  const [form] = Form.useForm();

  const fetch = async () => {
    setLoading(true);
    try { const res = await api.get('/workflows', { params: { page: 0, size: 20 } }); setData(res.data.content || res.data); }
    catch { message.error('Erreur de chargement'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const openModal = (w?: Workflow) => {
    setEditing(w || null);
    if (w) form.setFieldsValue(w);
    else { form.resetFields(); form.setFieldValue('entityType','TICKET'); form.setFieldValue('active',true); }
    setModalOpen(true);
  };

  const handleSubmit = async (v: any) => {
    try {
      JSON.parse(v.stepsJson || '[]'); // Validate JSON
      if (editing) await api.put(`/workflows/${editing.id}`, v);
      else await api.post('/workflows', v);
      message.success(editing ? 'Workflow mis à jour' : 'Workflow crée');
      setModalOpen(false); fetch();
    } catch (err: any) {
      if (err instanceof SyntaxError) message.error('Format JSON invalide dans les étapes');
      else message.error(err.response?.data?.error || 'Erreur serveur');
    }
  };

  const cols = [
    { title: 'Nom', dataIndex: 'name' },
    { title: 'Entité', dataIndex: 'entityType', render: (v:string) => <Tag>{v}</Tag> },
    { title: 'Actif', dataIndex: 'active', render: (v:boolean) => v ? <Tag color="green">Oui</Tag> : <Tag>Non</Tag> },
    { title: 'Étapes', dataIndex: 'stepsJson', render: (v:string) => v ? `${v.slice(0,30)}...` : '-' },
    { title: t('actions'), render: (_:any, r:Workflow) => (
      <Space><Button size="small" onClick={()=>openModal(r)}>{t('edit')}</Button>
      <Popconfirm title="Supprimer ?" onConfirm={()=>api.delete(`/workflows/${r.id}`).then(fetch)}><Button size="small" danger>{t('delete')}</Button></Popconfirm></Space>
    )}
  ];

  const { i18n } = useTranslation();
  const locale = i18n.language === "ar" ? arEG : frFR;
  const direction = i18n.language === "ar" ? "rtl" : "ltr";

  return (
    <ConfigProvider locale={locale} direction={direction}>
      <div style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <h1 style={{ margin: 0 }}>Workflows</h1>
          <Button type="primary" onClick={() => openModal()}>+ Créer</Button>
        </div>
        <Table columns={cols} dataSource={data} loading={loading} rowKey="id" pagination={{ pageSize: 10 }} />
        <Modal open={modalOpen} onCancel={() => setModalOpen(false)} onOk={form.submit} title={editing ? '✏️ Modifier' : '➕ Nouveau'} width={600}>
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Form.Item name="name" label="Nom" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="description" label="Description">
              <Input.TextArea rows={2} />
            </Form.Item>
            <Form.Item name="entityType" label="Cible" rules={[{ required: true }]}>
              <Select options={[{ value: 'CONTACT', label: 'Contact' }, { value: 'TICKET', label: 'Ticket' }, { value: 'CONTRACT', label: 'Contrat' }]} />
            </Form.Item>
            <Form.Item name="stepsJson" label="Étapes (JSON)" help="Ex: [{step:tri},{step:validation}]">
              <Input.TextArea rows={4} placeholder='[{"step":"etape1","role":"admin"}]' />
            </Form.Item>
            <Form.Item name="active" label="Activé" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </ConfigProvider>
  );
    
}

