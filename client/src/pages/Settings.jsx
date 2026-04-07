import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, User, Building2, Save, LogOut, CheckCircle } from 'lucide-react';
import { fetchSettings, updateSettings, logoutUser } from '../services/settingsService';
import SkeletonLoader from '../components/ui/SkeletonLoader';

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    email: '',
    role: '',
    fullName: '',
    companyName: '',
    taxNumber: '',
    companyAddress: '',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await fetchSettings();
      setFormData({
        email: data.email || '',
        role: data.role || '',
        fullName: data.fullName || '',
        companyName: data.companyName || '',
        taxNumber: data.taxNumber || '',
        companyAddress: data.companyAddress || '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setError(null);
    try {
      await updateSettings(formData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError('فشل حفظ الإعدادات: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('هل أنت متأكد من رغبتك في تسجيل الخروج؟')) {
      try {
        await logoutUser();
      } catch (err) {
        alert('فشل تسجيل الخروج: ' + err.message);
      }
    }
  };

  const roleName = formData.role === 'admin' ? 'مدير النظام' : formData.role === 'accountant' ? 'محاسب' : 'مستخدم';

  if (loading) {
    return (
      <div className="animate-fade-in space-y-6 max-w-4xl mx-auto">
        <SkeletonLoader className="h-32 w-full" />
        <SkeletonLoader className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6 max-w-4xl mx-auto pb-10">
      
      {/* رأس الصفحة */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-6 border-b-4 border-brand-500">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            <div className="p-3 bg-brand-500/20 rounded-2xl text-brand-400">
              <SettingsIcon size={24} />
            </div>
            الإعدادات
          </h2>
          <p className="text-sm text-white/50 mt-1">إعدادات ملفك الشخصي وبيانات المؤسسة للطباعة والتقارير.</p>
        </div>
        
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-xl transition-colors font-bold text-sm"
        >
          <LogOut size={16} /> تسجيل الخروج
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {saveSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm flex items-center gap-2 animate-bounce-in">
          <CheckCircle size={18} /> تم حفظ الإعدادات بنجاح!
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* بيانات المستخدم الحسابية */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
            <User className="text-brand-400" size={20} />
            البيانات الشخصية
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">الاسم الكامل</label>
              <input 
                type="text" required
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-500 outline-none"
                value={formData.fullName}
                onChange={e => setFormData({...formData, fullName: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">البريد الإلكتروني (لا يمكن تغييره)</label>
              <input 
                type="email" disabled
                className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-white/50 cursor-not-allowed"
                value={formData.email}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-semibold text-white/60">الصلاحية</label>
              <div className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-brand-400 font-bold">
                {roleName}
              </div>
            </div>
          </div>
        </div>

        {/* إعدادات المؤسسة / الشركة */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
            <Building2 className="text-emerald-400" size={20} />
            بيانات المؤسسة (للفواتير والتقارير)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-semibold text-white/60">اسم المؤسسة التجاري</label>
              <input 
                type="text" placeholder="مثال: شركة التقنية الحديثة لتقنية المعلومات"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-500 outline-none"
                value={formData.companyName}
                onChange={e => setFormData({...formData, companyName: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">الرقم الضريبي (VAT Number)</label>
              <input 
                type="text" placeholder="مثال: 310000000000003"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-500 outline-none font-mono text-left"
                value={formData.taxNumber}
                onChange={e => setFormData({...formData, taxNumber: e.target.value})}
                dir="ltr"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/60">العنوان أو الفرع</label>
              <input 
                type="text" placeholder="الرياض، حي العليا، شارع الأمير محمد بن عبدالعزيز"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-500 outline-none"
                value={formData.companyAddress}
                onChange={e => setFormData({...formData, companyAddress: e.target.value})}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={saving}
            className="btn-primary flex items-center gap-2 py-3 px-8 text-sm disabled:opacity-50"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={18} />
            )}
            حفظ الإعدادات
          </button>
        </div>

      </form>
    </div>
  );
}
