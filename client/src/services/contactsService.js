import { supabase } from '../supabaseClient';

/* =========================================
   جهات الاتصال (العملاء والموردين)
========================================= */

// جلب جهات الاتصال مع إمكانية الفلترة والترقيم
export async function fetchContactsList(page = 1, pageSize = 20, search = '', typeFilter = '') {
  let query = supabase
    .from('contacts')
    .select('*', { count: 'exact' });

  if (typeFilter) {
    query = query.eq('contact_type', typeFilter);
  }

  // ترتيب أبجدي أو زمني
  query = query.order('created_at', { ascending: false });

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;
  
  // فلترة محلية مبسطة تحسباً لعدم إعداد Full-Text Search
  let filtered = data;
  if (search) {
    const s = search.toLowerCase();
    filtered = data.filter(c => 
      c.name_ar?.toLowerCase().includes(s) || 
      c.phone?.includes(s) ||
      c.email?.toLowerCase().includes(s)
    );
  }

  return { contacts: filtered, totalCount: count };
}

// إنشاء أو تحديث جهة اتصال
export async function saveContact(contactData) {
  const isEditing = !!contactData.id;
  
  const payload = {
    name_ar: contactData.name_ar,
    name_en: contactData.name_en || null,
    contact_type: contactData.contact_type || 'customer',
    email: contactData.email || null,
    phone: contactData.phone || null,
    address: contactData.address || null,
  };

  let finalQuery;
  if (isEditing) {
    finalQuery = supabase.from('contacts').update(payload).eq('id', contactData.id);
  } else {
    finalQuery = supabase.from('contacts').insert([payload]);
  }

  const { data, error } = await finalQuery.select().single();
  
  if (error) throw error;
  return data;
}

// حذف جهة اتصال (إن أمكن برمجياً - عادة لا يحبذ حذف من له فواتير)
export async function deleteContact(contactId) {
  const { data, error } = await supabase
    .from('contacts')
    .delete()
    .eq('id', contactId);

  // قد يرجع خطأ إذا كان هناك مفاتيح أجنبية (Foreign keys) تمنع الحذف
  if (error) throw error;
  return data;
}
