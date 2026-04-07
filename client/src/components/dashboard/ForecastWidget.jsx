import React from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import SkeletonLoader from '../ui/SkeletonLoader';

function GoalRing({ label, current, target, color, icon }) {
  const pct     = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const data    = [{ name: label, value: pct, fill: color }];

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%" cy="50%"
            innerRadius="65%" outerRadius="100%"
            barSize={8}
            data={data}
            startAngle={90} endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar
              background={{ fill: 'rgba(255,255,255,0.04)' }}
              dataKey="value"
              angleAxisId={0}
              cornerRadius={10}
              animationBegin={0}
              animationDuration={1200}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        {/* مركز الحلقة */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg">{icon}</span>
          <span className="text-xs font-black text-white">{Math.round(pct)}%</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-xs font-semibold text-white">{label}</p>
        <p className="text-[10px] text-white/35 mt-0.5">
          {current.toLocaleString('ar-SA')} / {target.toLocaleString('ar-SA')} ر.س
        </p>
      </div>
    </div>
  );
}

function AnimatedBar({ label, value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-white/50">{label}</span>
        <span className="text-xs font-bold text-white">{value.toLocaleString('ar-SA')} ر.س</span>
      </div>
      <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}, ${color}aa)`,
            boxShadow: `0 0 8px ${color}66`,
          }}
        />
      </div>
      <div className="flex justify-end">
        <span className="text-[10px]" style={{ color: `${color}99` }}>{Math.round(pct)}% من الهدف</span>
      </div>
    </div>
  );
}

export default function ForecastWidget({ summary, loading }) {
  if (loading) return <SkeletonLoader className="h-64" />;

  const revenue  = summary?.totalRevenue  || 0;
  const expenses = summary?.totalExpenses || 0;
  const profit   = summary?.netProfit     || 0;

  // أهداف افتراضية (يمكن جعلها قابلة للتعديل لاحقاً)
  const REVENUE_TARGET  = Math.max(revenue  * 1.2, 50000);
  const EXPENSE_TARGET  = Math.max(expenses * 1.1, 30000);
  const PROFIT_TARGET   = Math.max(profit   * 1.5, 20000);

  return (
    <div className="glass-card p-5 md:p-6 h-full">
      <div className="mb-5">
        <h2 className="text-base font-bold text-white">الأهداف والتوقعات</h2>
        <p className="text-xs text-white/40 mt-0.5">تتبع الأداء مقارنة بأهدافك الشهرية</p>
      </div>

      {/* حلقات الأهداف */}
      <div className="flex justify-around mb-6">
        <GoalRing label="الإيرادات"  current={revenue}  target={REVENUE_TARGET}  color="#29a3f5" icon="💰" />
        <GoalRing label="الأرباح"    current={Math.max(profit, 0)}   target={PROFIT_TARGET}   color="#10b981" icon="📈" />
        <GoalRing label="المصروفات"  current={expenses} target={EXPENSE_TARGET}  color="#f59e0b" icon="🧾" />
      </div>

      <div className="neon-line opacity-20 mb-5" />

      {/* أشرطة التقدم */}
      <div className="space-y-4">
        <AnimatedBar label="هدف الإيرادات الشهري"   value={revenue}  max={REVENUE_TARGET}  color="#29a3f5" />
        <AnimatedBar label="هدف الادخار / الربح"     value={Math.max(profit, 0)} max={PROFIT_TARGET} color="#10b981" />
        <AnimatedBar label="سقف المصروفات الشهري"   value={expenses} max={EXPENSE_TARGET}  color="#f59e0b" />
      </div>

      {/* توقع الربح السنوي */}
      <div
        className="mt-5 p-3.5 rounded-2xl flex items-center gap-3"
        style={{ background: 'rgba(41,163,245,0.06)', border: '1px solid rgba(41,163,245,0.12)' }}
      >
        <span className="text-2xl">🔮</span>
        <div>
          <p className="text-xs text-white/40">الربح السنوي المتوقع</p>
          <p className="text-lg font-black text-white">
            {(Math.max(profit, 0) * 12).toLocaleString('ar-SA')} ر.س
          </p>
          <p className="text-[11px] text-brand-400/70 mt-0.5">بناءً على أداء الشهر الحالي</p>
        </div>
      </div>
    </div>
  );
}
