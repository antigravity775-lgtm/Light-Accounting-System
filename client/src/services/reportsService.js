/**
 * reportsService.js
 * Fetches all aggregated financial data for the Reports page.
 * All monetary arithmetic uses decimal.js via the currency utility.
 */
import { supabase } from '../supabaseClient';
import {
  startOfMonth, endOfMonth, startOfQuarter, endOfQuarter,
  startOfYear, endOfYear, subMonths, format, parseISO
} from 'date-fns';
import { sumArray, toDecimal, multiply } from '../utils/currency';

/* ── Helper: build date range from period key ── */
export function buildDateRange(period) {
  const now = new Date();
  switch (period) {
    case 'this_month':
      return { from: format(startOfMonth(now), 'yyyy-MM-dd'), to: format(endOfMonth(now), 'yyyy-MM-dd') };
    case 'last_month': {
      const prev = subMonths(now, 1);
      return { from: format(startOfMonth(prev), 'yyyy-MM-dd'), to: format(endOfMonth(prev), 'yyyy-MM-dd') };
    }
    case 'this_quarter':
      return { from: format(startOfQuarter(now), 'yyyy-MM-dd'), to: format(endOfQuarter(now), 'yyyy-MM-dd') };
    case 'this_year':
      return { from: format(startOfYear(now), 'yyyy-MM-dd'), to: format(endOfYear(now), 'yyyy-MM-dd') };
    default:
      return { from: format(startOfMonth(now), 'yyyy-MM-dd'), to: format(endOfMonth(now), 'yyyy-MM-dd') };
  }
}

/* ─────────────────────────────────────────────
   1. قائمة الأرباح والخسائر (P&L Statement)
───────────────────────────────────────────── */
export async function fetchPLStatement(from, to) {
  const [salesRes, purchRes] = await Promise.all([
    supabase.from('sales_invoices')
      .select('total_amount, status')
      .gte('invoice_date', from)
      .lte('invoice_date', to)
      .in('status', ['paid', 'issued', 'partially_paid']),
    supabase.from('purchase_bills')
      .select('total_amount, status')
      .gte('bill_date', from)
      .lte('bill_date', to)
      .in('status', ['paid', 'received', 'partially_paid']),
  ]);

  if (salesRes.error) throw salesRes.error;
  if (purchRes.error) throw purchRes.error;

  const totalRevenue  = sumArray(salesRes.data, r => r.total_amount || 0).toDecimalPlaces(2);
  const totalExpenses = sumArray(purchRes.data, r => r.total_amount || 0).toDecimalPlaces(2);
  const grossProfit   = totalRevenue.minus(totalExpenses).toDecimalPlaces(2);
  const margin        = totalRevenue.isZero()
    ? toDecimal(0)
    : grossProfit.dividedBy(totalRevenue).times(100).toDecimalPlaces(1);

  const paidRevenue   = sumArray(salesRes.data.filter(r => r.status === 'paid'), r => r.total_amount || 0).toDecimalPlaces(2);
  const pendingRevenue = totalRevenue.minus(paidRevenue).toDecimalPlaces(2);
  const paidExpenses  = sumArray(purchRes.data.filter(r => r.status === 'paid'), r => r.total_amount || 0).toDecimalPlaces(2);

  return {
    totalRevenue:   totalRevenue.toNumber(),
    totalExpenses:  totalExpenses.toNumber(),
    grossProfit:    grossProfit.toNumber(),
    margin:         margin.toNumber(),
    paidRevenue:    paidRevenue.toNumber(),
    pendingRevenue: pendingRevenue.toNumber(),
    paidExpenses:   paidExpenses.toNumber(),
    invoiceCount:   salesRes.data.length,
    billCount:      purchRes.data.length,
  };
}

/* ─────────────────────────────────────────────
   2. أعلى العملاء إيراداً (Top Customers)
───────────────────────────────────────────── */
export async function fetchTopCustomers(from, to, limit = 8) {
  const { data, error } = await supabase
    .from('sales_invoices')
    .select('total_amount, contacts(id, name_ar)')
    .gte('invoice_date', from)
    .lte('invoice_date', to)
    .in('status', ['paid', 'issued', 'partially_paid'])
    .not('contacts', 'is', null);

  if (error) throw error;

  const map = {};
  (data || []).forEach(inv => {
    const id   = inv.contacts?.id;
    const name = inv.contacts?.name_ar || 'عميل نقدي';
    if (!id) return;
    if (!map[id]) map[id] = { name, total: toDecimal(0), count: 0 };
    map[id].total = map[id].total.plus(inv.total_amount || 0);
    map[id].count++;
  });

  return Object.values(map)
    .sort((a, b) => b.total.minus(a.total).toNumber())
    .slice(0, limit)
    .map(c => ({ name: c.name, total: c.total.toDecimalPlaces(2).toNumber(), count: c.count }));
}

/* ─────────────────────────────────────────────
   3. أعلى المنتجات مبيعاً (Top Products)
───────────────────────────────────────────── */
export async function fetchTopProducts(from, to, limit = 8) {
  const { data, error } = await supabase
    .from('sales_invoice_items')
    .select(`
      quantity, line_total,
      products(id, name_ar),
      sales_invoices!inner(invoice_date, status)
    `)
    .gte('sales_invoices.invoice_date', from)
    .lte('sales_invoices.invoice_date', to)
    .in('sales_invoices.status', ['paid', 'issued', 'partially_paid']);

  if (error) throw error;

  const map = {};
  (data || []).forEach(item => {
    const id   = item.products?.id;
    const name = item.products?.name_ar || 'منتج';
    if (!id) return;
    if (!map[id]) map[id] = { name, revenue: toDecimal(0), qty: toDecimal(0) };
    map[id].revenue = map[id].revenue.plus(item.line_total || 0);
    map[id].qty     = map[id].qty.plus(item.quantity || 0);
  });

  return Object.values(map)
    .sort((a, b) => b.revenue.minus(a.revenue).toNumber())
    .slice(0, limit)
    .map(p => ({ name: p.name, revenue: p.revenue.toDecimalPlaces(2).toNumber(), qty: p.qty.toNumber() }));
}

/* ─────────────────────────────────────────────
   4. الرسم البياني الشهري للفترة (Monthly Chart)
───────────────────────────────────────────── */
export async function fetchReportChartData(from, to) {
  const [salesRes, purchRes] = await Promise.all([
    supabase.from('sales_invoices')
      .select('invoice_date, total_amount')
      .gte('invoice_date', from)
      .lte('invoice_date', to)
      .in('status', ['paid', 'issued', 'partially_paid']),
    supabase.from('purchase_bills')
      .select('bill_date, total_amount')
      .gte('bill_date', from)
      .lte('bill_date', to)
      .in('status', ['paid', 'received', 'partially_paid']),
  ]);

  // Build map of unique months in range
  const monthMap = {};
  const addMonth = key => {
    if (!monthMap[key]) monthMap[key] = { revenue: toDecimal(0), expenses: toDecimal(0) };
  };

  (salesRes.data || []).forEach(r => {
    const key = format(parseISO(r.invoice_date), 'yyyy-MM');
    addMonth(key);
    monthMap[key].revenue = monthMap[key].revenue.plus(r.total_amount || 0);
  });
  (purchRes.data || []).forEach(r => {
    const key = format(parseISO(r.bill_date), 'yyyy-MM');
    addMonth(key);
    monthMap[key].expenses = monthMap[key].expenses.plus(r.total_amount || 0);
  });

  const ARABIC_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو',
                         'يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  return Object.keys(monthMap).sort().map(key => {
    const rev  = monthMap[key].revenue.toDecimalPlaces(2).toNumber();
    const exp  = monthMap[key].expenses.toDecimalPlaces(2).toNumber();
    const prof = toDecimal(rev).minus(exp).toDecimalPlaces(2).toNumber();
    return {
      month:    ARABIC_MONTHS[parseInt(key.split('-')[1]) - 1],
      key,
      revenue:  rev,
      expenses: exp,
      profit:   prof,
    };
  });
}

/* ─────────────────────────────────────────────
   5. تقرير ضريبة القيمة المضافة (VAT — 15%)
───────────────────────────────────────────── */
export async function fetchVATReport(from, to, vatRate = 0.15) {
  const [salesRes, purchRes] = await Promise.all([
    supabase.from('sales_invoices')
      .select('total_amount')
      .gte('invoice_date', from).lte('invoice_date', to)
      .in('status', ['paid', 'issued', 'partially_paid']),
    supabase.from('purchase_bills')
      .select('total_amount')
      .gte('bill_date', from).lte('bill_date', to)
      .in('status', ['paid', 'received', 'partially_paid']),
  ]);

  const rate         = toDecimal(vatRate);
  const grossSales   = sumArray(salesRes.data || [], r => r.total_amount || 0);
  const grossPurch   = sumArray(purchRes.data || [], r => r.total_amount || 0);

  // Assuming totals are VAT-inclusive: net = gross / (1 + rate)
  const netSales     = grossSales.dividedBy(toDecimal(1).plus(rate)).toDecimalPlaces(2);
  const vatCollected = grossSales.minus(netSales).toDecimalPlaces(2);
  const netPurch     = grossPurch.dividedBy(toDecimal(1).plus(rate)).toDecimalPlaces(2);
  const vatPaid      = grossPurch.minus(netPurch).toDecimalPlaces(2);
  const netVAT       = vatCollected.minus(vatPaid).toDecimalPlaces(2);

  return {
    grossSales:    grossSales.toDecimalPlaces(2).toNumber(),
    netSales:      netSales.toNumber(),
    vatCollected:  vatCollected.toNumber(),
    grossPurch:    grossPurch.toDecimalPlaces(2).toNumber(),
    netPurch:      netPurch.toNumber(),
    vatPaid:       vatPaid.toNumber(),
    netVAT:        netVAT.toNumber(),
    isPayable:     netVAT.greaterThanOrEqualTo(0),
  };
}
