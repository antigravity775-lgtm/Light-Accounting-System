import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import AnimatedCounter from '../ui/AnimatedCounter';
import SkeletonLoader from '../ui/SkeletonLoader';

const SPARK_DATA = [
  [10,18,14,22,19,28,24,32,27,35],
  [30,22,28,18,24,16,20,12,18,10],
  [8,14,10,16,12,20,18,26,22,30],
  [20,26,22,30,28,36,32,40,36,44],
];

function MiniSparkline({ data, color }) {
  const formatted = data.map((v, i) => ({ v }));
  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={formatted} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`spark-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#spark-${color})`}
          dot={false}
          isAnimationActive={true}
          animationDuration={1000}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

const CARDS_CONFIG = [
  {
    key:     'totalRevenue',
    label:   'إجمالي الإيرادات',
    pctKey:  'revenuePct',
    color:   '#29a3f5',
    glow:    'rgba(41,163,245,0.15)',
    sparkIdx: 0,
    insight: 'الإيرادات المحصّلة هذا الشهر',
    icon:    '💰',
  },
  {
    key:     'netProfit',
    label:   'صافي الربح',
    pctKey:  'profitPct',
    color:   '#10b981',
    glow:    'rgba(16,185,129,0.15)',
    sparkIdx: 2,
    insight: 'الإيرادات بعد خصم المصروفات',
    icon:    '📈',
  },
  {
    key:     'pendingAmount',
    label:   'الفواتير المعلقة',
    pctKey:  null,
    color:   '#f59e0b',
    glow:    'rgba(245,158,11,0.15)',
    sparkIdx: 3,
    insight: (s) => `${s.pendingCount} فاتورة بانتظار التحصيل`,
    icon:    '⏳',
  },
  {
    key:     'totalExpenses',
    label:   'إجمالي المصروفات',
    pctKey:  'expensesPct',
    color:   '#ef4444',
    glow:    'rgba(239,68,68,0.15)',
    sparkIdx: 1,
    insight: 'المشتريات المدفوعة هذا الشهر',
    icon:    '🧾',
  },
];

export default function FinancialSummaryCard({ summary, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonLoader key={i} variant="card" className="h-40" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      {CARDS_CONFIG.map((card) => {
        const value  = summary?.[card.key] ?? 0;
        const pct    = card.pctKey ? Number(summary?.[card.pctKey] ?? 0) : null;
        const isUp   = pct !== null && pct >= 0;
        const insight= typeof card.insight === 'function' ? card.insight(summary ?? {}) : card.insight;

        return (
          <div
            key={card.key}
            className="glass-card p-4 md:p-5 flex flex-col gap-3 relative overflow-hidden group animate-slide-up"
          >
            {/* خلفية توهج */}
            <div
              className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{ background: `radial-gradient(ellipse at top right, ${card.glow}, transparent 70%)` }}
            />

            {/* الهيدر */}
            <div className="flex items-center justify-between">
              <span className="text-xl">{card.icon}</span>
              {pct !== null && (
                <span
                  className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                    isUp
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-red-500/15 text-red-400'
                  }`}
                >
                  {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {Math.abs(pct)}%
                </span>
              )}
            </div>

            {/* القيمة الرئيسية */}
            <div>
              <p className="text-xs text-white/40 mb-1">{card.label}</p>
              <p className="text-xl md:text-2xl font-black text-white leading-none">
                <AnimatedCounter value={value} suffix=" ر.س" decimals={0} />
              </p>
            </div>

            {/* سبارك لاين */}
            <div className="opacity-60">
              <MiniSparkline data={SPARK_DATA[card.sparkIdx]} color={card.color} />
            </div>

            {/* تعليق ذكي */}
            <p className="text-[11px] leading-relaxed" style={{ color: `${card.color}99` }}>
              {insight}
            </p>
          </div>
        );
      })}
    </div>
  );
}
