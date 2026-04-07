import React, { useState, useEffect } from 'react';
import { X, CheckCircle, PackageSearch, AlertCircle, Loader2 } from 'lucide-react';
import { saveProduct } from '../../services/inventoryService';

export default function ProductModal({ isOpen, onClose, onSuccess, initialData = null }) {
  const isEditing = !!initialData;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    sku: '',
    description: '',
    unit_of_measure: 'قطعة',
    sale_price: '',
    purchase_price: '',
    current_stock: '',
    is_active: true
  });

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (initialData) {
        setFormData({
          id: initialData.id,
          name_ar: initialData.name_ar || '',
          name_en: initialData.name_en || '',
          sku: initialData.sku || '',
          description: initialData.description || '',
          unit_of_measure: initialData.unit_of_measure || 'قطعة',
          sale_price: initialData.sale_price || '',
          purchase_price: initialData.purchase_price || '',
          current_stock: initialData.current_stock || '',
          is_active: initialData.is_active ?? true
        });
      } else {
        setFormData({
          name_ar: '', name_en: '', sku: '', description: '',
          unit_of_measure: 'قطعة', sale_price: '', purchase_price: '', current_stock: '', is_active: true
        });
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name_ar) {
      setError('يرجى إدخال اسم المنتج.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const payload = {
        ...formData,
        sale_price: Number(formData.sale_price) || 0,
        purchase_price: Number(formData.purchase_price) || 0,
        current_stock: Number(formData.current_stock) || 0,
      };
      
      await saveProduct(payload);
      setLoading(false);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء حفظ المنتج: ' + err.message);
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div 
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl animate-slide-up shadow-2xl"
        style={{ background: 'rgba(9,14,40,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
        dir="rtl"
      >
        <div className="sticky top-0 z-10 p-5 border-b border-white/5 flex items-center justify-between" style={{ background: 'rgba(9,14,40,0.95)' }}>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <span className="text-2xl"><PackageSearch size={24} className="text-brand-400" /></span> 
              {isEditing ? 'تعديل بيانات المنتج' : 'إنشاء منتج جديد'}
            </h2>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">الاسم (عربي) <span className="text-red-400">*</span></label>
              <input 
                autoFocus type="text" placeholder="اسم المنتج..." required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none"
                value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">الاسم (إنجليزي)</label>
              <input 
                type="text" placeholder="Product name..." dir="ltr"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none"
                value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">كود المنتج (SKU)</label>
              <input 
                type="text" placeholder="مثال: PRD-001" dir="ltr"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none text-right"
                value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">وحدة القياس</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none"
                value={formData.unit_of_measure} onChange={e => setFormData({...formData, unit_of_measure: e.target.value})}
              >
                <option className="bg-[#090e28]" value="قطعة">قطعة</option>
                <option className="bg-[#090e28]" value="كرتون">كرتون</option>
                <option className="bg-[#090e28]" value="متر">متر</option>
                <option className="bg-[#090e28]" value="كجم">كيلوجرام</option>
                <option className="bg-[#090e28]" value="وحدة">وحدة</option>
                <option className="bg-[#090e28]" value="خدمة">خدمة</option>
              </select>
            </div>

            <div className="space-y-2 relative">
              <label className="text-xs font-semibold text-white/60">سعر الشراء المتوقع</label>
              <input 
                type="number" min="0" step="any" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none text-left"
                value={formData.purchase_price} onChange={e => setFormData({...formData, purchase_price: e.target.value})}
              />
              <span className="absolute left-3 top-[32px] text-xs text-white/40">ر.س</span>
            </div>

            <div className="space-y-2 relative">
              <label className="text-xs font-semibold text-white/60">سعر البيع للجمهور</label>
              <input 
                type="number" min="0" step="any" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none text-left"
                value={formData.sale_price} onChange={e => setFormData({...formData, sale_price: e.target.value})}
              />
              <span className="absolute left-3 top-[32px] text-xs text-white/40">ر.س</span>
            </div>

            <div className="space-y-2 md:col-span-2 relative">
              <label className="text-xs font-semibold text-white/60">الرصيد الافتتاحي (الكمية الحالية)</label>
              <input 
                type="number" min="0" step="any" 
                className="w-full bg-brand-500/10 border border-brand-500/30 rounded-xl px-4 py-2.5 text-sm text-brand-100 focus:ring-2 focus:ring-brand-500 outline-none text-left"
                value={formData.current_stock} onChange={e => setFormData({...formData, current_stock: e.target.value})}
                placeholder="مثال: 100"
              />
              <span className="text-[10px] text-brand-400 mt-1 block">ملاحظة: تعديل الرصيد يدوياً سيؤثر على القوائم المالية فوراً دون تسجيل حركات شراء أو مبيعات.</span>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-semibold text-white/60">وصف المنتج (اختياري)</label>
              <textarea 
                placeholder="وصف أو تفاصيل إضافية عن المنتج..." rows="2"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none resize-none"
                value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="md:col-span-2 pt-2">
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 rounded accent-brand-500"
                  checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})}
                />
                <div className="flex flex-col">
                  <span className="text-sm text-white font-semibold">الصنف نشط</span>
                  <span className="text-[10px] text-white/40">يمكن استخدامه في فواتير المبيعات والمشتريات</span>
                </div>
              </label>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-white/10">
            <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50">
              إلغاء
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 px-8">
              {loading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
              {loading ? 'جاري الحفظ...' : 'حفظ بيانات المنتج'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
