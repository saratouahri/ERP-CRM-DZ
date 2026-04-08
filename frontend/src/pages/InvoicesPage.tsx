import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, Space, message, Tag, Popconfirm, Typography, InputNumber, Divider, Card, Row, Col, Badge } from 'antd';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import { downloadFromBackend } from '../utils/pdfUtils';
import dayjs from 'dayjs';
import { PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
const { Text, Title } = Typography;

interface Invoice { id: number; invoiceNumber: string; contact?: { id: number; email: string; firstName: string; lastName: string }; issueDate: string; dueDate: string; status: string; subtotal: number; taxAmount: number; total: number; taxRate: string; items: InvoiceItem[] }
interface InvoiceItem { id?: number; description: string; quantity: number; unitPrice: number; unit?: string }

export default function InvoicesPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Invoice | null>(null);
  const [contacts, setContacts] = useState<{id:number; email:string; firstName:string; lastName:string}[]>([]);
  const [form] = Form.useForm();
  const [items, setItems] = useState<InvoiceItem[]>([{description:'', quantity:1, unitPrice:0}]);
  const [formReady, setFormReady] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const [invRes, contactsRes] = await Promise.all([
        api.get('/invoices', { params: { page: 0, size: 20, sort: 'id,desc' } }),
        api.get('/contacts', { params: { size: 1000 } })
      ]);
      setData(invRes.data.content || invRes.data);
      setContacts(contactsRes.data.content || contactsRes.data);
    } catch { message.error(t('error_loading') || 'Erreur de chargement'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  // Évite le warning useForm en initialisant uniquement quand le modal s'ouvre
  useEffect(() => {
    if (modalOpen && formReady) {
      if (editing) {
        form.setFieldsValue({ 
          ...editing, contactId: editing.contact?.id,
          issueDate: dayjs(editing.issueDate), dueDate: dayjs(editing.dueDate)
        });
        setItems(editing.items?.length ? editing.items : [{description:'', quantity:1, unitPrice:0}]);
      } else {
        form.resetFields();
        form.setFieldsValue({ status:'DRAFT', taxRate:'TVA_19', issueDate: dayjs(), dueDate: dayjs().add(30, 'day') });
        setItems([{description:'', quantity:1, unitPrice:0}]);
      }
    }
  }, [modalOpen, editing, formReady]);

  const openModal = (inv?: Invoice) => {
    setEditing(inv || null);
    setModalOpen(true);
    // Déclenche l'initialisation au prochain render
    setTimeout(() => setFormReady(true), 50);
  };

  const closeModal = () => {
    setModalOpen(false);
    setFormReady(false);
    setEditing(null);
  };

  const addItem = () => setItems([...items, {description:'', quantity:1, unitPrice:0}]);
  const removeItem = (idx: number) => setItems(items.filter((_,i)=>i!==idx));
  const updateItem = (idx: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items]; newItems[idx] = { ...newItems[idx], [field]: value };
    setItems(newItems);
  };

  const calcSubtotal = () => items.reduce((sum, it) => sum + (it.quantity * it.unitPrice), 0);
  const calcTax = (rate: string) => {
    const rates: Record<string,number> = { TVA_19: 0.19, TVA_9: 0.09, EXEMPT: 0 };
    return calcSubtotal() * (rates[rate] || 0.19);
  };
  const calcTotal = (rate: string) => calcSubtotal() + calcTax(rate);

  const handleSubmit = async (v: any) => {
    try {
      const payload = {
        ...v, contact: { id: v.contactId },
        issueDate: v.issueDate?.format('YYYY-MM-DD'), dueDate: v.dueDate?.format('YYYY-MM-DD'),
        items: items.filter(it => it.description?.trim()),
        subtotal: calcSubtotal(), taxAmount: calcTax(v.taxRate), total: calcTotal(v.taxRate)
      };
      delete payload.contactId;
      if (editing) await api.put(`/invoices/${editing.id}`, payload);
      else await api.post('/invoices', payload);
      message.success(editing ? (t('updated') || 'Mise à jour réussie') : (t('created') || 'Créé avec succès'));
      closeModal(); fetch();
    } catch (err: any) { message.error(err.response?.data?.error || (t('server_error') || 'Erreur serveur')); }
  };

  const cols = [
    { title: t('invoice_number') || 'Numéro', dataIndex: 'invoiceNumber', render: (v:string) => <Text strong>{v}</Text> },
    { title: t('client') || 'Client', dataIndex: ['contact','email'], render: (v:string) => v ? <Text copyable>{v}</Text> : '-' },
    { title: t('issue_date') || 'Émission', dataIndex: 'issueDate', render: (v:string) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('due_date') || 'Échéance', dataIndex: 'dueDate', render: (v:string) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('status') || 'Statut', dataIndex: 'status', render: (v:string) => <Badge status={{DRAFT:'default',SENT:'processing',PAID:'success',OVERDUE:'error',CANCELLED:'default'}[v] as any} text={t(v.toLowerCase()) || v} /> },
    { title: t('total') || 'Total', dataIndex: 'total', render: (v:number) => <Text strong>{v?.toLocaleString('fr-DZ')} DZD</Text> },
    { title: t('actions') || 'Actions', width: 180, render: (_:any, r:Invoice) => (
      <Space>
        <Button size="small" icon={<EyeOutlined />} onClick={()=>message.info('PDF: '+r.invoiceNumber)} />
        <Button size="small" onClick={()=>openModal(r)}>{t('edit') || 'Modifier'}</Button>
        <Popconfirm title={t('confirm_delete') || 'Supprimer ?'} onConfirm={()=>api.delete(`/invoices/${r.id}`).then(fetch)}><Button size="small" danger icon={<DeleteOutlined />} /></Popconfirm>
      </Space>
    )}
  ];

  return (
    <div style={{padding:24}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:16}}>
        <Title level={3} style={{margin:0}}>{t('invoices') || 'Factures'}</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={()=>openModal()}>{t('add') || 'Nouvelle'}</Button>
      </div>
      <Table columns={cols} dataSource={data} loading={loading} rowKey="id" pagination={{pageSize:10}} />
      
      <Modal open={modalOpen} onCancel={closeModal} title={editing ? `✏️ ${t('edit') || 'Modifier'}` : `➕ ${t('add') || 'Nouvelle'}`} width={900} footer={null} destroyOnClose>
        {formReady && (
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Row gutter={16}>
              <Col span={12}><Form.Item name="contactId" label={t('client') || 'Client'} rules={[{required:true}]}><Select showSearch optionFilterProp="children" options={contacts.map(c=>({value:c.id, label:`${c.firstName} ${c.lastName} - ${c.email}`}))} /></Form.Item></Col>
              <Col span={6}><Form.Item name="issueDate" label={t('issue_date') || 'Émission'} rules={[{required:true}]}><DatePicker style={{width:'100%'}} /></Form.Item></Col>
              <Col span={6}><Form.Item name="dueDate" label={t('due_date') || 'Échéance'} rules={[{required:true}]}><DatePicker style={{width:'100%'}} /></Form.Item></Col>
            </Row>
            <Row gutter={16}>
              <Col span={8}><Form.Item name="status" label={t('status') || 'Statut'}><Select options={[{value:'DRAFT',label:t('draft')||'Brouillon'},{value:'SENT',label:t('sent')||'Envoyée'},{value:'PAID',label:t('paid')||'Payée'},{value:'OVERDUE',label:t('overdue')||'En retard'},{value:'CANCELLED',label:t('cancelled')||'Annulée'}]} /></Form.Item></Col>
              <Col span={8}><Form.Item name="taxRate" label={t('tax_rate') || 'TVA'}><Select options={[{value:'TVA_19',label:'TVA 19%'},{value:'TVA_9',label:'TVA 9%'},{value:'EXEMPT',label:'Exonéré'}]} /></Form.Item></Col>
              <Col span={8}><Form.Item name="paymentMethod" label={t('payment_method') || 'Paiement'}><Select options={[{value:'VIREMENT',label:'Virement'},{value:'CCP',label:'CCP'},{value:'ESPECES',label:'Espèces'},{value:'CHEQUE',label:'Chèque'}]} /></Form.Item></Col>
            </Row>
            
            <Divider orientation="left">{t('line_items') || 'Lignes'}</Divider>
            {items.map((it, idx) => (
              <Card size="small" key={idx} style={{marginBottom:8}} extra={items.length>1 && <Button size="small" danger onClick={()=>removeItem(idx)}>×</Button>}>
                <Row gutter={8}>
                  <Col span={10}><Input placeholder={t('description')||'Désignation'} value={it.description} onChange={e=>updateItem(idx,'description',e.target.value)} /></Col>
                  <Col span={3}><InputNumber min={0.1} step={0.1} placeholder="Qté" value={it.quantity} onChange={v=>updateItem(idx,'quantity',v)} style={{width:'100%'}} /></Col>
                  <Col span={3}><Input placeholder={it.unit||'unité'} value={it.unit} onChange={e=>updateItem(idx,'unit',e.target.value)} style={{width:'100%'}} /></Col>
                  <Col span={4}><InputNumber min={0} step={100} placeholder="P.U." prefix="DA" value={it.unitPrice} onChange={v=>updateItem(idx,'unitPrice',v)} style={{width:'100%'}} /></Col>
                  <Col span={4}><Text strong>{(it.quantity * it.unitPrice).toLocaleString('fr-DZ')} DA</Text></Col>
                </Row>
              </Card>
            ))}
            <Button type="dashed" block onClick={addItem} style={{marginBottom:16}}>+ {t('add_item') || 'Ajouter ligne'}</Button>
            
            <Divider />
            <Row justify="end">
              <Col span={8}>
                <Row justify="space-between"><Text>{t('subtotal')||'Sous-total'}:</Text><Text>{calcSubtotal().toLocaleString('fr-DZ')} DA</Text></Row>
                <Row justify="space-between"><Text>{t('tax')||'TVA'}:</Text><Text>{calcTax(form.getFieldValue('taxRate')||'TVA_19').toLocaleString('fr-DZ')} DA</Text></Row>
                <Row justify="space-between"><Title level={4} style={{margin:0}}>{t('total')||'Total TTC'}:</Title><Title level={4} style={{margin:0}}>{calcTotal(form.getFieldValue('taxRate')||'TVA_19').toLocaleString('fr-DZ')} DZD</Title></Row>
              </Col>
            </Row>
            
            <Form.Item name="notes" label={t('notes')||'Notes'}><Input.TextArea rows={2} /></Form.Item>
            <Form.Item style={{textAlign:'right', marginBottom:0}}>
              <Space>
                <Button onClick={closeModal}>{t('cancel')||'Annuler'}</Button>
                <Button type="primary" htmlType="submit">{editing ? (t('update')||'Mettre à jour') : (t('create')||'Créer')}</Button>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
}
