import React from 'react';
import {
  LayoutDashboard, FileText, ShoppingCart,
  Users, BarChart2, ArrowLeftRight
} from 'lucide-react';

const NAV_ITEMS = [
  { icon: <LayoutDashboard size={22} />, label: 'الرئيسية', id: 'dashboard'    },
  { icon: <FileText        size={22} />, label: 'الفواتير',  id: 'invoices'    },
  { icon: <ShoppingCart    size={22} />, label: 'المشتريات', id: 'expenses'    },
  { icon: <Users           size={22} />, label: 'العملاء',   id: 'customers'   },
  { icon: <BarChart2       size={22} />, label: 'التقارير',  id: 'reports'     },
  { icon: <ArrowLeftRight  size={22} />, label: 'المعاملات', id: 'transactions'},
];

export default function BottomNav({ activeSection, onNavigate }) {
  return (
    <nav
      className="md:hidden fixed bottom-0 right-0 left-0 z-40 flex items-center justify-around px-2 py-2 bottom-nav-safe"
      style={{
        background: 'rgba(7,11,30,0.95)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        minHeight: 64,
      }}
    >
      {NAV_ITEMS.map(item => {
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate?.(item.id)}
            className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition-all duration-200 min-w-0"
            style={{
              color: isActive ? '#29a3f5' : 'rgba(255,255,255,0.35)',
              background: isActive ? 'rgba(41,163,245,0.08)' : 'transparent',
            }}
          >
            <span className={`transition-transform ${isActive ? 'scale-110' : ''}`}>
              {item.icon}
            </span>
            <span className="text-[10px] font-semibold truncate">{item.label}</span>
            {isActive && (
              <div
                className="absolute bottom-1 w-1 h-1 rounded-full"
                style={{ background: '#29a3f5', boxShadow: '0 0 6px #29a3f5' }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
