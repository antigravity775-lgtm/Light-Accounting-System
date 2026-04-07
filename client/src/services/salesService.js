import { supabase } from '../supabaseClient';

async function getCurrentUser() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session) throw new Error('يرجى تسجيل الدخول أولاً');
  return session.user;
}

/* =========================================
   1. فواتير المبيعات (Sales Invoices)
========================================= */

// جلب الفواتير
export async function fetchSalesInvoices(page = 1, pageSize = 20, search = '', status = '') {
  let query = supabase
    .from('sales_invoices')
    .select(`
      *,
      contacts ( name_ar )
    `, { count: 'exact' });

  if (status) query = query.eq('status', status);

  query = query.order('created_at', { ascending: false });

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;
  
  let filtered = data;
  if (search) {
    const s = search.toLowerCase();
    filtered = data.filter(i => 
      i.invoice_number?.toLowerCase().includes(s) || 
      i.contacts?.name_ar?.toLowerCase().includes(s)
    );
  }

  return { invoices: filtered, totalCount: count };
}

// إنشاء فاتورة بيع جديدة
export async function createSalesInvoice(invoiceData, itemsData) {
  const user = await getCurrentUser();
  const invoiceNumber = invoiceData.invoice_number || `INV-${Date.now()}`;

  // 1. إدراج رأس الفاتورة
  const { data: insertedInvoice, error: invError } = await supabase
    .from('sales_invoices')
    .insert([{
      customer_id: invoiceData.customer_id,
      invoice_number: invoiceNumber,
      invoice_date: invoiceData.invoice_date || new Date().toISOString().split('T')[0],
      due_date: invoiceData.due_date,
      status: invoiceData.status || 'draft',
      notes: invoiceData.notes,
      created_by: user.id
    }])
    .select()
    .single();

  if (invError) throw invError;

  // 2. إدراج الأصناف
  if (itemsData && itemsData.length > 0) {
    const formattedItems = itemsData.map(item => ({
      sales_invoice_id: insertedInvoice.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: item.quantity * item.unit_price
    }));

    const { error: itemsError } = await supabase
      .from('sales_invoice_items')
      .insert(formattedItems);

    if (itemsError) {
      await supabase.from('sales_invoices').delete().eq('id', insertedInvoice.id);
      throw itemsError;
    }
  }

  return insertedInvoice;
}

export async function updateSalesInvoiceStatus(invoiceId, newStatus) {
  const { data, error } = await supabase
    .from('sales_invoices')
    .update({ status: newStatus })
    .eq('id', invoiceId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/* =========================================
   2. العملاء (Customers)
========================================= */

export async function fetchCustomers() {
  const { data, error } = await supabase
    .from('contacts')
    .select('id, name_ar, name_en')
    .in('contact_type', ['customer', 'both'])
    .order('name_ar');

  if (error) throw error;
  return data;
}

export async function createCustomer(name) {
  const { data, error } = await supabase
    .from('contacts')
    .insert([{ name_ar: name, contact_type: 'customer' }])
    .select()
    .single();

  if (error) throw error;
  return data;
}
