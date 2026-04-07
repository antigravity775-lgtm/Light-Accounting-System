import { supabase } from '../supabaseClient';

export async function fetchSettings() {
  // 1. جلب بيانات المستخدم الأساسية من Auth
  const { data: { session }, error: authError } = await supabase.auth.getSession();
  if (authError) throw authError;
  const user = session?.user;
  if (!user) throw new Error('يرجى تسجيل الدخول أولاً');

  // 2. جلب بيانات البروفايل (بما في ذلك اسم الشركة والرقم الضريبي من التحديث الجديد)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('full_name, role, company_name, tax_number, company_address, is_active')
    .eq('id', user.id)
    .single();

  if (profileError && profileError.code !== 'PGRST116') {
    throw profileError;
  }

  return {
    email: user.email,
    uid: user.id,
    fullName: profile?.full_name || '',
    role: profile?.role || 'user',
    companyName: profile?.company_name || '',
    taxNumber: profile?.tax_number || '',
    companyAddress: profile?.company_address || '',
  };
}

export async function updateSettings(settingsData) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) throw new Error('غير مصرح لك');

  // تحديث البروفايل بالمعلومات الشخصية والشركة
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: settingsData.fullName,
      company_name: settingsData.companyName,
      tax_number: settingsData.taxNumber,
      company_address: settingsData.companyAddress,
      updated_at: new Date().toISOString()
    })
    .eq('id', session.user.id);

  if (error) throw error;
  return true;
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  // إعادة التوجيه لصفحة تسجيل الدخول ستتم من خلال App.jsx (onAuthStateChange)
  window.location.href = '/'; 
}
