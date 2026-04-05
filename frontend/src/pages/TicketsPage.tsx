import { ConfigProvider } from 'antd';
import arEG from 'antd/locale/ar_EG';
import frFR from 'antd/locale/fr_FR';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, message, Tag, Popconfirm, Typography } from 'antd';
import api from '../api/axios';
const { Text } = Typography;

interface Ticket { id: number; subject: string; description: string; priority: string; status: string; assignedTo?: string; contact?: { id: number; email: string }; resolvedAt?: string }

export default function TicketsPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Ticket | null>(null);
  const [contacts, setContacts] = useState<{id:number; email:string}[]>([]);
  const [form] = Form.useForm();

  const fetch = async () => {
    setLoading(true);
    try {
      const [ticketsRes, contactsRes] = await Promise.all([
        api.get('/tickets', { params: { page: 0, size: 20, sort: 'id,desc' } }),
        api.get('/contacts', { params: { size: 1000 } })
      ]);
      setData(ticketsRes.data.content || ticketsRes.data);
      setContacts(contactsRes.data.content || contactsRes.data);
    } catch { message.error('Erreur de chargement'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const openModal = (t?: Ticket) => {
    setEditing(t || null);
    if (t) form.setFieldsValue({ ...t, contactId: t.contact?.id });
    else { form.resetFields(); form.setFieldValue('priority','MEDIUM'); form.setFieldValue('status','OPEN'); }
    setModalOpen(true);
  };

  const handleSubmit = async (v: any) => {
    try {
      const payload = { ...v, contact: { id: v.contactId } };
      delete payload.contactId;
      if (editing) await api.put(`/tickets/${editing.id}`, payload);
      else await api.post('/tickets', payload);
      message.success(editing ? 'Ticket mis à jour' : 'Ticket créé');
      setModalOpen(false); fetch();
    } catch (err: any) { message.error(err.response?.data?.error || 'Erreur serveur'); }
  };

  const pColors:Record<string,string> = {LOW:'green',MEDIUM:'blue',HIGH:'orange',CRITICAL:'red'};
  const sColors:Record<string,string> = {OPEN:'default',IN_PROGRESS:'processing',RESOLVED:'success',CLOSED:'gray'};
  const cols = [
    { title: 'Sujet', dataIndex: 'subject', render: (v:string) => <Text strong>{v}</Text> },
    { title: 'Client', dataIndex: ['contact','email'] },
    { title: 'Priorité', dataIndex: 'priority', render: (v:string) => <Tag color={pColors[v]}>{v}</Tag> },
    { title: 'Statut', dataIndex: 'status', render: (v:string) => <Tag color={sColors[v]}>{v}</Tag> },
    { title: 'Assigné à', dataIndex: 'assignedTo' },
    { title: t('actions'), render: (_:any, r:Ticket) => (
      <Space><Button size="small" onClick={()=>openModal(r)}>{t('edit')}</Button>
      <Popconfirm title="Supprimer ?" onConfirm={()=>api.delete(`/tickets/${r.id}`).then(fetch)}><Button size="small" danger>{t('delete')}</Button></Popconfirm></Space>
    )}
  ];

  const { i18n } = useTranslation();
  const locale = i18n.language === "ar" ? arEG : frFR;
  const direction = i18n.language === "ar" ? "rtl" : "ltr";

  return (
    <ConfigProvider locale={locale} direction={direction}>
      <div style={{padding:24}}>
        <div style={{display:'flex',justifyContent:'space-between',marginBottom:16}}><h1 style={{margin:0}}>Tickets</h1><Button type="primary" onClick={()=>openModal()}>+ Créer</Button></div>
        <Table columns={cols} dataSource={data} loading={loading} rowKey="id" pagination={{pageSize:10}} />
        <Modal open={modalOpen} onCancel={()=>setModalOpen(false)} onOk={form.submit} title={editing ? '✏️ Modifier' : '➕ Nouveau'} width={600}>
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Form.Item name="subject" label="Sujet" rules={[{required:true}]}><Input /></Form.Item>
            <Form.Item name="contactId" label="Client"><Select showSearch optionFilterProp="children" options={contacts.map(c=>({value:c.id, label:c.email}))} /></Form.Item>
            <Form.Item name="description" label="Description" rules={[{required:true}]}><Input.TextArea rows={3} /></Form.Item>
            <div style={{display:'flex',gap:12}}>
              <Form.Item name="priority" label="Priorité" style={{flex:1}}><Select options={[{value:'LOW',label:'Basse'},{value:'MEDIUM',label:'Moyenne'},{value:'HIGH',label:'Haute'},{value:'CRITICAL',label:'Critique'}]} /></Form.Item>
              <Form.Item name="status" label="Statut" style={{flex:1}}><Select options={[{value:'OPEN',label:'Ouvert'},{value:'IN_PROGRESS',label:'En cours'},{value:'RESOLVED',label:'Résolu'},{value:'CLOSED',label:'Fermé'}]} /></Form.Item>
            </div>
            <Form.Item name="assignedTo" label="Assigné à"><Input placeholder="Nom du technicien" /></Form.Item>
          </Form>
        </Modal>
      </div>
    </ConfigProvider>
  );
}
