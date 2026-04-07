import React, { useState } from 'react';
import {
  AreaChart, Area, LineChart, Line,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import SkeletonLoader from '../ui/SkeletonLoader';

const TABS = [
  { id: 'revenue',  label: 'الإيرادات' },
  { id: 'expenses', label: 'المصروفات' },
  { id: 'profit',   label: 'الربح'     },
  { id: 'cashFlow', label: 'التدفق النقدي' },
];

const PERIODS = [
  { label: '7 أيام',  value: 7  },
  { label: '30 يوم',  value: 30 },
  { label: '90 يوم',  value: 90 },
  { label: 'سنة',     value: 365 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="px-4 py-3 rounded-2xl text-right"
      style={{
        background: 'rgba(9,14,40,0.97)',
        border: '1px solid rgba(41,163,245,0.2)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        direction: 'rtl',
        fontFamily: 'Cairo, sans-serif',
      }}
    >
      <p className="text-xs text-white/50 mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-white/70">{p.name}:</span>
          <span className="text-white font-bold">{Number(p.value).toLocaleString('ar-SA')} ر.س</span>
        </div>
      ))}
    </div>
  );
};

export default function RevenueChart({ chartData, loading }) {
  const [activeTab,  setActiveTab]  = useState('revenue');
  const [activePeriod, setActivePeriod] = useState(30);

  if (loading) return <SkeletonLoader className="h-80" />;

  // فلترة البيانات حسب الفترة (نعرض آخر N شهر/أسبوع)
  const data = chartData || [];

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 10, right: 10, left: -20, bottom: 0 },
    };

    const xAxis = (
      <XAxis
        dataKey="month"
        tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'Cairo' }}
        axisLine={false}
        tickLine={false}
      />
    );
    const yAxis = (
      <YAxis
        tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10, fontFamily: 'Cairo' }}
        axisLine={false}
        tickLine={false}
        tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v}
      />
    );
    const grid   = <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />;
    const tooltip = <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(41,163,245,0.15)', strokeWidth: 1 }} />;

    if (activeTab === 'revenue') return (
      <AreaChart {...commonProps}>
        <defs>
          <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#29a3f5" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#29a3f5" stopOpacity={0} />
          </linearGradient>
        </defs>
        {grid}{xAxis}{yAxis}{tooltip}
        <Area type="monotone" dataKey="revenue" name="الإيرادات" stroke="#29a3f5" strokeWidth={2.5} fill="url(#gradRev)" dot={{ fill: '#29a3f5', strokeWidth: 0, r: 4 }} activeDot={{ r: 6, fill: '#29a3f5', stroke: 'rgba(41,163,245,0.3)', strokeWidth: 4 }} />
      </AreaChart>
    );

    if (activeTab === 'expenses') return (
      <AreaChart {...commonProps}>
        <defs>
          <linearGradient id="gradExp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        {grid}{xAxis}{yAxis}{tooltip}
        <Area type="monotone" dataKey="expenses" name="المصروفات" stroke="#ef4444" strokeWidth={2.5} fill="url(#gradExp)" dot={{ fill: '#ef4444', strokeWidth: 0, r: 4 }} activeDot={{ r: 6 }} />
      </AreaChart>
    );

    if (activeTab === 'profit') return (
      <BarChart {...commonProps}>
        <defs>
          <linearGradient id="gradProfit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="#10b981" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0.2} />
          </linearGradient>
        </defs>
        {grid}{xAxis}{yAxis}{tooltip}
        <Bar dataKey="profit" name="الربح" fill="url(#gradProfit)" radius={[8,8,0,0]} maxBarSize={40} />
      </BarChart>
    );

    if (activeTab === 'cashFlow') return (
      <LineChart {...commonProps}>
        {grid}{xAxis}{yAxis}{tooltip}
        <Legend wrapperStyle={{ fontFamily: 'Cairo', fontSize: 12, color: 'rgba(255,255,255,0.5)' }} />
        <Line type="monotone" dataKey="revenue"  name="الإيرادات" stroke="#29a3f5" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="expenses" name="المصروفات" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 3" />
      </LineChart>
    );
  };

  const hasData = data.length > 0 && data.some(d => d.revenue > 0 || d.expenses > 0);

  return (
    <div className="glass-card p-5 md:p-6">
      {/* الهيدر */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-base font-bold text-white">التحليل المالي</h2>
          <p className="text-xs text-white/40 mt-0.5">تتبع الإيرادات والمصروفات والأرباح</p>
        </div>
        {/* الفترة الزمنية */}
        <div className="flex gap-1 mr-auto bg-white/5 rounded-xl p-1">
          {PERIODS.map(p => (
            <button
              key={p.value}
              onClick={() => setActivePeriod(p.value)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                activePeriod === p.value
                  ? 'bg-brand-500 text-white shadow-glow'
                  : 'text-white/40 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* تابز */}
      <div className="flex gap-1 mb-5 bg-white/3 rounded-xl p-1 w-fit">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 ${
              activeTab === tab.id
                ? 'text-white'
                : 'text-white/40 hover:text-white/70'
            }`}
            style={activeTab === tab.id ? {
              background: 'linear-gradient(135deg, rgba(41,163,245,0.15), rgba(139,92,246,0.1))',
              border: '1px solid rgba(41,163,245,0.2)',
            } : {}}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* الرسم البياني */}
      {!hasData ? (
        <div className="h-64 flex flex-col items-center justify-center text-white/20">
          <span className="text-4xl mb-3">📊</span>
          <p className="text-sm">لا توجد بيانات كافية لعرض الرسم البياني</p>
          <p className="text-xs mt-1">أضف فواتير ومعاملات لرؤية التحليل</p>
        </div>
      ) : (
        <div className="h-64 md:h-80">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
