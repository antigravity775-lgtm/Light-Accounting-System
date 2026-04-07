import React from 'react';

const STATUS_STYLES = {
  'مكتمل':     'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30',
  'مسجل':      'bg-blue-500/15    text-blue-400    ring-1 ring-blue-500/30',
  'معلق':      'bg-amber-500/15   text-amber-400   ring-1 ring-amber-500/30',
  'متأخر':     'bg-red-500/15     text-red-400     ring-1 ring-red-500/30',
  'ملغي':      'bg-gray-500/15    text-gray-400    ring-1 ring-gray-500/30',
  'paid':      'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30',
  'pending':   'bg-amber-500/15   text-amber-400   ring-1 ring-amber-500/30',
  'overdue':   'bg-red-500/15     text-red-400     ring-1 ring-red-500/30',
  'draft':     'bg-gray-500/15    text-gray-400    ring-1 ring-gray-500/30',
};

export default function StatBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-500/15 text-gray-400 ring-1 ring-gray-500/30';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${style}`}>
      {status}
    </span>
  );
}
