import React, { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, ArrowUpDown } from 'lucide-react';
import StatBadge from '../ui/StatBadge';
import SkeletonLoader from '../ui/SkeletonLoader';
import { format, parseISO } from 'date-fns';
import { ar } from 'date-fns/locale';

const PAGE_SIZE = 8;

const TYPE_LABELS = {
  sales_invoice:   'فاتورة مبيعات',
  purchase_bill:   'فاتورة مشتريات',
  payment:         'دفعة',
  transaction:     'معاملة',
};

export default function TransactionsTable({ transactions, loading }) {
  const [search,    setSearch]    = useState('');
  const [sortKey,   setSortKey]   = useState('date');
  const [sortDir,   setSortDir]   = useState('desc');
  const [page,      setPage]      = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let data = (transactions || []).filter(t =>
      !q ||
      t.desc?.toLowerCase().includes(q) ||
      t.debit?.toLowerCase().includes(q) ||
      t.credit?.toLowerCase().includes(q) ||
      TYPE_LABELS[t.type]?.includes(q)
    );

    data = data.sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (sortKey === 'amount') { va = Number(va); vb = Number(vb); }
      if (va < vb) return sortDir === 'asc' ? -1 :  1;
      if (va > vb) return sortDir === 'asc' ?  1 : -1;
      return 0;
    });

    return data;
  }, [transactions, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  };

  const SortIcon = ({ k }) => {
    if (sortKey !== k) return <ArrowUpDown size={12} className="text-white/20" />;
    return sortDir === 'asc' ? <ChevronUp size={12} className="text-brand-400" /> : <ChevronDown size={12} className="text-brand-400" />;
  };

  if (loading) return (
    <div className="glass-card p-5 space-y-3">
      <SkeletonLoader className="h-10 w-48" />
      {[...Array(5)].map((_,i) => <SkeletonLoader key={i} className="h-12" />)}
    </div>
  );

  return (
    <div className="glass-card p-4 md:p-6">
      {/* الهيدر */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div>
          <h2 className="text-base font-bold text-white">آخر المعاملات</h2>
          <p className="text-xs text-white/40">{filtered.length} معاملة</p>
        </div>
        {/* البحث */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl mr-auto w-full sm:w-64"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <Search size={14} className="text-white/30" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="بحث..."
            className="bg-transparent outline-none text-sm text-white placeholder-white/25 flex-1 text-right"
            dir="rtl"
          />
        </div>
      </div>

      {/* جدول — ديسكتوب */}
      {paginated.length === 0 ? (
        <div className="py-16 flex flex-col items-center gap-2 text-white/20">
          <span className="text-3xl">📋</span>
          <p className="text-sm">لا توجد معاملات مطابقة</p>
        </div>
      ) : (
        <>
          {/* ديسكتوب */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {[
                    { key: 'date',   label: 'التاريخ' },
                    { key: 'desc',   label: 'الوصف' },
                    { key: 'type',   label: 'النوع' },
                    { key: 'debit',  label: 'حـ/ مدين' },
                    { key: 'credit', label: 'حـ/ دائن' },
                    { key: 'amount', label: 'المبلغ' },
                    { key: 'status', label: 'الحالة' },
                  ].map(col => (
                    <th
                      key={col.key}
                      onClick={() => toggleSort(col.key)}
                      className="pb-3 pr-4 text-right text-xs font-semibold text-white/35 cursor-pointer hover:text-white/60 transition-colors select-none whitespace-nowrap"
                    >
                      <span className="flex items-center gap-1.5 justify-end">
                        {col.label} <SortIcon k={col.key} />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {paginated.map((t, i) => (
                  <tr
                    key={t.id}
                    className="group hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3.5 pr-4 text-xs text-white/40 whitespace-nowrap">
                      {t.date ? format(parseISO(t.date), 'dd MMM yyyy', { locale: ar }) : '—'}
                    </td>
                    <td className="py-3.5 pr-4 text-sm text-white/80 max-w-[180px] truncate" title={t.desc}>{t.desc}</td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <span className="text-xs px-2 py-0.5 rounded-lg bg-white/5 text-white/50">
                        {TYPE_LABELS[t.type] || t.type}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-white/50 max-w-[120px] truncate">{t.debit}</td>
                    <td className="py-3.5 pr-4 text-xs text-white/50 max-w-[120px] truncate">{t.credit}</td>
                    <td className="py-3.5 pr-4 font-bold text-sm whitespace-nowrap" style={{ color: '#29a3f5' }}>
                      {Number(t.amount).toLocaleString('ar-SA')} ر.س
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* موبايل — بطاقات */}
          <div className="md:hidden space-y-2">
            {paginated.map(t => (
              <div
                key={t.id}
                className="p-3.5 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-white truncate flex-1">{t.desc}</span>
                  <span className="font-bold text-brand-400 text-sm mr-2">{Number(t.amount).toLocaleString('ar-SA')} ر.س</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] text-white/35">
                    {t.date ? format(parseISO(t.date), 'dd MMM', { locale: ar }) : '—'}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/5 text-white/40">
                    {TYPE_LABELS[t.type] || t.type}
                  </span>
                  <StatBadge status={t.status} />
                </div>
              </div>
            ))}
          </div>

          {/* التصفح */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/5">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-xl text-sm text-white/50 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all"
              >
                السابق
              </button>
              <span className="text-xs text-white/30">
                صفحة {page} من {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-xl text-sm text-white/50 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all"
              >
                التالي
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
