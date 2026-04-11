import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Spin, Typography, Empty, Tag } from 'antd';
import { useTranslation } from 'react-i18next';
import ReactECharts from 'echarts-for-react';
import api from '../api/axios';

const { Title } = Typography;

interface Stats {
  totalContacts: number;
  totalContracts: number;
  activeTickets: number;
  monthlyRevenue: number;
  ticketsByStatus: Record<string, number>;
  contractsByType: Record<string, number>;
  revenueByMonth: { month: number; amount: number }[];
}

const MONTHS_FR = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(res => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{padding:40, textAlign:'center'}}><Spin size="large" tip="Chargement des statistiques..." /></div>;
  if (!stats) return <Empty description="Aucune donnée disponible" />;

  const isAr = i18n.language === 'ar';
  const months = isAr ? MONTHS_AR : MONTHS_FR;
  const revData = stats.revenueByMonth.map(r => ({ month: months[r.month - 1] || `M${r.month}`, amount: r.amount }));

  // ✅ ECharts Options CORRIGÉES (ajout des clés `data:`)
  const revChartOpt = {
    tooltip: { trigger: 'axis', formatter: '{b}: {c} DZD' },
    xAxis: { type: 'category', data: revData.map(d=>d.month) },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => `${(v/1000).toFixed(0)}k DA` } },
    series: [{ type: 'line', data: revData.map(d=>d.amount), smooth: true, areaStyle: { opacity: 0.1 } }],
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true }
  };

  const ticketChartOpt = {
    tooltip: { trigger: 'item' },
    legend: { bottom: '0%' },
    series: [{
      type: 'pie', radius: ['40%', '70%'],
      data: Object.entries(stats.ticketsByStatus).map(([k,v]) => ({ name: t(k.toLowerCase()), value: v })),
      itemStyle: { borderRadius: 5 }
    }]
  };

  const contractChartOpt = {
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: Object.keys(stats.contractsByType) },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: Object.values(stats.contractsByType), itemStyle: { color: '#1677ff' } }],
    grid: { bottom: '10%' }
  };

  return (
    <div style={{padding:24}}>
      <Title level={3} style={{marginBottom:20}}>{t('dashboard') || 'Tableau de bord'}</Title>
      
      {/* KPI Cards */}
      <Row gutter={[16,16]} style={{marginBottom:24}}>
        <Col xs={24} sm={12} md={6}><Card><Statistic title={t('total_contacts')} value={stats.totalContacts} suffix="👤" /></Card></Col>
        <Col xs={24} sm={12} md={6}><Card><Statistic title={t('total_contracts')} value={stats.totalContracts} suffix="📄" /></Card></Col>
        <Col xs={24} sm={12} md={6}><Card><Statistic title={t('active_tickets')} value={stats.activeTickets} suffix={<Tag color="orange">⚠️</Tag>} /></Card></Col>
        <Col xs={24} sm={12} md={6}><Card><Statistic title={t('monthly_revenue')} value={stats.monthlyRevenue} prefix="💰" suffix="DA" precision={0} /></Card></Col>
      </Row>

      {/* Charts */}
      <Row gutter={[16,16]}>
        <Col xs={24} lg={14}><Card title={t('revenue_trend')}><ReactECharts option={revChartOpt} style={{height:350}} /></Card></Col>
        <Col xs={24} lg={10}><Card title={t('tickets_distribution')}><ReactECharts option={ticketChartOpt} style={{height:350}} /></Card></Col>
        <Col xs={24}><Card title={t('contracts_by_type')}><ReactECharts option={contractChartOpt} style={{height:300}} /></Card></Col>
      </Row>
    </div>
  );
}