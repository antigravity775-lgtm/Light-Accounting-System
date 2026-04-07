import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Users, AlertCircle, Loader2 } from 'lucide-react';
import { saveContact } from '../../services/contactsService';

export default function ContactModal({ isOpen, onClose, onSuccess, initialData = null }) {
  const isEditing = !!initialData;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    contact_type: 'customer',
    phone: '',
    email: '',
    address: ''
  });

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (initialData) {
        setFormData({
          id: initialData.id,
          name_ar: initialData.name_ar || '',
          name_en: initialData.name_en || '',
          contact_type: initialData.contact_type || 'customer',
          phone: initialData.phone || '',
          email: initialData.email || '',
          address: initialData.address || ''
        });
      } else {
        setFormData({
          name_ar: '', name_en: '', contact_type: 'customer', phone: '', email: '', address: ''
        });
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name_ar) {
      setError('يرجى إدخال اسم جهة الاتصال.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      await saveContact(formData);
      setLoading(false);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء حفظ جهة الاتصال: ' + err.message);
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div 
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl animate-slide-up shadow-2xl"
        style={{ background: 'rgba(9,14,40,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
        dir="rtl"
      >
        <div className="sticky top-0 z-10 p-5 border-b border-white/5 flex items-center justify-between" style={{ background: 'rgba(9,14,40,0.95)' }}>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <span className="text-2xl"><Users size={24} className="text-purple-400" /></span> 
              {isEditing ? 'تعديل السجل' : 'إضافة جهة اتصال'}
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

          <div className="space-y-4 mb-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">الاسم (عربي) <span className="text-red-400">*</span></label>
              <input 
                autoFocus type="text" placeholder="اسم العميل أو المورد..." required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none"
                value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <label className="text-xs font-semibold text-white/60">نوع جهة الاتصال</label>
                 <select 
                   className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none appearance-none"
                   value={formData.contact_type} onChange={e => setFormData({...formData, contact_type: e.target.value})}
                 >
                   <option className="bg-[#090e28]" value="customer">عميل / زبون</option>
                   <option className="bg-[#090e28]" value="vendor">مورد / تاجر جملة</option>
                   <option className="bg-[#090e28]" value="both">كلاهما (عميل ومورد)</option>
                 </select>
               </div>
               
               <div className="space-y-2">
                 <label className="text-xs font-semibold text-white/60">الهاتف رقم</label>
                 <input 
                   type="text" placeholder="05xxxxxxxx" dir="ltr"
                   className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none text-right"
                   value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                 />
               </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">البريد الإلكتروني</label>
              <input 
                type="email" placeholder="example@domain.com" dir="ltr"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none text-right"
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">العنوان أو التفاصيل</label>
              <textarea 
                placeholder="المدينة، الحي أو أي معلومة أخرى..." rows="2"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}
              />
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-white/10">
            <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50">
              إلغاء
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 px-8" style={{ background: 'linear-gradient(135deg, #a855f7, #7e22ce)', boxShadow: '0 8px 32px rgba(168,85,247,0.3)' }}>
              {loading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
              {loading ? 'جاري الحفظ...' : 'حفظ السجل'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
