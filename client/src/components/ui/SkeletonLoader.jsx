import React from 'react';

export default function SkeletonLoader({ className = '', variant = 'rect' }) {
  const base = 'animate-pulse bg-white/5 rounded-2xl';
  if (variant === 'card') return (
    <div className={`${base} h-36 ${className}`} />
  );
  if (variant === 'line') return (
    <div className={`${base} h-4 rounded-lg ${className}`} />
  );
  if (variant === 'circle') return (
    <div className={`${base} rounded-full ${className}`} style={{ aspectRatio: '1' }} />
  );
  return <div className={`${base} ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonLoader key={i} variant="card" />
        ))}
      </div>
      {/* Chart */}
      <SkeletonLoader className="h-80" />
      {/* Transactions */}
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <SkeletonLoader key={i} className="h-14" />
        ))}
      </div>
    </div>
  );
}
