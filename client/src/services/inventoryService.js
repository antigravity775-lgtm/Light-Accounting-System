import { supabase } from '../supabaseClient';

/* =========================================
   1. المخزون والمنتجات (Inventory & Products)
========================================= */

// جلب جميع المنتجات مع تفاصيل المخزون بطريقة محسّنة
export async function fetchInventory(page = 1, pageSize = 30, search = '', activeOnly = false) {
  let query = supabase
    .from('products')
    .select('*', { count: 'exact' });

  if (activeOnly) query = query.eq('is_active', true);

  if (search) {
    query = query.ilike('name_ar', `%${search}%`);
  }

  // ترتيب أبجدي أو حسب المشاهدة/الأحدث (اخترنا الأحدث)
  query = query.order('created_at', { ascending: false });

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;

  return { products: data, totalCount: count };
}

// إضافة منتج جديد بكامل التفاصيل
export async function saveProduct(productData) {
  const isEditing = !!productData.id;
  
  const payload = {
    name_ar: productData.name_ar,
    name_en: productData.name_en || null,
    sku: productData.sku || null,
    description: productData.description || null,
    unit_of_measure: productData.unit_of_measure || 'قطعة',
    sale_price: productData.sale_price || 0,
    purchase_price: productData.purchase_price || 0,
    current_stock: productData.current_stock || 0,
  };

  if (productData.is_active !== undefined) {
    payload.is_active = productData.is_active;
  }

  let finalQuery;
  if (isEditing) {
    finalQuery = supabase.from('products').update(payload).eq('id', productData.id);
  } else {
    finalQuery = supabase.from('products').insert([payload]);
  }

  const { data, error } = await finalQuery.select().single();
  if (error) throw error;
  return data;
}

// تعديل حالة النشاط للمنتج
export async function toggleProductActive(productId, isActive) {
  const { data, error } = await supabase
    .from('products')
    .update({ is_active: isActive })
    .eq('id', productId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// حذف منتج
export async function deleteProduct(productId) {
  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId);

  if (error) throw error;
  return data;
}
