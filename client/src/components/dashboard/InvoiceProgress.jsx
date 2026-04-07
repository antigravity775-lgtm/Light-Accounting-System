import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import SkeletonLoader from '../ui/SkeletonLoader';

const SEGMENTS = [
  { key: 'paid',    label: 'مدفوعة',  color: '#10b981', icon: '✅' },
  { key: 'pending', label: 'معلقة',   color: '#f59e0b', icon: '⏳' },
  { key: 'overdue', label: 'متأخرة',  color: '#ef4444', icon: '🔴' },
  { key: 'draft',   label: 'مسودة',   color: '#6b7280', icon: '📝' },
];

function CircleProgress({ value, max, color, size = 80 }) {
  const radius = (size - 10) / 2;
  const circ   = 2 * Math.PI * radius;
  const pct    = max > 0 ? Math.min(value / max, 1) : 0;
  const dash   = pct * circ;

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      {/* Track */}
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={7} />
      {/* Progress */}
      <circle
        cx={size/2} cy={size/2} r={radius}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        style={{ filter: `drop-shadow(0 0 4px ${color}88)`, transition: 'stroke-dasharray 1s ease' }}
      />
    </svg>
  );
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-xl text-xs" style={{ background: 'rgba(9,14,40,0.97)', border: '1px solid rgba(255,255,255,0.08)' }}>
      <p className="text-white font-semibold">{payload[0].name}</p>
      <p style={{ color: payload[0].payload.color }}>{Number(payload[0].value).toLocaleString('ar-SA')} ر.س</p>
    </div>
  );
};

export default function InvoiceProgress({ invoices, loading }) {
  if (loading) return (
    <div className="glass-card p-5">
      <SkeletonLoader className="h-6 w-36 mb-4" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <SkeletonLoader key={i} className="h-28" />)}
      </div>
    </div>
  );

  const totalAmount = SEGMENTS.reduce((s, seg) => s + (invoices?.[seg.key]?.amount || 0), 0);

  const pieData = SEGMENTS
    .map(s => ({ name: s.label, value: invoices?.[s.key]?.amount || 0, color: s.color }))
    .filter(d => d.value > 0);

  return (
    <div className="glass-card p-5 md:p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-bold text-white">تقدم الفواتير</h2>
          <p className="text-xs text-white/40 mt-0.5">حالة الفواتير الإجمالية</p>
        </div>
        <span className="text-xs text-white/30 bg-white/5 px-3 py-1.5 rounded-xl">
          الإجمالي: {totalAmount.toLocaleString('ar-SA')} ر.س
        </span>
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-6">
        {/* رسم الدائرة */}
        {pieData.length > 0 ? (
          <div className="w-40 h-40 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={65}
                  paddingAngle={3}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1000}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="w-40 h-40 flex-shrink-0 flex items-center justify-center">
            <div className="text-4xl text-white/10">📊</div>
          </div>
        )}

        {/* البطاقات */}
        <div className="grid grid-cols-2 gap-3 flex-1 w-full">
          {SEGMENTS.map(seg => {
            const data  = invoices?.[seg.key] || { amount: 0, count: 0 };
            const pct   = totalAmount > 0 ? (data.amount / totalAmount * 100).toFixed(0) : 0;
            return (
              <div
                key={seg.key}
                className="p-3.5 rounded-2xl flex flex-col gap-2 group hover:scale-[1.02] transition-transform"
                style={{ background: `${seg.color}08`, border: `1px solid ${seg.color}20` }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">{seg.icon}</span>
                  <div className="relative w-12 h-12">
                    <CircleProgress value={data.amount} max={totalAmount} color={seg.color} size={48} />
                    <span
                      className="absolute inset-0 flex items-center justify-center text-[10px] font-bold"
                      style={{ color: seg.color, transform: 'rotate(90deg)' }}
                    >
                      {pct}%
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-white/40 mb-0.5">{seg.label}</p>
                  <p className="text-sm font-bold text-white">{data.amount.toLocaleString('ar-SA')} ر.س</p>
                  <p className="text-[10px]" style={{ color: `${seg.color}99` }}>{data.count} فاتورة</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
