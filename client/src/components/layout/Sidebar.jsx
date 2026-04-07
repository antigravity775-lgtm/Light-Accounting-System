import React, { useEffect, useRef } from 'react';
import {
  LayoutDashboard, FileText, ShoppingCart, Users,
  BarChart2, Receipt, ArrowLeftRight, TrendingUp,
  Settings, ChevronLeft, X, PackageSearch
} from 'lucide-react';

const NAV_ITEMS = [
  { icon: <LayoutDashboard size={18} />, label: 'الرئيسية',    id: 'dashboard'  },
  { icon: <FileText        size={18} />, label: 'المبيعات',     id: 'invoices'   },
  { icon: <ShoppingCart    size={18} />, label: 'المشتريات',    id: 'expenses'   },
  { icon: <PackageSearch   size={18} />, label: 'المخزون',      id: 'inventory'  },
  { icon: <Users           size={18} />, label: 'العملاء',      id: 'customers'  },
  { icon: <BarChart2       size={18} />, label: 'التقارير',     id: 'reports'    },
  { icon: <Receipt         size={18} />, label: 'الضرائب',      id: 'taxes'      },
  { icon: <ArrowLeftRight  size={18} />, label: 'المعاملات',    id: 'transactions'},
  { icon: <TrendingUp      size={18} />, label: 'التوقعات',     id: 'forecasting'},
  { icon: <Settings        size={18} />, label: 'الإعدادات',    id: 'settings'   },
];

export default function Sidebar({ open, collapsed, onToggleCollapse, onClose, activeSection, onNavigate }) {
  const sidebarRef = useRef(null);

  // إغلاق عند النقر خارج (موبايل فقط)
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        onClose?.();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  const width = collapsed ? 72 : 260;

  return (
    <>
      {/* Overlay (موبايل) */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
          aria-hidden
        />
      )}

      {/* الشريط الجانبي */}
      <aside
        ref={sidebarRef}
        className="fixed top-0 right-0 bottom-0 z-50 flex flex-col pt-[68px] pb-4 transition-all duration-300"
        style={{
          width,
          background: 'rgba(7,11,30,0.92)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderLeft: '1px solid rgba(255,255,255,0.06)',
          transform: open || window.innerWidth >= 768 ? 'translateX(0)' : 'translateX(100%)',
          boxShadow: '0 0 40px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header الشريط */}
        <div className={`flex items-center px-4 mb-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed && (
            <span className="text-xs font-semibold text-white/30 uppercase tracking-widest">
              القائمة الرئيسية
            </span>
          )}
          <div className="flex items-center gap-1">
            {/* زر إغلاق (موبايل) */}
            <button
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
            {/* زر طي (ديسكتوب) */}
            <button
              onClick={onToggleCollapse}
              className="hidden md:flex p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-all duration-200"
              title={collapsed ? 'توسيع' : 'طي'}
            >
              <ChevronLeft
                size={16}
                className="transition-transform duration-300"
                style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>
          </div>
        </div>

        {/* خط فاصل */}
        <div className="neon-line mx-4 mb-4 opacity-30" />

        {/* عناصر القائمة */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 space-y-1">
          {NAV_ITEMS.map(item => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onNavigate?.(item.id); onClose?.(); }}
                className={`sidebar-item w-full text-right ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <span className={`flex-shrink-0 transition-colors ${isActive ? 'text-brand-400' : 'text-white/40'}`}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <span className="flex-1 text-sm truncate">{item.label}</span>
                )}
                {!collapsed && isActive && (
                  <div
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: '#29a3f5', boxShadow: '0 0 6px rgba(41,163,245,0.8)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* قسم سفلي */}
        {!collapsed && (
          <div className="mx-3 mt-4 p-3 rounded-2xl" style={{ background: 'rgba(41,163,245,0.06)', border: '1px solid rgba(41,163,245,0.12)' }}>
            <p className="text-xs text-white/40 text-center">الإصدار 1.0.0</p>
            <p className="text-xs text-white/20 text-center mt-0.5">نظام المحاسبة المبسّط</p>
          </div>
        )}
      </aside>
    </>
  );
}
