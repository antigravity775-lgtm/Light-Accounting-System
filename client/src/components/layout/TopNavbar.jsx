import React, { useState, useRef, useEffect } from 'react';
import {
  Search, Bell, Sun, Moon, ChevronDown,
  User, LogOut, Settings, HelpCircle
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function TopNavbar({ theme, onToggleTheme, onToggleSidebar, sidebarOpen, onNavigate }) {
  const [searchFocused, setSearchFocused]       = useState(false);
  const [profileOpen,   setProfileOpen]         = useState(false);
  const [notifOpen,     setNotifOpen]           = useState(false);
  const profileRef = useRef(null);
  const notifRef   = useRef(null);
  const navigate   = useNavigate();

  // إغلاق عند النقر خارج القائمة
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <header
      className="fixed top-0 right-0 left-0 z-40 h-[68px] flex items-center px-4 md:px-6 gap-3"
      style={{
        background: 'rgba(9,14,40,0.85)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* زر القائمة (موبايل) */}
      <button
        onClick={onToggleSidebar}
        className="md:hidden p-2 rounded-xl hover:bg-white/5 transition-colors text-white/60"
        aria-label="تبديل القائمة"
      >
        <div className="w-5 h-0.5 bg-current mb-1 rounded" />
        <div className="w-4 h-0.5 bg-current mb-1 rounded" />
        <div className="w-5 h-0.5 bg-current rounded" />
      </button>

      {/* الشعار */}
      <div className="flex items-center gap-2 min-w-0">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #29a3f5, #8b5cf6)' }}
        >
          <span className="text-white font-black text-sm">ح</span>
        </div>
        <span className="hidden sm:block font-bold text-white text-sm whitespace-nowrap">
          نظام المحاسبة
        </span>
      </div>

      {/* شريط البحث */}
      <div
        className={`hidden md:flex flex-1 max-w-lg mx-auto items-center gap-2 px-4 py-2 rounded-2xl transition-all duration-300 ${
          searchFocused
            ? 'ring-2 ring-brand-500/50 bg-white/8'
            : 'bg-white/5 hover:bg-white/8'
        }`}
        style={{ border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <Search size={16} className="text-white/40" />
        <input
          type="text"
          placeholder="ابحث عن فواتير، عملاء، تقارير..."
          className="bg-transparent outline-none text-sm text-white placeholder-white/30 flex-1 text-right font-arabic"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          dir="rtl"
        />
        <kbd className="hidden lg:inline text-xs text-white/20 font-mono border border-white/10 rounded px-1">⌘K</kbd>
      </div>

      <div className="flex items-center gap-1 mr-auto">
        {/* تبديل الثيم */}
        <button
          onClick={onToggleTheme}
          className="p-2.5 rounded-xl hover:bg-white/5 transition-colors text-white/60 hover:text-white"
          title="تبديل الوضع"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* الإشعارات */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2.5 rounded-xl hover:bg-white/5 transition-colors text-white/60 hover:text-white"
          >
            <Bell size={18} />
            <span
              className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full"
              style={{ background: '#ef4444', boxShadow: '0 0 6px rgba(239,68,68,0.8)' }}
            />
          </button>

          {notifOpen && (
            <div
              className="absolute top-12 left-0 w-80 rounded-2xl py-2 z-50 animate-fade-in"
              style={{
                background: 'rgba(9,14,40,0.97)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
              }}
            >
              <div className="px-4 py-2 border-b border-white/5">
                <p className="text-sm font-semibold text-white">الإشعارات</p>
              </div>
              <div className="px-4 py-6 text-center text-white/30 text-sm">
                لا توجد إشعارات جديدة
              </div>
            </div>
          )}
        </div>

        {/* الملف الشخصي */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-all"
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #29a3f5, #8b5cf6)' }}
            >
              م
            </div>
            <ChevronDown size={14} className="text-white/40 hidden sm:block" />
          </button>

          {profileOpen && (
            <div
              className="absolute top-12 left-0 w-52 rounded-2xl py-2 z-50 animate-fade-in"
              style={{
                background: 'rgba(9,14,40,0.97)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
              }}
            >
              <div className="px-4 py-3 border-b border-white/5">
                <p className="text-sm font-semibold text-white">المستخدم</p>
                <p className="text-xs text-white/40 mt-0.5">مدير النظام</p>
              </div>
              {[
                { icon: <User size={14}/>,     label: 'الملف الشخصي', id: 'settings' },
                { icon: <Settings size={14}/>, label: 'الإعدادات', id: 'settings' },
                { icon: <HelpCircle size={14}/>,label: 'المساعدة', id: '' },
              ].map((item, i) => (
                <button key={i}
                  onClick={() => {
                    if (item.id && onNavigate) onNavigate(item.id);
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
              <div className="border-t border-white/5 mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={14} />
                  تسجيل الخروج
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
