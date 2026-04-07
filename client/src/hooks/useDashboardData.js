import { useState, useEffect, useCallback } from 'react';
import {
  fetchFinancialSummary,
  fetchChartData,
  fetchRecentTransactions,
  fetchInvoiceProgress,
  fetchUpcomingPayments,
  fetchContactStats,
} from '../services/dashboardService';

export function useDashboardData() {
  const [summary,      setSummary]      = useState(null);
  const [chartData,    setChartData]    = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [invoices,     setInvoices]     = useState(null);
  const [upcoming,     setUpcoming]     = useState([]);
  const [contacts,     setContacts]     = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, c, t, i, u, ct] = await Promise.all([
        fetchFinancialSummary(),
        fetchChartData(6),
        fetchRecentTransactions(15),
        fetchInvoiceProgress(),
        fetchUpcomingPayments(),
        fetchContactStats(),
      ]);
      setSummary(s);
      setChartData(c);
      setTransactions(t);
      setInvoices(i);
      setUpcoming(u);
      setContacts(ct);
    } catch (err) {
      console.error('Dashboard data error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { summary, chartData, transactions, invoices, upcoming, contacts, loading, error, refresh };
}
