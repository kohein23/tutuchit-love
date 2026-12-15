import { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Lock, Mail, Eye, EyeOff, ArrowRight, ExternalLink, ShieldCheck } from 'lucide-react';
import { PWAInstallButton } from '../components/cms/PWAInstallButton';
import { OfflineIndicator } from '../components/cms/OfflineIndicator';

export default function CmsLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user && user.email === 'admin@fast.com') {
        navigate('/cms');
      } else {
        setCheckingAuth(false);
      }
    });
    return unsub;
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (email.trim() !== 'admin@fast.com') {
        throw new Error('ဤအီးမေးလ်ဖြင့် Admin အဖြစ် ဝင်ရောက်ခွင့်မရှိပါ');
      }
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate('/cms');
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('စကားဝှက် (Password) မှားယွင်းနေပါသည်');
      } else if (err.code === 'auth/user-not-found') {
        setError('အကောင့်မရှိသေးပါ သို့မဟုတ် အီးမေးလ် မှားယွင်းနေပါသည်');
      } else {
        setError(err.message || 'ဝင်ရောက်ရာတွင် အဆင်မပြေဖြစ်သွားပါသည်');
      }
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#9f1239] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="cms-root min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] relative overflow-x-hidden"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif" }}
    >
      {/* Subtle studio ambient backdrop */}
      <div
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(225, 29, 72, 0.06) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(15, 23, 42, 0.05) 0%, transparent 50%)'
        }}
      />

      <div className="relative z-10 w-full max-w-[420px]">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-13 h-13 rounded-2xl bg-[#9f1239] text-white shadow-sm mb-4">
            <Heart size={24} fill="currentColor" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Tutuchit CMS
          </h1>
          <p className="text-xs text-slate-500 mt-1.5 flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck size={14} className="text-[#9f1239]" />
            <span>စုံတွဲဝက်ဘ်ဆိုက်များ စီမံခန့်ခွဲရေးစနစ်</span>
          </p>
        </div>

        {/* Clean Single-Elevation Login Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-6 sm:p-8">
          <div className="mb-6 pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">
              Admin Login
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              ဝက်ဘ်ဆိုက်အသစ်များ ထည့်သွင်း/ပြင်ဆင်ရန် Admin အကောင့်ဖြင့် ဝင်ရောက်ပါ
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2.5">
              <span className="font-bold text-red-600 shrink-0">!</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail size={15} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-3 sm:py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9f1239]/20 focus:border-[#9f1239] transition-all"
                  placeholder="Enter admin email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock size={15} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-12 py-3 sm:py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9f1239]/20 focus:border-[#9f1239] transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] mt-2 bg-[#9f1239] hover:bg-[#881337] text-white font-semibold rounded-xl py-3 px-4 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer active:scale-[0.99] shadow-xs"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Login ဝင်ရောက်မည်</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* PWA Install & Demo Footer Links */}
        <div className="mt-4 space-y-2.5 text-center">
          <PWAInstallButton variant="card" />
          <Link
            to="/demo"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-medium text-slate-600 hover:text-[#9f1239] transition-colors py-2 px-3"
          >
            <span>စုံတွဲ Demo ဝက်ဘ်ဆိုက်အား ကြည့်ရှုမည်</span>
            <ExternalLink size={12} />
          </Link>
        </div>
      </div>

      <OfflineIndicator />
    </div>
  );
}
