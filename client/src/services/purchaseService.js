import { supabase } from '../supabaseClient';

/**
 * دالة لاستخراج المستخدم الحالي
 */
async function getCurrentUser() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session) throw new Error('يرجى تسجيل الدخول أولاً');
  return session.user;
}

/* =========================================
   1. المستندات الرئيسية (Bills Items)
========================================= */

// جلب قائمة فواتير المشتريات (مع الموردين)
export async function fetchPurchaseBills(page = 1, pageSize = 20, search = '', status = '') {
  let query = supabase
    .from('purchase_bills')
    .select(`
      *,
      contacts ( name_ar )
    `, { count: 'exact' });

  if (status) {
    query = query.eq('status', status);
  }

  // ترتيب من الأحدث
  query = query.order('created_at', { ascending: false });

  // ترقيم الصفحات
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;
  
  if (error) throw error;
  
  // بحث محلي مبسط إن لم نستخدم Full-Text Search في DB
  let filtered = data;
  if (search) {
    const s = search.toLowerCase();
    filtered = data.filter(b => 
      b.bill_number?.toLowerCase().includes(s) || 
      b.contacts?.name_ar?.toLowerCase().includes(s)
    );
  }

  return { bills: filtered, totalCount: count };
}

// إنشاء فاتورة مشتريات جديدة مع تفاصيلها
export async function createPurchaseBill(billData, itemsData) {
  const user = await getCurrentUser();
  
  // 1. توليد رقم فاتورة تلقائي إن لم يوجد
  const billNumber = billData.bill_number || `PB-${Date.now()}`;

  // 2. إدراج رأس الفاتورة
  const { data: insertedBill, error: billError } = await supabase
    .from('purchase_bills')
    .insert([{
      vendor_id: billData.vendor_id,
      bill_number: billNumber,
      bill_date: billData.bill_date || new Date().toISOString().split('T')[0],
      due_date: billData.due_date,
      status: billData.status || 'draft',
      notes: billData.notes,
      created_by: user.id
    }])
    .select()
    .single();

  if (billError) throw billError;

  // 3. تجهيز أصناف الفاتورة للارتباط برأس الفاتورة
  if (itemsData && itemsData.length > 0) {
    const formattedItems = itemsData.map(item => ({
      purchase_bill_id: insertedBill.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: item.quantity * item.unit_price
    }));

    const { error: itemsError } = await supabase
      .from('purchase_bill_items')
      .insert(formattedItems);

    if (itemsError) {
      // رولباك يدوي لو فشل إدخال البنود
      await supabase.from('purchase_bills').delete().eq('id', insertedBill.id);
      throw itemsError;
    }
  }

  return insertedBill;
}

// تحديث حالة الفاتورة (مثلا إلى مدفوعة)
export async function updatePurchaseBillStatus(billId, newStatus) {
  const { data, error } = await supabase
    .from('purchase_bills')
    .update({ status: newStatus })
    .eq('id', billId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/* =========================================
   2. الموردين (Vendors)
========================================= */

// جلب قائمة الموردين
export async function fetchVendors() {
  const { data, error } = await supabase
    .from('contacts')
    .select('id, name_ar, name_en')
    .in('contact_type', ['vendor', 'both'])
    .order('name_ar');

  if (error) throw error;
  return data;
}

// إنشاء مورد سريع
export async function createVendor(name) {
  const { data, error } = await supabase
    .from('contacts')
    .insert([{ name_ar: name, contact_type: 'vendor' }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/* =========================================
   3. المنتجات (Products)
========================================= */

// جلب قائمة المنتجات
export async function fetchProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('id, name_ar, purchase_price, current_stock')
    .eq('is_active', true)
    .order('name_ar');

  if (error) throw error;
  return data;
}

// إنشاء منتج سريع
export async function createProduct({ name, purchasePrice }) {
  const { data, error } = await supabase
    .from('products')
    .insert([{ 
      name_ar: name, 
      purchase_price: purchasePrice, 
      sale_price: purchasePrice * 1.5, // سعر بيع مبدئي
      unit_of_measure: 'قطعة' 
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}
