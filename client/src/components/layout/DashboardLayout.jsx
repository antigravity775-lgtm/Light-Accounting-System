import React, { useState, useEffect } from 'react';
import TopNavbar   from './TopNavbar';
import Sidebar     from './Sidebar';
import BottomNav   from './BottomNav';

export default function DashboardLayout({ children, activeSection, onNavigate }) {
  const [theme,     setTheme]     = useState('dark');
  const [sideOpen,  setSideOpen]  = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // تطبيق الثيم
  useEffect(() => {
    document.documentElement.classList.toggle('dark',  theme === 'dark');
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  // إغلاق السايدبار عند تغيير حجم الشاشة
  useEffect(() => {
    const handler = () => { if (window.innerWidth >= 768) setSideOpen(false); };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const sidebarWidth = collapsed ? 72 : 260;

  return (
    <div className="min-h-screen bg-mesh text-white" dir="rtl">
      {/* Ambient light blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '-20%', right: '-10%',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(41,163,245,0.06) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-10%', left: '-5%',
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)',
        }} />
      </div>

      {/* Navbar */}
      <TopNavbar
        theme={theme}
        onToggleTheme={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
        onToggleSidebar={() => setSideOpen(o => !o)}
        sidebarOpen={sideOpen}
        onNavigate={onNavigate}
      />

      {/* Sidebar (ديسكتوب دائم / موبايل drawer) */}
      <Sidebar
        open={sideOpen}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(c => !c)}
        onClose={() => setSideOpen(false)}
        activeSection={activeSection}
        onNavigate={onNavigate}
      />

      {/* المحتوى الرئيسي */}
      <main
        className="relative z-10 transition-all duration-300"
        style={{
          paddingTop:    'calc(68px + 1.5rem)',
          paddingBottom: '5rem',        // مساحة للـ bottom nav
          paddingRight:  `calc(${sidebarWidth}px + 1rem)`,
          paddingLeft:   '1rem',
        }}
      >
        {/* على الموبايل نلغي padding اليمين للسايدبار */}
        <style>{`
          @media (max-width: 767px) {
            main {
              padding-right: 1rem !important;
              padding-left:  1rem !important;
            }
          }
          @media (min-width: 1280px) {
            main {
              padding-right: calc(${sidebarWidth}px + 2rem) !important;
              padding-left:  2rem !important;
            }
          }
        `}</style>

        <div className="max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Nav (موبايل فقط) */}
      <BottomNav activeSection={activeSection} onNavigate={onNavigate} />
    </div>
  );
}
