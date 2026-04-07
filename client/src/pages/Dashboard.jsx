import React, { useState } from 'react';
import DashboardLayout       from '../components/layout/DashboardLayout';
import FinancialSummaryCard  from '../components/dashboard/FinancialSummaryCard';
import RevenueChart          from '../components/dashboard/RevenueChart';
import InsightPanel          from '../components/dashboard/InsightPanel';
import TransactionsTable     from '../components/dashboard/TransactionsTable';
import InvoiceProgress       from '../components/dashboard/InvoiceProgress';
import ForecastWidget        from '../components/dashboard/ForecastWidget';
import UpcomingPayments      from '../components/dashboard/UpcomingPayments';
import { useDashboardData }  from '../hooks/useDashboardData';
import { RefreshCw, AlertCircle } from 'lucide-react';
import Purchases             from './Purchases';
import Sales                 from './Sales';
import Inventory             from './Inventory';
import Contacts              from './Contacts';
import Settings              from './Settings';
import Reports               from './Reports';

/* ── خلاصة الصفحة حسب القسم المختار ── */
function SectionContent({ section, data }) {
  const { summary, chartData, transactions, invoices, upcoming, contacts, loading } = data;

  if (section === 'dashboard') {
    return (
      <div className="space-y-5 animate-fade-in">
        {/* البطاقات المالية */}
        <FinancialSummaryCard summary={summary} loading={loading} />

        {/* الرسم البياني + الرؤى على نفس الصف */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2">
            <RevenueChart chartData={chartData} loading={loading} />
          </div>
          <div>
            <InsightPanel summary={summary} invoices={invoices} upcoming={upcoming} loading={loading} />
          </div>
        </div>

        {/* تقدم الفواتير */}
        <InvoiceProgress invoices={invoices} loading={loading} />

        {/* المعاملات + الأهداف + التقويم */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2">
            <TransactionsTable transactions={transactions} loading={loading} />
          </div>
          <div className="grid grid-rows-2 gap-5">
            <ForecastWidget  summary={summary}  loading={loading} />
            <UpcomingPayments upcoming={upcoming} loading={loading} />
          </div>
        </div>

        {/* إحصائيات بسيطة في الأسفل */}
        {contacts && (
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'العملاء المسجّلون',  value: contacts.customers, icon: '👥', color: '#29a3f5' },
              { label: 'الموردون المسجّلون', value: contacts.vendors,   icon: '🏭', color: '#8b5cf6' },
            ].map(item => (
              <div
                key={item.label}
                className="glass-card p-4 flex items-center gap-4"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: `${item.color}15`, border: `1px solid ${item.color}25` }}
                >
                  {item.icon}
                </div>
                <div>
                  <p className="text-2xl font-black text-white">{item.value}</p>
                  <p className="text-xs text-white/40 mt-0.5">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === 'expenses') {
    return <Purchases />;
  }

  if (section === 'invoices') {
    return <Sales />;
  }

  if (section === 'inventory') {
    return <Inventory />;
  }

  if (section === 'customers') {
    return <Contacts />;
  }

  if (section === 'settings') {
    return <Settings />;
  }

  if (section === 'reports') {
    return <Reports />;
  }

  // أقسام أخرى — قريباً
  return (
    <div className="flex flex-col items-center justify-center py-32 text-white/20 animate-fade-in">
      <div className="text-6xl mb-4">🚧</div>
      <h2 className="text-xl font-bold text-white/40 mb-2">قيد التطوير</h2>
      <p className="text-sm">هذا القسم سيكون متاحاً قريباً</p>
    </div>
  );
}

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const data = useDashboardData();

  return (
    <DashboardLayout activeSection={activeSection} onNavigate={setActiveSection}>
      {/* ترويسة الصفحة */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-black text-white">
              {activeSection === 'dashboard' && 'لوحة التحكم الرئيسية'}
              {activeSection === 'invoices'  && 'المبيعات والفواتير'}
              {activeSection === 'expenses'  && 'المشتريات والمصروفات'}
              {activeSection === 'inventory' && 'المخزون والمنتجات'}
              {activeSection === 'customers' && 'العملاء والموردون'}
              {activeSection === 'reports'   && 'التقارير المالية'}
              {activeSection === 'taxes'     && 'الضرائب'}
              {activeSection === 'transactions' && 'المعاملات المالية'}
              {activeSection === 'forecasting'  && 'التوقعات المالية'}
              {activeSection === 'settings'     && 'الإعدادات'}
            </h1>
            {activeSection === 'dashboard' && (
              <div className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                مباشر
              </div>
            )}
          </div>
          <p className="text-sm text-white/35 mt-0.5">
            {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* أزرار إجراءات سريعة */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={data.refresh}
            disabled={data.loading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 transition-all disabled:opacity-50"
          >
            <RefreshCw size={13} className={data.loading ? 'animate-spin' : ''} />
            تحديث
          </button>
        </div>
      </div>

      {/* خطأ */}
      {data.error && (
        <div
          className="mb-5 p-4 rounded-2xl flex items-center gap-3 text-red-400"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
        >
          <AlertCircle size={16} />
          <p className="text-sm">خطأ في تحميل البيانات: {data.error}</p>
        </div>
      )}

      {/* المحتوى */}
      <SectionContent section={activeSection} data={data} />
    </DashboardLayout>
  );
}
