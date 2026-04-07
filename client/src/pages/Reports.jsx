import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart2, TrendingUp, TrendingDown, DollarSign,
  Users, Package, Receipt, RefreshCcw, Download,
  ArrowUpRight, ArrowDownRight, Minus, CheckCircle,
  Clock, FileText, Calendar
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  fetchPLStatement, fetchTopCustomers, fetchTopProducts,
  fetchReportChartData, fetchVATReport, buildDateRange
} from '../services/reportsService';
import { formatAmount } from '../utils/currency';
import SkeletonLoader from '../components/ui/SkeletonLoader';

/* ── Period options ── */
const PERIODS = [
  { id: 'this_month',   label: 'هذا الشهر' },
  { id: 'last_month',   label: 'الشهر السابق' },
  { id: 'this_quarter', label: 'هذا الربع' },
  { id: 'this_year',    label: 'هذا العام' },
];

/* ── Recharts custom tooltip ── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl p-3 text-xs" style={{
      background: 'rgba(9,14,40,0.97)',
      border: '1px solid rgba(255,255,255,0.08)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    }}>
      <p className="font-bold text-white mb-2">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="flex justify-between gap-4">
          <span>{p.name}</span>
          <span className="font-bold">{formatAmount(p.value)} ر.س</span>
        </p>
      ))}
    </div>
  );
}

/* ── Stat card ── */
function StatCard({ icon: Icon, label, value, sub, color, trend }) {
  const isUp = trend > 0, isDown = trend < 0, isFlat = trend === 0;
  return (
    <div className="glass-card p-5 relative overflow-hidden group hover:-translate-y-0.5 transition-transform">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: `radial-gradient(ellipse at top right, ${color}08 0%, transparent 70%)` }} />
      <div className="flex items-start justify-between mb-3">
        <div className="p-2.5 rounded-xl" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <Icon size={18} style={{ color }} />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${
            isUp ? 'bg-emerald-500/10 text-emerald-400' :
            isDown ? 'bg-red-500/10 text-red-400' :
            'bg-white/5 text-white/40'
          }`}>
            {isUp ? <ArrowUpRight size={10} /> : isDown ? <ArrowDownRight size={10} /> : <Minus size={10} />}
            {Math.abs(trend).toFixed(1)}%
          </div>
        )}
      </div>
      <p className="text-xs text-white/50 mb-1">{label}</p>
      <p className="text-2xl font-black text-white tracking-tight"
        style={{ fontVariantNumeric: 'tabular-nums' }}>
        {formatAmount(value)}
        <span className="text-sm font-normal text-white/40 mr-1">ر.س</span>
      </p>
      {sub && <p className="text-[10px] text-white/30 mt-1">{sub}</p>}
    </div>
  );
}

/* ── Section heading ── */
function SectionHeading({ icon: Icon, title, color }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 rounded-xl" style={{ background: `${color}15`, border: `1px solid ${color}20` }}>
        <Icon size={16} style={{ color }} />
      </div>
      <h3 className="font-bold text-white text-sm">{title}</h3>
    </div>
  );
}

export default function Reports() {
  const [period, setPeriod]     = useState('this_month');
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [pl, setPL]             = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [chart, setChart]       = useState([]);
  const [vat, setVAT]           = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { from, to } = buildDateRange(period);
      const [plData, custData, prodData, chartData, vatData] = await Promise.all([
        fetchPLStatement(from, to),
        fetchTopCustomers(from, to),
        fetchTopProducts(from, to),
        fetchReportChartData(from, to),
        fetchVATReport(from, to),
      ]);
      setPL(plData);
      setCustomers(custData);
      setProducts(prodData);
      setChart(chartData);
      setVAT(vatData);
    } catch (err) {
      setError('فشل تحميل بيانات التقارير: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { loadAll(); }, [loadAll]);

  /* Max value for relative bar width */
  const maxCust = Math.max(...customers.map(c => c.total), 1);
  const maxProd = Math.max(...products.map(p => p.revenue), 1);

  const PIE_COLORS = ['#29a3f5', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];

  const periodLabel = PERIODS.find(p => p.id === period)?.label || '';

  return (
    <div className="animate-fade-in space-y-6 pb-10">

      {/* ── Header ── */}
      <div className="glass-card p-6 border-b-4 border-purple-500 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            <div className="p-3 bg-purple-500/20 rounded-2xl text-purple-400">
              <BarChart2 size={24} />
            </div>
            التقارير المالية
          </h2>
          <p className="text-sm text-white/50 mt-1">
            ملخص شامل لأداء المنشأة المالي — الإيرادات، المصروفات، العملاء، والضرائب.
          </p>
        </div>
        <button
          onClick={loadAll}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all disabled:opacity-50"
        >
          <RefreshCcw size={14} className={loading ? 'animate-spin' : ''} />
          تحديث
        </button>
      </div>

      {/* ── Period Selector ── */}
      <div className="flex flex-wrap gap-2">
        {PERIODS.map(p => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: period === p.id ? 'linear-gradient(135deg, #8b5cf6, #6d28d9)' : 'rgba(255,255,255,0.04)',
              border: period === p.id ? '1px solid rgba(139,92,246,0.4)' : '1px solid rgba(255,255,255,0.08)',
              color: period === p.id ? '#fff' : 'rgba(255,255,255,0.5)',
              boxShadow: period === p.id ? '0 4px 20px rgba(139,92,246,0.25)' : 'none',
            }}
          >
            <Calendar size={13} />
            {p.label}
          </button>
        ))}
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* ══════════════════════════════════════
          SECTION 1: P&L SUMMARY CARDS
      ══════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-5">
              <SkeletonLoader className="h-6 w-6 mb-3 rounded-xl" />
              <SkeletonLoader className="h-3 w-24 mb-2" />
              <SkeletonLoader className="h-8 w-36" />
            </div>
          ))
        ) : pl && (
          <>
            <StatCard
              icon={TrendingUp}
              label={`إجمالي الإيرادات — ${periodLabel}`}
              value={pl.totalRevenue}
              sub={`${pl.invoiceCount} فاتورة | مقبوضة: ${formatAmount(pl.paidRevenue)} ر.س`}
              color="#29a3f5"
            />
            <StatCard
              icon={TrendingDown}
              label={`إجمالي المصروفات — ${periodLabel}`}
              value={pl.totalExpenses}
              sub={`${pl.billCount} فاتورة مورد | مدفوعة: ${formatAmount(pl.paidExpenses)} ر.س`}
              color="#ef4444"
            />
            <StatCard
              icon={DollarSign}
              label="صافي الربح الإجمالي"
              value={pl.grossProfit}
              sub={`هامش الربح: ${formatAmount(pl.margin)}%`}
              color={pl.grossProfit >= 0 ? '#10b981' : '#ef4444'}
            />
            <StatCard
              icon={Clock}
              label="إيرادات قيد التحصيل"
              value={pl.pendingRevenue}
              sub="فواتير مُصدَرة وغير مقبوضة بعد"
              color="#f59e0b"
            />
          </>
        )}
      </div>

      {/* ══════════════════════════════════════
          SECTION 2: REVENUE vs EXPENSES CHART
      ══════════════════════════════════════ */}
      <div className="glass-card p-6">
        <SectionHeading icon={BarChart2} title="الإيرادات مقابل المصروفات" color="#29a3f5" />
        {loading ? (
          <SkeletonLoader className="h-64 w-full rounded-2xl" />
        ) : chart.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-white/30 text-sm">
            لا توجد بيانات للفترة المختارة
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#29a3f5" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#29a3f5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gPro" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false}
                tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="revenue"  stroke="#29a3f5" strokeWidth={2} fill="url(#gRev)" name="الإيرادات" />
              <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} fill="url(#gExp)" name="المصروفات" />
              <Area type="monotone" dataKey="profit"   stroke="#10b981" strokeWidth={2} fill="url(#gPro)" name="صافي الربح" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ══════════════════════════════════════
          SECTION 3: TOP CUSTOMERS + TOP PRODUCTS
      ══════════════════════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Top Customers */}
        <div className="glass-card p-6">
          <SectionHeading icon={Users} title="أعلى العملاء إيراداً" color="#29a3f5" />
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <SkeletonLoader key={i} className="h-8 w-full rounded-xl" />)}
            </div>
          ) : customers.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">لا توجد مبيعات للفترة المختارة</p>
          ) : (
            <div className="space-y-3">
              {customers.map((c, i) => {
                const pct = (c.total / maxCust) * 100;
                return (
                  <div key={i} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono text-white/20 w-4">#{i + 1}</span>
                        <span className="text-sm text-white truncate max-w-[150px]">{c.name}</span>
                        <span className="text-[10px] text-white/30 bg-white/5 px-1.5 py-0.5 rounded-md">{c.count} فاتورة</span>
                      </div>
                      <span className="text-sm font-bold text-blue-400 tabular-nums whitespace-nowrap">
                        {formatAmount(c.total)} ر.س
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #29a3f5, #8b5cf6)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="glass-card p-6">
          <SectionHeading icon={Package} title="أعلى المنتجات مبيعاً" color="#10b981" />
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <SkeletonLoader key={i} className="h-8 w-full rounded-xl" />)}
            </div>
          ) : products.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">لا توجد بيانات للفترة المختارة</p>
          ) : (
            <div className="space-y-3">
              {products.map((p, i) => {
                const pct = (p.revenue / maxProd) * 100;
                return (
                  <div key={i} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono text-white/20 w-4">#{i + 1}</span>
                        <span className="text-sm text-white truncate max-w-[150px]">{p.name}</span>
                        <span className="text-[10px] text-white/30 bg-white/5 px-1.5 py-0.5 rounded-md">{p.qty} وحدة</span>
                      </div>
                      <span className="text-sm font-bold text-emerald-400 tabular-nums whitespace-nowrap">
                        {formatAmount(p.revenue)} ر.س
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #10b981, #06b6d4)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════
          SECTION 4: VAT REPORT
      ══════════════════════════════════════ */}
      <div className="glass-card p-6">
        <SectionHeading icon={Receipt} title="تقرير ضريبة القيمة المضافة — 15%" color="#f59e0b" />
        {loading ? (
          <SkeletonLoader className="h-32 w-full rounded-2xl" />
        ) : vat ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Output VAT (collected) */}
            <div className="rounded-2xl p-4" style={{ background: 'rgba(41,163,245,0.06)', border: '1px solid rgba(41,163,245,0.15)' }}>
              <p className="text-[10px] font-semibold text-blue-400/70 mb-3 flex items-center gap-1.5">
                <TrendingUp size={12} /> ضريبة المبيعات (محصّلة)
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>إجمالي المبيعات (شامل)</span>
                  <span className="tabular-nums">{formatAmount(vat.grossSales)} ر.س</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>المبيعات (قبل الضريبة)</span>
                  <span className="tabular-nums">{formatAmount(vat.netSales)} ر.س</span>
                </div>
                <div className="h-px bg-white/10 my-1" />
                <div className="flex justify-between font-bold text-blue-400">
                  <span>ضريبة المخرجات</span>
                  <span className="tabular-nums">{formatAmount(vat.vatCollected)} ر.س</span>
                </div>
              </div>
            </div>

            {/* Input VAT (paid) */}
            <div className="rounded-2xl p-4" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
              <p className="text-[10px] font-semibold text-red-400/70 mb-3 flex items-center gap-1.5">
                <TrendingDown size={12} /> ضريبة المشتريات (مدفوعة)
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>إجمالي المشتريات (شامل)</span>
                  <span className="tabular-nums">{formatAmount(vat.grossPurch)} ر.س</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>المشتريات (قبل الضريبة)</span>
                  <span className="tabular-nums">{formatAmount(vat.netPurch)} ر.س</span>
                </div>
                <div className="h-px bg-white/10 my-1" />
                <div className="flex justify-between font-bold text-red-400">
                  <span>ضريبة المدخلات</span>
                  <span className="tabular-nums">{formatAmount(vat.vatPaid)} ر.س</span>
                </div>
              </div>
            </div>

            {/* Net VAT due */}
            <div className="rounded-2xl p-4 flex flex-col justify-center items-center text-center"
              style={{
                background: vat.isPayable ? 'rgba(245,158,11,0.08)' : 'rgba(16,185,129,0.08)',
                border: `1px solid ${vat.isPayable ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}`,
              }}>
              <div className="p-3 rounded-full mb-3"
                style={{ background: vat.isPayable ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)' }}>
                <Receipt size={20} style={{ color: vat.isPayable ? '#f59e0b' : '#10b981' }} />
              </div>
              <p className="text-[10px] text-white/50 mb-1">
                {vat.isPayable ? 'صافي ضريبة مستحقة الدفع' : 'رصيد ضريبي لصالحك'}
              </p>
              <p className="text-2xl font-black tabular-nums"
                style={{ color: vat.isPayable ? '#f59e0b' : '#10b981' }}>
                {formatAmount(Math.abs(vat.netVAT))}
              </p>
              <p className="text-xs text-white/40 mt-0.5">ر.س</p>
              <p className="text-[10px] text-white/30 mt-3 leading-relaxed">
                {vat.isPayable
                  ? 'يجب توريد هذا المبلغ لهيئة الزكاة والضريبة'
                  : 'يمكن استرداد هذا المبلغ من الهيئة'}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* ══════════════════════════════════════
          SECTION 5: QUICK P&L TABLE (print-friendly)
      ══════════════════════════════════════ */}
      {!loading && pl && (
        <div className="glass-card p-6">
          <SectionHeading icon={FileText} title={`قائمة الدخل — ${periodLabel}`} color="#8b5cf6" />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-white/5">
                {[
                  { label: 'إجمالي الإيرادات', value: pl.totalRevenue,   color: '#29a3f5', bold: false },
                  { label: 'إجمالي المصروفات', value: -pl.totalExpenses,  color: '#ef4444', bold: false },
                  null, // divider
                  { label: 'مجمل الربح',        value: pl.grossProfit,    color: pl.grossProfit >= 0 ? '#10b981' : '#ef4444', bold: true },
                  { label: 'هامش الربح الإجمالي', value: null, sub: `${formatAmount(pl.margin)}%`, color: '#8b5cf6', bold: false },
                ].map((row, i) => {
                  if (row === null) return (
                    <tr key={i}><td colSpan="2" className="py-0"><div className="neon-line my-2 opacity-20" /></td></tr>
                  );
                  return (
                    <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-2 text-white/60">{row.label}</td>
                      <td className="py-3 px-2 text-left tabular-nums font-bold" style={{ color: row.color }}>
                        {row.value !== null
                          ? `${row.value >= 0 ? '' : ''}${formatAmount(Math.abs(row.value))} ر.س`
                          : row.sub}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
