import React, { useState, useEffect, useCallback } from 'react';
import { PackageOpen, Plus, Search, Filter, RefreshCcw, FileText, ChevronLeft, ChevronRight, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import PurchaseModal from '../components/purchases/PurchaseModal';
import { fetchPurchaseBills, updatePurchaseBillStatus } from '../services/purchaseService';
import SkeletonLoader from '../components/ui/SkeletonLoader';

const STATUS_MAP = {
  'draft': { label: 'مسودة', color: 'text-gray-400 bg-gray-500/10 border-gray-500/20', icon: FileText },
  'received': { label: 'مستلمة', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: PackageOpen },
  'paid': { label: 'مدفوعة', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: CheckCircle2 },
  'partially_paid': { label: 'مدفوعة جزئياً', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: Clock },
  'cancelled': { label: 'ملغاة', color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: AlertCircle }
};

export default function Purchases() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  
  // Controls
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modal
  const [isModalOpen, setModalOpen] = useState(false);

  const PAGE_SIZE = 15;

  const loadBills = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPurchaseBills(page, PAGE_SIZE, search, statusFilter);
      setBills(res.bills || []);
      setTotalCount(res.totalCount || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    // Adding a debounce for search
    const timer = setTimeout(() => {
      loadBills();
    }, search ? 500 : 0);
    return () => clearTimeout(timer);
  }, [loadBills, search]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updatePurchaseBillStatus(id, newStatus);
      loadBills();
    } catch (err) {
      alert('فشل تحديث الحالة: ' + err.message);
    }
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  return (
    <div className="animate-fade-in space-y-6">
      {/* رأس الصفحة */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-6 border-b-4 border-brand-500">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            <div className="p-3 bg-brand-500/20 rounded-2xl text-brand-400">
              <PackageOpen size={24} />
            </div>
            إدارة المشتريات
          </h2>
          <p className="text-sm text-white/50 mt-1">تتبع الفواتير، الموردين، وإدارة المخزون التلقائية.</p>
        </div>
        
        <button 
          onClick={() => setModalOpen(true)}
          className="btn-primary flex items-center gap-2 py-3 px-6 shadow-glow"
        >
          <Plus size={18} /> إضافة فاتورة مشتريات
        </button>
      </div>

      {/* شريط البحث والفلترة */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input 
            type="text" 
            placeholder="ابحث برقم الفاتورة أو اسم المورد..." 
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pr-11 pl-4 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        
        <div className="flex gap-2">
          <select 
            className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none appearance-none"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="" className="bg-[#090e28]">كل الحالات</option>
            {Object.keys(STATUS_MAP).map(key => (
              <option key={key} value={key} className="bg-[#090e28]">{STATUS_MAP[key].label}</option>
            ))}
          </select>
          
          <button onClick={loadBills} className="p-3 bg-white/5 border border-white/10 rounded-2xl text-white/50 hover:text-white hover:bg-white/10 transition-colors">
            <RefreshCcw size={18} className={loading && !search ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* الجدول الرئيسي */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="p-4 text-xs font-semibold text-white/50 w-32">رقم الفاتورة</th>
                <th className="p-4 text-xs font-semibold text-white/50">المورد</th>
                <th className="p-4 text-xs font-semibold text-white/50 w-40">التاريخ</th>
                <th className="p-4 text-xs font-semibold text-white/50 w-40">الإجمالي</th>
                <th className="p-4 text-xs font-semibold text-white/50 w-36 text-center">الحالة</th>
                <th className="p-4 text-xs font-semibold text-white/50 w-24 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="p-4"><SkeletonLoader className="h-4 w-20" /></td>
                    <td className="p-4"><SkeletonLoader className="h-4 w-32" /></td>
                    <td className="p-4"><SkeletonLoader className="h-4 w-24" /></td>
                    <td className="p-4"><SkeletonLoader className="h-4 w-20" /></td>
                    <td className="p-4 flex justify-center"><SkeletonLoader className="h-6 w-24 rounded-full" /></td>
                    <td className="p-4"><SkeletonLoader className="h-4 w-10 mx-auto" /></td>
                  </tr>
                ))
              ) : bills.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-16 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 text-brand-500 mb-4">
                      <PackageOpen size={32} />
                    </div>
                    <p className="text-white/60 text-lg">لا توجد فواتير مشتريات.</p>
                    <p className="text-white/30 text-sm mt-1">قم بإنشاء فاتورة جديدة لبدء التتبع.</p>
                  </td>
                </tr>
              ) : (
                bills.map(bill => {
                  const s = STATUS_MAP[bill.status] || STATUS_MAP.draft;
                  const Icon = s.icon;
                  return (
                    <tr key={bill.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                      <td className="p-4">
                        <span className="font-mono text-xs text-white/80 bg-black/20 px-2 py-1 border border-white/10 rounded-lg">{bill.bill_number}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">{bill.contacts?.name_ar || 'مورد مجهول'}</span>
                          {bill.notes && <span className="text-[10px] text-white/30 truncate max-w-[200px]">{bill.notes}</span>}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-xs text-white/60">{bill.bill_date}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-sm font-bold text-emerald-400">
                          {Number(bill.total_amount).toLocaleString('ar-SA')} <span className="text-[10px] text-emerald-400/50">ر.س</span>
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${s.color}`}>
                          <Icon size={12} /> {s.label}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        {/* Action Menu / Dropdown Placeholder */}
                        <select 
                          className="bg-black/30 border border-white/10 text-xs text-white/70 rounded-lg px-2 py-1 outline-none hover:border-brand-500 transition-colors"
                          value={bill.status}
                          onChange={(e) => handleStatusChange(bill.id, e.target.value)}
                        >
                          <option value="draft">تحويل لمسودة</option>
                          <option value="received">تأكيد الاستلام</option>
                          <option value="paid">تأكيد الدفع</option>
                          <option value="cancelled">إلغاء الفاتورة</option>
                        </select>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* الترقيم (Pagination) */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs text-white/50">
            <p>إجمالي الفواتير: {totalCount}</p>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                disabled={page === totalPages}
                className="p-1.5 bg-white/5 rounded-lg hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
              <div className="px-3 py-1.5 bg-black/20 rounded-lg border border-white/5">
                صفحة {page} من {totalPages}
              </div>
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))} 
                disabled={page === 1}
                className="p-1.5 bg-white/5 rounded-lg hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* مودال الإنشاء */}
      <PurchaseModal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        onSuccess={() => {
          setPage(1);
          loadBills();
        }} 
      />
    </div>
  );
}
