import React from 'react';
import {
  AlertTriangle, TrendingDown, Clock, CheckCircle,
  ArrowRight, FileText, MessageCircle, BarChart2
} from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader';

function buildInsights(summary, invoices, upcoming) {
  const insights = [];

  // رؤية 1 — فواتير متأخرة
  if (summary?.overdueCount > 0) {
    insights.push({
      id:       'overdue',
      icon:     <AlertTriangle size={16} />,
      severity: 'danger',
      title:    'فواتير متأخرة',
      body:     `${summary.overdueCount} فاتورة بقيمة ${Number(summary.overdueAmount).toLocaleString('ar-SA')} ر.س متأخرة عن موعد السداد.`,
      action:   'مراجعة الفواتير',
      actionIcon: <FileText size={13} />,
    });
  }

  // رؤية 2 — مقارنة المصروفات
  if (Number(summary?.expensesPct) > 10) {
    insights.push({
      id:       'expenses',
      icon:     <TrendingDown size={16} />,
      severity: 'warning',
      title:    'ارتفاع المصروفات',
      body:     `المصروفات التشغيلية ارتفعت بنسبة ${summary?.expensesPct}% مقارنة بالشهر الماضي.`,
      action:   'تقليل الإنفاق',
      actionIcon: <BarChart2 size={13} />,
    });
  }

  // رؤية 3 — مدفوعات قادمة
  if (upcoming?.length > 0) {
    const nextDue = upcoming[0];
    insights.push({
      id:       'upcoming',
      icon:     <Clock size={16} />,
      severity: 'info',
      title:    'مدفوعات قادمة',
      body:     `يوجد ${upcoming.length} مدفوعات مستحقة خلال 30 يوماً. أقربها: ${nextDue?.party || '—'}.`,
      action:   'عرض الجدول',
      actionIcon: <ArrowRight size={13} />,
    });
  }

  // رؤية 4 — أرباح إيجابية
  if (summary?.netProfit > 0) {
    insights.push({
      id:       'profit',
      icon:     <CheckCircle size={16} />,
      severity: 'success',
      title:    'وضع مالي جيد',
      body:     `صافي الربح هذا الشهر ${Number(summary.netProfit).toLocaleString('ar-SA')} ر.س. الأداء المالي إيجابي.`,
      action:   'تصدير التقرير',
      actionIcon: <FileText size={13} />,
    });
  }

  // رؤية افتراضية إن لم توجد بيانات
  if (insights.length === 0) {
    insights.push({
      id:       'empty',
      icon:     <MessageCircle size={16} />,
      severity: 'info',
      title:    'ابدأ بإدخال البيانات',
      body:     'أضف فواتير ومعاملات مالية لتبدأ في رؤية التحليلات الذكية هنا.',
      action:   'إضافة فاتورة',
      actionIcon: <FileText size={13} />,
    });
  }

  return insights;
}

const SEVERITY_STYLES = {
  danger:  { border: 'rgba(239,68,68,0.25)',  bg: 'rgba(239,68,68,0.06)',  icon: 'text-red-400',     badge: 'bg-red-500/20 text-red-300'    },
  warning: { border: 'rgba(245,158,11,0.25)', bg: 'rgba(245,158,11,0.06)', icon: 'text-amber-400',   badge: 'bg-amber-500/20 text-amber-300' },
  info:    { border: 'rgba(41,163,245,0.2)',  bg: 'rgba(41,163,245,0.06)', icon: 'text-blue-400',    badge: 'bg-blue-500/20 text-blue-300'   },
  success: { border: 'rgba(16,185,129,0.25)', bg: 'rgba(16,185,129,0.06)', icon: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300' },
};

export default function InsightPanel({ summary, invoices, upcoming, loading }) {
  if (loading) return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => <SkeletonLoader key={i} className="h-28" />)}
    </div>
  );

  const insights = buildInsights(summary, invoices, upcoming);

  return (
    <div className="glass-card p-5 h-full flex flex-col">
      {/* الهيدر */}
      <div className="flex items-center gap-3 mb-5">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #29a3f5, #8b5cf6)' }}
        >
          <span className="text-sm">🤖</span>
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">الرؤى المالية الذكية</h3>
          <p className="text-[11px] text-white/30">محدّثة الآن</p>
        </div>
        <div className="mr-auto flex items-center gap-1.5">
          <div className="glow-dot" style={{ background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
          <span className="text-[10px] text-emerald-400 font-medium">مباشر</span>
        </div>
      </div>

      <div className="neon-line mb-4 opacity-30" />

      {/* بطاقات الرؤى */}
      <div className="space-y-3 flex-1 overflow-y-auto">
        {insights.map((insight) => {
          const s = SEVERITY_STYLES[insight.severity];
          return (
            <div
              key={insight.id}
              className="p-3.5 rounded-2xl transition-all duration-200 hover:scale-[1.01]"
              style={{ background: s.bg, border: `1px solid ${s.border}` }}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 flex-shrink-0 ${s.icon}`}>{insight.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white mb-1">{insight.title}</p>
                  <p className="text-xs text-white/50 leading-relaxed">{insight.body}</p>
                  <button className={`mt-2.5 flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all hover:opacity-80 ${s.badge}`}>
                    {insight.actionIcon}
                    {insight.action}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
