import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { X, Plus, Trash2, Search, AlertCircle, CheckCircle, Store, ShieldAlert } from 'lucide-react';
import { fetchCustomers, createCustomer, createSalesInvoice } from '../../services/salesService';
import { fetchInventory } from '../../services/inventoryService';
import { calcInvoiceTotal, calcLineTotal, formatAmount } from '../../utils/currency';

export default function SalesModal({ isOpen, onClose, onSuccess }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  
  // Header
  const [customerId, setCustomerId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState('issued');
  
  // Items
  const [items, setItems] = useState([]);
  
  // UX States
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  
  const [newCustomerName, setNewCustomerName] = useState('');

  const loadLists = useCallback(async () => {
    setLoadingList(true);
    try {
      const [cData, pData] = await Promise.all([
        fetchCustomers(), 
        fetchInventory(1, 1000, '', true) // Fetch active products
      ]);
      setCustomers(cData);
      setProducts(pData.products);
      if (cData.length > 0 && !customerId) setCustomerId(cData[0].id);
    } catch (err) {
      console.error(err);
      setError('فشل في تحميل البيانات.');
    } finally {
      setLoadingList(false);
    }
  }, [customerId]);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setItems([{ id: Date.now(), product_id: '', quantity: 1, unit_price: 0 }]);
      if (customers.length === 0) loadLists();
    }
  }, [isOpen, loadLists, customers.length]);

  // Precision-safe total using decimal.js (avoids IEEE 754 float errors)
  const totalAmount = useMemo(() => calcInvoiceTotal(items), [items]);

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
        if (field === 'product_id') {
          const prod = products.find(p => p.id === value);
          if (prod) updated.unit_price = prod.sale_price || 0;
        }
        return updated;
      }
      return item;
    }));
  };

  const handleFastAddCustomer = async () => {
    if (!newCustomerName.trim()) return;
    try {
      const c = await createCustomer(newCustomerName.trim());
      setCustomers([...customers, c]);
      setCustomerId(c.id);
      setNewCustomerName('');
    } catch (err) {
      setError('خطأ في إضافة العميل: ' + err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.some(i => !i.product_id)) {
      setError('يرجى تحديد المنتج لجميع بنود الفاتورة.');
      return;
    }

    // التحقق من توافر المخزون
    for (const item of items) {
       const prod = products.find(p => p.id === item.product_id);
       if (prod && Number(item.quantity) > Number(prod.current_stock)) {
          setError(`الكمية المطلوبة للصنف (${prod.name_ar}) غير متوفرة في المخزون. المتاح: ${prod.current_stock}`);
          return;
       }
    }
    
    setSaving(true);
    setError(null);
    try {
      const billData = { customer_id: customerId, invoice_number: invoiceNumber, invoice_date: invoiceDate, status };
      await createSalesInvoice(billData, items);
      
      setSaving(false);
      onSuccess?.();
      onClose();
    } catch (err) {
      setError('حدث خطأ أثناء حفظ الفاتورة: ' + err.message);
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div 
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl animate-slide-up shadow-2xl"
        style={{ background: 'rgba(9,14,40,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
        dir="rtl"
      >
        <div className="sticky top-0 z-10 p-5 border-b border-white/5 flex items-center justify-between" style={{ background: 'rgba(9,14,40,0.95)' }}>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <span className="text-2xl text-blue-400"><Store size={24} /></span> فاتورة مبيعات جديدة
            </h2>
            <p className="text-xs text-white/40 mt-1">أنشئ المبيعات وسيقوم النظام بخصم المخزون وإنشاء حسابات الإيرادات تلقائياً.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/50">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2 animate-shake">
              <ShieldAlert size={16} /> {error}
            </div>
          )}

          {/* رأس الفاتورة */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">العميل <span className="text-red-400">*</span></label>
              <div className="flex gap-2">
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  value={customerId} onChange={(e) => setCustomerId(e.target.value)} required
                >
                  <option value="" disabled className="bg-[#090e28]">اختر العميل</option>
                  {customers.map(c => <option key={c.id} value={c.id} className="bg-[#090e28]">{c.name_ar}</option>)}
                  <option value="new" className="bg-blue-500/20">+ إضافة عميل سريع...</option>
                </select>
              </div>
              {customerId === 'new' && (
                <div className="mt-2 flex gap-2 animate-fade-in">
                  <input 
                    type="text" placeholder="اسم العميل..." 
                    className="flex-1 bg-black/20 border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none"
                    value={newCustomerName} onChange={e => setNewCustomerName(e.target.value)}
                  />
                  <button type="button" onClick={handleFastAddCustomer} className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-lg text-xs hover:bg-blue-500/30">حفظ</button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">رقم الفاتورة (اختياري)</label>
              <input 
                type="text" placeholder="تلقائي إن تُرك فارغاً" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">تاريخ الفاتورة</label>
              <input 
                type="date" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">الحالة</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-blue-400 font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                value={status} onChange={e => setStatus(e.target.value)}
              >
                <option value="draft" className="bg-[#090e28] text-gray-400">مسودة</option>
                <option value="issued" className="bg-[#090e28] text-blue-400">مُصدرة للعميل</option>
                <option value="paid" className="bg-[#090e28] text-emerald-400">مدفوعة بالكامل</option>
              </select>
            </div>
          </div>

          <div className="neon-line opacity-20 mb-6 bg-gradient-to-r from-transparent via-blue-500 to-transparent" />

          {/* البنود */}
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">المنتجات المباعة</h3>
            <button type="button" onClick={handleAddItem} className="text-xs flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20">
              <Plus size={14} /> عنصر إضافي
            </button>
          </div>

          <div className="space-y-3 mb-8">
            {items.map((item, index) => {
              const selectedProduct = products.find(p => p.id === item.product_id);
              const isStockLow = selectedProduct && Number(item.quantity) > Number(selectedProduct.current_stock);
              
              return (
              <div key={item.id} className="flex flex-col sm:flex-row gap-3 p-3 rounded-2xl bg-white/[0.02] border border-white/5 items-start sm:items-center">
                <span className="text-white/20 text-xs w-5 text-center font-mono">{index + 1}</span>
                
                <div className="flex-1 w-full relative">
                  <select 
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                    value={item.product_id} onChange={(e) => handleChangeItem(item.id, 'product_id', e.target.value)} required
                  >
                    <option value="" disabled className="bg-[#090e28]">اختر المنتج...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id} className="bg-[#090e28]">
                        {p.name_ar} (الرصيد: {p.current_stock})
                      </option>
                    ))}
                  </select>
                  {isStockLow && (
                     <p className="absolute -bottom-4 right-2 text-[9px] text-red-400 font-bold">الكمية المطلوبة غير متوفرة!</p>
                  )}
                </div>

                <div className="w-full sm:w-24">
                  <input type="number" min="0.01" step="any" required placeholder="الكمية" 
                    className={`w-full bg-black/20 border rounded-xl px-3 py-2 text-sm text-white text-center outline-none focus:border-blue-500 ${isStockLow ? 'border-red-500' : 'border-white/10'}`}
                    value={item.quantity} onChange={(e) => handleChangeItem(item.id, 'quantity', e.target.value)}
                  />
                </div>

                <div className="text-white/20 text-xs">x</div>

                <div className="w-full sm:w-28 relative">
                  <input type="number" min="0" step="any" required placeholder="السعر" 
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm text-white text-center outline-none focus:border-blue-500"
                    value={item.unit_price} onChange={(e) => handleChangeItem(item.id, 'unit_price', e.target.value)}
                  />
                  <span className="absolute left-2 top-2.5 text-[10px] text-white/30">ر.س</span>
                </div>

                <div className="text-white/20 text-xs">=</div>

                <div className="w-full sm:w-28 text-left pl-2">
                  <p className="text-xs text-white/40">المجموع</p>
                  <p className="text-sm font-bold text-blue-400">
                    {formatAmount(calcLineTotal(item.quantity, item.unit_price))}
                  </p>
                </div>

                <button type="button" onClick={() => handleRemoveItem(item.id)} disabled={items.length === 1} className="p-2 text-white/20 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-colors disabled:opacity-30">
                  <Trash2 size={16} />
                </button>
              </div>
            )})}
          </div>

          <div className="flex flex-col sm:flex-row items-end justify-between gap-4 mt-6 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="w-full sm:w-auto">
            </div>
            
            <div className="text-left w-full sm:w-auto">
              <p className="text-xs text-white/50 mb-1">الإجمالي النهائي للفاتورة</p>
              <p className="text-3xl font-black text-white" style={{ textShadow: '0 0 20px rgba(59,130,246,0.3)' }}>
                {formatAmount(totalAmount)} <span className="text-lg text-white/50 font-normal">ر.س</span>
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50">
              إلغاء
            </button>
            <button type="submit" disabled={saving || items.some(i => products.find(p=>p.id===i.product_id)?.current_stock < i.quantity)} className="btn-primary flex items-center gap-2 px-8" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', boxShadow: '0 8px 32px rgba(59,130,246,0.3)' }}>
              {saving ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <CheckCircle size={18} />}
              {saving ? 'جاري الإصدار...' : 'إصدار הפاتورة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
