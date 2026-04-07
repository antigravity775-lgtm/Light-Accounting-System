import React, { useState } from 'react';
import { Calendar, Clock, ArrowUp, ArrowDown } from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader';
import { format, parseISO, isToday, isTomorrow, differenceInDays } from 'date-fns';
import { ar } from 'date-fns/locale';

function DueDateLabel({ dateStr }) {
  if (!dateStr) return <span className="text-white/30 text-xs">—</span>;
  const d    = parseISO(dateStr);
  const diff = differenceInDays(d, new Date());

  if (isToday(d))    return <span className="text-amber-400 text-xs font-bold">اليوم</span>;
  if (isTomorrow(d)) return <span className="text-amber-400 text-xs">غداً</span>;
  if (diff < 0)      return <span className="text-red-400 text-xs">متأخر {Math.abs(diff)} يوم</span>;
  return <span className="text-white/40 text-xs">{format(d, 'dd MMM', { locale: ar })}</span>;
}

/* ── تقويم صغير ── */
function MiniCalendar() {
  const now     = new Date();
  const year    = now.getFullYear();
  const month   = now.getMonth();
  const today   = now.getDate();

  const DAYS_AR = ['أح','إث','ثل','أر','خم','جم','سب'];

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  return (
    <div>
      <p className="text-center text-xs font-semibold text-white/60 mb-3">
        {MONTHS_AR[month]} {year}
      </p>
      <div className="grid grid-cols-7 gap-0.5 text-center mb-2">
        {DAYS_AR.map(d => (
          <div key={d} className="text-[9px] text-white/25 font-medium py-0.5">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {cells.map((d, i) => (
          <div
            key={i}
            className={`text-[11px] py-1 rounded-lg transition-colors ${
              d === null         ? ''
              : d === today      ? 'font-black text-white'
              : 'text-white/35 hover:text-white hover:bg-white/5 cursor-pointer'
            }`}
            style={d === today ? {
              background: 'linear-gradient(135deg, #29a3f5, #8b5cf6)',
              boxShadow: '0 0 8px rgba(41,163,245,0.5)',
            } : {}}
          >
            {d || ''}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function UpcomingPayments({ upcoming, loading }) {
  if (loading) return <SkeletonLoader className="h-96" />;

  return (
    <div className="glass-card p-5 h-full flex flex-col gap-5">
      {/* التقويم */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={15} className="text-brand-400" />
          <h3 className="text-sm font-bold text-white">التقويم</h3>
        </div>
        <MiniCalendar />
      </div>

      <div className="neon-line opacity-20" />

      {/* المدفوعات القادمة */}
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-3">
          <Clock size={15} className="text-amber-400" />
          <h3 className="text-sm font-bold text-white">المستحقات القادمة</h3>
          {upcoming?.length > 0 && (
            <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full font-bold">
              {upcoming.length}
            </span>
          )}
        </div>

        {!upcoming || upcoming.length === 0 ? (
          <div className="py-6 text-center text-white/20">
            <div className="text-2xl mb-2">🎉</div>
            <p className="text-xs">لا توجد مستحقات قادمة</p>
          </div>
        ) : (
          <div className="space-y-2 overflow-y-auto max-h-48">
            {upcoming.map((item, i) => {
              const isInbound = item.kind === 'قبض';
              return (
                <div
                  key={i}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/3 transition-colors"
                  style={{ border: '1px solid rgba(255,255,255,0.04)' }}
                >
                  {/* نوع الحركة */}
                  <div
                    className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: isInbound ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)' }}
                  >
                    {isInbound
                      ? <ArrowDown size={12} className="text-emerald-400" />
                      : <ArrowUp   size={12} className="text-red-400" />
                    }
                  </div>

                  {/* التفاصيل */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{item.party}</p>
                    <p className="text-[10px] text-white/30">{item.ref}</p>
                  </div>

                  {/* المبلغ والتاريخ */}
                  <div className="text-left flex-shrink-0">
                    <p
                      className="text-xs font-bold"
                      style={{ color: isInbound ? '#10b981' : '#ef4444' }}
                    >
                      {(isInbound ? '+' : '-')}{Number(item.total_amount || 0).toLocaleString('ar-SA')}
                    </p>
                    <DueDateLabel dateStr={item.due_date} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
