import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Eye, EyeOff, LogIn, Loader2 } from 'lucide-react';

export default function Login() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    } else {
      navigate('/dashboard', { replace: true });
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      dir="rtl"
      style={{
        background: 'radial-gradient(ellipse at 30% 40%, rgba(41,163,245,0.08) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(139,92,246,0.07) 0%, transparent 60%), #05081a',
      }}
    >
      {/* Blobs ديكوراتية */}
      <div className="fixed inset-0 pointer-events-none">
        <div style={{ position:'absolute', top:'10%', right:'15%', width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle, rgba(41,163,245,0.1) 0%, transparent 70%)', filter:'blur(40px)' }} />
        <div style={{ position:'absolute', bottom:'20%', left:'10%', width:250, height:250, borderRadius:'50%', background:'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', filter:'blur(40px)' }} />
      </div>

      <div className="w-full max-w-sm relative z-10">
        {/* الشعار */}
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg, #29a3f5, #8b5cf6)', boxShadow: '0 8px 32px rgba(41,163,245,0.4)' }}
          >
            <span className="text-white font-black text-2xl">ح</span>
          </div>
          <h1 className="text-2xl font-black text-white mb-1">نظام المحاسبة</h1>
          <p className="text-sm text-white/40">سجّل دخولك للوصول إلى لوحة التحكم</p>
        </div>

        {/* بطاقة تسجيل الدخول */}
        <div
          className="p-6 rounded-3xl"
          style={{
            background: 'rgba(15,21,53,0.7)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          }}
        >
          <form onSubmit={handleLogin} className="space-y-4">
            {/* خطأ */}
            {error && (
              <div
                className="p-3 rounded-xl text-sm text-red-400 text-center"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
              >
                {error}
              </div>
            )}

            {/* البريد الإلكتروني */}
            <div>
              <label className="block text-xs font-semibold text-white/50 mb-2">
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="example@company.com"
                dir="ltr"
                className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/25 outline-none transition-all focus:ring-2 focus:ring-brand-500/50"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              />
            </div>

            {/* كلمة المرور */}
            <div>
              <label className="block text-xs font-semibold text-white/50 mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  dir="ltr"
                  className="w-full px-4 py-3 pl-10 rounded-xl text-sm text-white placeholder-white/25 outline-none transition-all focus:ring-2 focus:ring-brand-500/50"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* زر الدخول */}
            <button
              id="login-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-60 mt-2"
              style={{
                background: 'linear-gradient(135deg, #29a3f5, #0d83e8)',
                boxShadow: loading ? 'none' : '0 8px 24px rgba(13,131,232,0.5)',
              }}
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> جاري تسجيل الدخول...</>
                : <><LogIn size={16} /> دخول</>
              }
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-white/20 mt-6">
          نظام المحاسبة المبسّط · جميع الحقوق محفوظة
        </p>
      </div>
    </div>
  );
}
