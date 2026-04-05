import { ConfigProvider } from 'antd';
import arEG from 'antd/locale/ar_EG';
import frFR from 'antd/locale/fr_FR';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, Space, message, Tag, Popconfirm, Typography } from 'antd';
import api from '../api/axios';
import dayjs from 'dayjs';
const { Text } = Typography;

interface Contract { id: number; title: string; startDate: string; endDate?: string; type: string; status: string; amount?: number; contact?: { id: number; email: string } }

export default function ContractsPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Contract | null>(null);
  const [contacts, setContacts] = useState<{id:number; email:string}[]>([]);
  const [form] = Form.useForm();

  const fetch = async () => {
    setLoading(true);
    try {
      const [contractsRes, contactsRes] = await Promise.all([
        api.get('/contracts', { params: { page: 0, size: 20, sort: 'id,desc' } }),
        api.get('/contacts', { params: { size: 1000 } })
      ]);
      setData(contractsRes.data.content || contractsRes.data);
      setContacts(contactsRes.data.content || contactsRes.data);
    } catch { message.error('Erreur de chargement'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const openModal = (c?: Contract) => {
    setEditing(c || null);
    if (c) {
      form.setFieldsValue({ ...c, contactId: c.contact?.id, startDate: dayjs(c.startDate), endDate: c.endDate ? dayjs(c.endDate) : undefined });
    } else { form.resetFields(); form.setFieldValue('status', 'DRAFT'); }
    setModalOpen(true);
  };

  const handleSubmit = async (v: any) => {
    try {
      const payload = { ...v, contact: { id: v.contactId }, startDate: v.startDate?.format('YYYY-MM-DD'), endDate: v.endDate?.format('YYYY-MM-DD') };
      delete payload.contactId;
      if (editing) await api.put(`/contracts/${editing.id}`, payload);
      else await api.post('/contracts', payload);
      message.success(editing ? 'Contrat mis à jour' : 'Contrat créé');
      setModalOpen(false); fetch();
    } catch (err: any) { message.error(err.response?.data?.error || 'Erreur serveur'); }
  };

  const cols = [
    { title: 'Titre', dataIndex: 'title', render: (v:string) => <Text strong>{v}</Text> },
    { title: 'Contact', dataIndex: ['contact','email'], render: (v:string) => v ? <Text copyable>{v}</Text> : '-' },
    { title: 'Type', dataIndex: 'type' },
    { title: 'Statut', dataIndex: 'status', render: (v:string) => <Tag color={{DRAFT:'default',ACTIVE:'blue',EXPIRED:'red',CANCELLED:'gray'}[v]}>{v}</Tag> },
    { title: 'Montant', dataIndex: 'amount', render: (v:number) => v ? `${v.toLocaleString()} DZD` : '-' },
    { title: t('actions'), render: (_:any, r:Contract) => (
      <Space><Button size="small" onClick={()=>openModal(r)}>{t('edit')}</Button>
      <Popconfirm title="Supprimer ?" onConfirm={()=>api.delete(`/contracts/${r.id}`).then(fetch)}><Button size="small" danger>{t('delete')}</Button></Popconfirm></Space>
    )}
  ];

  const { i18n } = useTranslation();
  const locale = i18n.language === "ar" ? arEG : frFR;
  const direction = i18n.language === "ar" ? "rtl" : "ltr";

  return (
    <ConfigProvider locale={locale} direction={direction}>

    <div style={{padding:24}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:16}}><h1 style={{margin:0}}>Contrats</h1><Button type="primary" onClick={()=>openModal()}>+ Ajouter</Button></div>
      <Table columns={cols} dataSource={data} loading={loading} rowKey="id" pagination={{pageSize:10}} />
      <Modal open={modalOpen} onCancel={()=>setModalOpen(false)} onOk={form.submit} title={editing ? '✏️ Modifier' : '➕ Nouveau'} width={600}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="title" label="Titre" rules={[{required:true}]}><Input /></Form.Item>
          <Form.Item name="contactId" label="Client"><Select showSearch optionFilterProp="children" options={contacts.map(c=>({value:c.id, label:c.email}))} /></Form.Item>
          <div style={{display:'flex',gap:12}}>
            <Form.Item name="startDate" label="Début" rules={[{required:true}]} style={{flex:1}}><DatePicker style={{width:'100%'}} /></Form.Item>
            <Form.Item name="endDate" label="Fin" style={{flex:1}}><DatePicker style={{width:'100%'}} /></Form.Item>
          </div>
          <div style={{display:'flex',gap:12}}>
            <Form.Item name="type" label="Type" rules={[{required:true}]} style={{flex:1}}>
              <Select options={[{value:'ABONNEMENT',label:'Abonnement'},{value:'MAINTENANCE',label:'Maintenance'},{value:'PRESTATION',label:'Prestation'}]} /></Form.Item>
            <Form.Item name="status" label="Statut" style={{flex:1}}>
              <Select options={[{value:'DRAFT',label:'Brouillon'},{value:'ACTIVE',label:'Actif'},{value:'EXPIRED',label:'Expiré'},{value:'CANCELLED',label:'Annulé'}]} /></Form.Item>
          </div>
          <Form.Item name="amount" label="Montant (DZD)"><Input type="number" prefix="DA" /></Form.Item>
        </Form>
      </Modal>
    </div>
    </ConfigProvider>
  );
}
