import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { X, Plus, Trash2, Search, AlertCircle, CheckCircle, PackageSearch } from 'lucide-react';
import { calcInvoiceTotal, calcLineTotal, formatAmount } from '../../utils/currency';
import { fetchVendors, fetchProducts, createVendor, createProduct, createPurchaseBill } from '../../services/purchaseService';

export default function PurchaseModal({ isOpen, onClose, onSuccess }) {
  // === الحالات (States) ===
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  
  // حالة الفاتورة (Header)
  const [vendorId, setVendorId] = useState('');
  const [billNumber, setBillNumber] = useState('');
  const [billDate, setBillDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState('received');
  
  // بنود الفاتورة (Items)
  const [items, setItems] = useState([]);
  
  // حالات الإضافة السريعة والتفاعل
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  
  const [newVendorName, setNewVendorName] = useState('');
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('0');

  // === جلب البيانات الأولية ===
  const loadLists = useCallback(async () => {
    setLoadingList(true);
    try {
      const [vData, pData] = await Promise.all([fetchVendors(), fetchProducts()]);
      setVendors(vData);
      setProducts(pData);
      if (vData.length > 0 && !vendorId) setVendorId(vData[0].id);
    } catch (err) {
      console.error(err);
      setError('فشل في تحميل القوائم. يرجى التأكد من الاتصال بـ Supabase.');
    } finally {
      setLoadingList(false);
    }
  }, [vendorId]);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setItems([{ id: Date.now(), product_id: '', quantity: 1, unit_price: 0 }]);
      if (vendors.length === 0) loadLists();
    }
  }, [isOpen, loadLists, vendors.length]);

  // === العمليات الحسابية الحية (Live Calculations) — مع دقة عشرية كاملة ===
  // Precision-safe total using decimal.js (avoids IEEE 754 float errors)
  const totalAmount = useMemo(() => calcInvoiceTotal(items), [items]);

  // === مُعالِجات الأحداث (Handlers) ===
  const handleAddItem = () => {
    setItems([...items, { id: Date.now(), product_id: '', quantity: 1, unit_price: 0 }]);
  };

  const handleRemoveItem = (id) => {
    setItems(items.filter(i => i.id !== id));
  };

  const handleChangeItem = (id, field, value) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        // جلب السعر الافتراضي للمنتج المختار
        if (field === 'product_id') {
          const prod = products.find(p => p.id === value);
          if (prod) updated.unit_price = prod.purchase_price || 0;
        }
        return updated;
      }
      return item;
    }));
  };

  // إنشاء مورد سريع
  const handleFastAddVendor = async () => {
    if (!newVendorName.trim()) return;
    try {
      const v = await createVendor(newVendorName.trim());
      setVendors([...vendors, v]);
      setVendorId(v.id);
      setNewVendorName('');
    } catch (err) {
      setError('خطأ في إضافة المورد: ' + err.message);
    }
  };

  // إنشاء منتج سريع
  const handleFastAddProduct = async (itemId) => {
    if (!newProductName.trim()) return;
    try {
      const p = await createProduct({ name: newProductName.trim(), purchasePrice: Number(newProductPrice) });
      setProducts([...products, p]);
      handleChangeItem(itemId, 'product_id', p.id);
      setNewProductName('');
      setNewProductPrice('0');
    } catch (err) {
      setError('خطأ في إضافة المنتج: ' + err.message);
    }
  };

  // الحفظ النهائي
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.some(i => !i.product_id)) {
      setError('يرجى تحديد المنتج لجميع بنود الفاتورة.');
      return;
    }
    
    setSaving(true);
    setError(null);
    try {
      const billData = { vendor_id: vendorId, bill_number: billNumber, bill_date: billDate, status };
      await createPurchaseBill(billData, items);
      
      setSaving(false);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء حفظ الفاتورة: ' + err.message);
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* خلفية معتمة */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* النافذة */}
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl animate-slide-up shadow-2xl"
        style={{ background: 'rgba(9,14,40,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
        dir="rtl"
      >
        <div className="sticky top-0 z-10 p-5 border-b border-white/5 flex items-center justify-between" style={{ background: 'rgba(9,14,40,0.95)' }}>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <span className="text-2xl">📦</span> فاتورة مشتريات جديدة
            </h2>
            <p className="text-xs text-white/40 mt-1">أدخل بيانات المورد، تفاصيل البنود، وسيقوم النظام بتحديث المخزون والقيود آلياً.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/50">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {/* === رأس الفاتورة === */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">المورد <span className="text-red-400">*</span></label>
              <div className="flex gap-2">
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none"
                  value={vendorId} onChange={(e) => setVendorId(e.target.value)} required
                >
                  <option value="" disabled className="bg-[#090e28]">اختر المورد</option>
                  {vendors.map(v => <option key={v.id} value={v.id} className="bg-[#090e28]">{v.name_ar}</option>)}
                  <option value="new" className="bg-brand-500/20">+ إضافة مورد سريع...</option>
                </select>
              </div>
              {vendorId === 'new' && (
                <div className="mt-2 flex gap-2 animate-fade-in">
                  <input 
                    type="text" placeholder="اسم المورد..." 
                    className="flex-1 bg-black/20 border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none"
                    value={newVendorName} onChange={e => setNewVendorName(e.target.value)}
                  />
                  <button type="button" onClick={handleFastAddVendor} className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-lg text-xs hover:bg-emerald-500/30">حفظ</button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">رقم الفاتورة (اختياري)</label>
              <input 
                type="text" placeholder="تلقائي إن تُرك فارغاً" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none"
                value={billNumber} onChange={e => setBillNumber(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">تاريخ الفاتورة</label>
              <input 
                type="date" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none"
                value={billDate} onChange={e => setBillDate(e.target.value)} required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">الحالة</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-emerald-400 font-bold focus:ring-2 focus:ring-brand-500 outline-none"
                value={status} onChange={e => setStatus(e.target.value)}
              >
                <option value="draft" className="bg-[#090e28] text-gray-400">مسودة</option>
                <option value="received" className="bg-[#090e28] text-emerald-400">مستلمة وموثقة (تحديث آلي)</option>
                <option value="paid" className="bg-[#090e28] text-green-400">مدفوعة</option>
              </select>
            </div>
          </div>

          <div className="neon-line opacity-20 mb-6" />

          {/* === بنود الفاتورة === */}
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">الأصناف المشتراة</h3>
            <button type="button" onClick={handleAddItem} className="text-xs flex items-center gap-1 text-brand-400 hover:text-brand-300 transition-colors bg-brand-500/10 px-3 py-1.5 rounded-lg border border-brand-500/20">
              <Plus size={14} /> عنصر إضافي
            </button>
          </div>

          <div className="space-y-3 mb-8">
            {items.map((item, index) => (
              <div key={item.id} className="flex flex-col sm:flex-row gap-3 p-3 rounded-2xl bg-white/[0.02] border border-white/5 items-start sm:items-center">
                <span className="text-white/20 text-xs w-5 text-center font-mono">{index + 1}</span>
                
                {/* اختيار المنتج */}
                <div className="flex-1 w-full relative group">
                  <select 
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-brand-500"
                    value={item.product_id} onChange={(e) => handleChangeItem(item.id, 'product_id', e.target.value)} required
                  >
                    <option value="" disabled className="bg-[#090e28]">اختر المنتج...</option>
                    {products.map(p => <option key={p.id} value={p.id} className="bg-[#090e28]">{p.name_ar}</option>)}
                    <option value="new" className="bg-brand-500/30">+ إنشاء منتج جديد...</option>
                  </select>
                  
                  {/* إضافة منتج سريع */}
                  {item.product_id === 'new' && (
                    <div className="absolute top-full right-0 left-0 mt-1 p-3 rounded-xl bg-[#0f1535] border border-brand-500/50 shadow-2xl z-20 flex flex-col gap-2">
                      <p className="text-[10px] text-brand-400">إنشاء صنف جديد وإضافته فوراً</p>
                      <input type="text" placeholder="اسم المنتج..." className="bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none" value={newProductName} onChange={e=>setNewProductName(e.target.value)}/>
                      <input type="number" placeholder="سعر الشراء الافتراضي..." className="bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none" value={newProductPrice} onChange={e=>setNewProductPrice(e.target.value)}/>
                      <button type="button" onClick={() => handleFastAddProduct(item.id)} className="w-full bg-brand-500 text-white rounded-lg py-1.5 text-xs font-bold shadow-glow">إنشاء المنتج</button>
                    </div>
                  )}
                </div>

                {/* الكمية */}
                <div className="w-full sm:w-24">
                  <input type="number" min="0.01" step="any" required placeholder="الكمية" 
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm text-white text-center outline-none focus:border-brand-500"
                    value={item.quantity} onChange={(e) => handleChangeItem(item.id, 'quantity', e.target.value)}
                  />
                </div>

                <div className="text-white/20 text-xs">x</div>

                {/* السعر */}
                <div className="w-full sm:w-28 relative">
                  <input type="number" min="0" step="any" required placeholder="السعر" 
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm text-white text-center outline-none focus:border-brand-500"
                    value={item.unit_price} onChange={(e) => handleChangeItem(item.id, 'unit_price', e.target.value)}
                  />
                  <span className="absolute left-2 top-2.5 text-[10px] text-white/30">ر.س</span>
                </div>

                <div className="text-white/20 text-xs">=</div>

                {/* الإجمالي */}
                <div className="w-full sm:w-28 text-left pl-2">
                  <p className="text-xs text-white/40">المجموع</p>
                  <p className="text-sm font-bold text-emerald-400">
                    {formatAmount(calcLineTotal(item.quantity, item.unit_price))}
                  </p>
                </div>

                {/* حذف */}
                <button type="button" onClick={() => handleRemoveItem(item.id)} disabled={items.length === 1} className="p-2 text-white/20 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-colors disabled:opacity-30">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* === المجموع والأزرار === */}
          <div className="flex flex-col sm:flex-row items-end justify-between gap-4 mt-6 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="w-full sm:w-auto">
              {loadingList && <p className="text-xs text-brand-400 flex items-center gap-1 animate-pulse"><PackageSearch size={12}/> جاري مزامنة القوائم...</p>}
            </div>
            
            <div className="text-left w-full sm:w-auto">
              <p className="text-xs text-white/50 mb-1">الإجمالي النهائي للفاتورة</p>
              <p className="text-3xl font-black" style={{ color: '#10b981', textShadow: '0 0 20px rgba(16,185,129,0.4)' }}>
                {formatAmount(totalAmount)} <span className="text-lg text-white/50 font-normal">ر.س</span>
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50">
              إلغاء
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 px-8">
              {saving ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <CheckCircle size={18} />}
              {saving ? 'جاري الاعتماد...' : 'اعتماد وحفظ הפاتورة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
