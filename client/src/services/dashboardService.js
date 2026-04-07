import { supabase } from '../supabaseClient';
import { startOfMonth, endOfMonth, subMonths, format, parseISO, isAfter } from 'date-fns';
import { sumArray, add, toDecimal } from '../utils/currency';

/* ─────────────────────────────────────────────
   Helper: تجميع القيم الشهرية (آخر N أشهر)
───────────────────────────────────────────── */
function buildMonthlyMap(months = 6) {
  const map = {};
  for (let i = months - 1; i >= 0; i--) {
    const d = subMonths(new Date(), i);
    map[format(d, 'yyyy-MM')] = 0;
  }
  return map;
}

/* ─────────────────────────────────────────────
   1. ملخص مالي — البطاقات الأربع
───────────────────────────────────────────── */
export async function fetchFinancialSummary() {
  const now = new Date();
  const startCurrent = format(startOfMonth(now), 'yyyy-MM-dd');
  const endCurrent   = format(endOfMonth(now),   'yyyy-MM-dd');
  const startPrev    = format(startOfMonth(subMonths(now, 1)), 'yyyy-MM-dd');
  const endPrev      = format(endOfMonth(subMonths(now, 1)),   'yyyy-MM-dd');

  // إجمالي الإيرادات (المدفوعة) — الشهر الحالي
  const { data: revCur } = await supabase
    .from('sales_invoices')
    .select('total_amount')
    .in('status', ['paid', 'issued', 'partially_paid'])
    .gte('invoice_date', startCurrent)
    .lte('invoice_date', endCurrent);

  // إجمالي الإيرادات — الشهر السابق
  const { data: revPrev } = await supabase
    .from('sales_invoices')
    .select('total_amount')
    .in('status', ['paid', 'issued', 'partially_paid'])
    .gte('invoice_date', startPrev)
    .lte('invoice_date', endPrev);

  // إجمالي المصروفات (المدفوعة) — الشهر الحالي
  const { data: expCur } = await supabase
    .from('purchase_bills')
    .select('total_amount')
    .in('status', ['paid', 'received', 'partially_paid'])
    .gte('bill_date', startCurrent)
    .lte('bill_date', endCurrent);

  // إجمالي المصروفات — الشهر السابق
  const { data: expPrev } = await supabase
    .from('purchase_bills')
    .select('total_amount')
    .in('status', ['paid', 'received', 'partially_paid'])
    .gte('bill_date', startPrev)
    .lte('bill_date', endPrev);

  // الفواتير المعلقة (issued + partially_paid)
  const { data: pendingInv } = await supabase
    .from('sales_invoices')
    .select('total_amount, id')
    .in('status', ['issued', 'partially_paid']);

  // الفواتير المتأخرة
  const { data: overdueInv } = await supabase
    .from('sales_invoices')
    .select('total_amount, id, due_date')
    .in('status', ['issued', 'partially_paid']);

  const today = new Date();
  const overdue = (overdueInv || []).filter(
    inv => inv.due_date && isAfter(today, parseISO(inv.due_date))
  );

  // Precision-safe aggregation using decimal.js
  const sumCol = arr => sumArray(arr, r => r.total_amount || 0);
  const pct = (cur, prev) => {
    const c = toDecimal(cur), p = toDecimal(prev);
    if (p.isZero()) return c.greaterThan(0) ? 100 : 0;
    return c.minus(p).dividedBy(p).times(100).toDecimalPlaces(1).toNumber();
  };

  const totalRevenue   = sumCol(revCur).toNumber();
  const prevRevenue    = sumCol(revPrev).toNumber();
  const totalExpenses  = sumCol(expCur).toNumber();
  const prevExpenses   = sumCol(expPrev).toNumber();
  const netProfit      = toDecimal(totalRevenue).minus(totalExpenses).toNumber();
  const prevNetProfit  = toDecimal(prevRevenue).minus(prevExpenses).toNumber();

  return {
    totalRevenue,
    revenuePct:  pct(totalRevenue,  prevRevenue),
    totalExpenses,
    expensesPct: pct(totalExpenses, prevExpenses),
    netProfit,
    profitPct:   pct(netProfit,     prevNetProfit),
    pendingAmount: sumCol(pendingInv).toNumber(),
    pendingCount:  (pendingInv || []).length,
    overdueAmount: sumCol(overdue).toNumber(),
    overdueCount:  overdue.length,
  };
}

/* ─────────────────────────────────────────────
   2. بيانات الرسم البياني (6 أشهر)
───────────────────────────────────────────── */
export async function fetchChartData(months = 6) {
  const start = format(startOfMonth(subMonths(new Date(), months - 1)), 'yyyy-MM-dd');

  const { data: salesData } = await supabase
    .from('sales_invoices')
    .select('invoice_date, total_amount, status')
    .gte('invoice_date', start);

  const { data: purchData } = await supabase
    .from('purchase_bills')
    .select('bill_date, total_amount, status')
    .gte('bill_date', start);

  const revenueMap  = buildMonthlyMap(months);
  const expenseMap  = buildMonthlyMap(months);

  // Precision-safe monthly aggregation
  (salesData || []).forEach(r => {
    const key = format(parseISO(r.invoice_date), 'yyyy-MM');
    if (key in revenueMap) {
      revenueMap[key] = toDecimal(revenueMap[key]).plus(r.total_amount || 0).toNumber();
    }
  });

  (purchData || []).forEach(r => {
    const key = format(parseISO(r.bill_date), 'yyyy-MM');
    if (key in expenseMap) {
      expenseMap[key] = toDecimal(expenseMap[key]).plus(r.total_amount || 0).toNumber();
    }
  });

  const ARABIC_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  return Object.keys(revenueMap).map(key => {
    const revenue  = revenueMap[key];
    const expenses = expenseMap[key];
    const profit   = toDecimal(revenue).minus(expenses).toNumber();
    const monthIdx = parseInt(key.split('-')[1]) - 1;
    return {
      month:   ARABIC_MONTHS[monthIdx],
      revenue,
      expenses,
      profit,
      cashFlow: profit,
    };
  });
}

/* ─────────────────────────────────────────────
   3. آخر المعاملات
───────────────────────────────────────────── */
export async function fetchRecentTransactions(limit = 15) {
  const { data } = await supabase
    .from('transactions')
    .select(`
      id, transaction_date, description, amount, reference_type,
      debitAccount:chart_of_accounts!transactions_debit_account_id_fkey(name_ar),
      creditAccount:chart_of_accounts!transactions_credit_account_id_fkey(name_ar)
    `)
    .order('transaction_date', { ascending: false })
    .limit(limit);

  return (data || []).map(t => ({
    id:       t.id,
    date:     t.transaction_date,
    desc:     t.description || '—',
    amount:   Number(t.amount || 0),
    type:     t.reference_type || 'transaction',
    debit:    t.debitAccount?.name_ar  || '—',
    credit:   t.creditAccount?.name_ar || '—',
    status:   t.reference_type === 'payment' ? 'مكتمل' : 'مسجل',
  }));
}

/* ─────────────────────────────────────────────
   4. تقدم الفواتير
───────────────────────────────────────────── */
export async function fetchInvoiceProgress() {
  const { data } = await supabase
    .from('sales_invoices')
    .select('status, total_amount');

  const groups = { paid: 0, issued: 0, partially_paid: 0, draft: 0, cancelled: 0 };
  const counts = { paid: 0, issued: 0, partially_paid: 0, draft: 0, cancelled: 0 };

  (data || []).forEach(inv => {
    const s = inv.status;
    if (s in groups) {
      // Precision-safe accumulation
      groups[s] = toDecimal(groups[s]).plus(inv.total_amount || 0).toNumber();
      counts[s]++;
    }
  });

  const today = new Date();
  const { data: allInv } = await supabase.from('sales_invoices').select('status, total_amount, due_date');
  let overdueAmt = toDecimal(0); let overdueCount = 0;
  (allInv || []).forEach(inv => {
    if (inv.due_date && isAfter(today, parseISO(inv.due_date)) && ['issued','partially_paid'].includes(inv.status)) {
      overdueAmt = overdueAmt.plus(inv.total_amount || 0);
      overdueCount++;
    }
  });

  return {
    paid:         { amount: toDecimal(groups.paid).toNumber(),         count: counts.paid },
    pending:      { amount: toDecimal(groups.issued).plus(groups.partially_paid).toNumber(), count: counts.issued + counts.partially_paid },
    overdue:      { amount: overdueAmt.toNumber(),                     count: overdueCount },
    draft:        { amount: toDecimal(groups.draft).toNumber(),        count: counts.draft },
  };
}

/* ─────────────────────────────────────────────
   5. المدفوعات القادمة (فواتير بتاريخ استحقاق قريب)
───────────────────────────────────────────── */
export async function fetchUpcomingPayments() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const in30  = format(new Date(Date.now() + 30 * 86400000), 'yyyy-MM-dd');

  const { data: salesDue } = await supabase
    .from('sales_invoices')
    .select('invoice_number, total_amount, due_date, contacts(name_ar)')
    .in('status', ['issued', 'partially_paid'])
    .gte('due_date', today)
    .lte('due_date', in30)
    .order('due_date', { ascending: true })
    .limit(5);

  const { data: purchDue } = await supabase
    .from('purchase_bills')
    .select('bill_number, total_amount, due_date, contacts(name_ar)')
    .in('status', ['received', 'partially_paid'])
    .gte('due_date', today)
    .lte('due_date', in30)
    .order('due_date', { ascending: true })
    .limit(5);

  const sales  = (salesDue  || []).map(r => ({ ...r, kind: 'قبض', ref: r.invoice_number, party: r.contacts?.name_ar || '—' }));
  const purch  = (purchDue  || []).map(r => ({ ...r, kind: 'دفع',  ref: r.bill_number,   party: r.contacts?.name_ar || '—' }));

  return [...sales, ...purch].sort((a, b) => a.due_date?.localeCompare(b.due_date));
}

/* ─────────────────────────────────────────────
   6. إحصائيات العملاء والموردون
───────────────────────────────────────────── */
export async function fetchContactStats() {
  const { count: customers } = await supabase
    .from('contacts')
    .select('id', { count: 'exact', head: true })
    .in('contact_type', ['customer', 'both']);

  const { count: vendors } = await supabase
    .from('contacts')
    .select('id', { count: 'exact', head: true })
    .in('contact_type', ['vendor', 'both']);

  return { customers: customers || 0, vendors: vendors || 0 };
}
