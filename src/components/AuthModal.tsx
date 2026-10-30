'use client';

import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, authModalTab, setAuthModalTab, login, register } = useAuth();
  const { language } = useSettings();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim()) {
      setErrorMsg('ئېلخەت ئادرېسى كىرگۈزۈلمىدى.');
      return;
    }

    setLoading(true);

    if (authModalTab === 'login') {
      const res = await login(email.trim(), password.trim());
      setLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'كىرىش مەغلۇپ بولدى.');
      }
    } else {
      if (!username.trim()) {
        setErrorMsg('ئەزا نامىنى يېزىڭ.');
        setLoading(false);
        return;
      }
      const res = await register({
        email: email.trim(),
        password: password.trim() || 'user-123456',
        fullName: fullName.trim() || username.trim(),
        username: username.trim(),
      });
      setLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'تىزىملىتىش مەغلۇپ بولدى.');
      } else {
        setSuccessMsg('تىزىملىتىش مۇۋەپپەقىيەتلىك بولدى! خۇش كەپسىز.');
      }
    }
  };

  const isUg = language === 'ug';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Glow Decoration */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="relative p-6 pb-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {authModalTab === 'login'
                  ? isUg
                    ? 'ھېساباتقا كىرىش'
                    : 'Account Login'
                  : isUg
                  ? 'يېڭى ئەزا تىزىملىتىش'
                  : 'Register New Account'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUg
                  ? 'ئاقىللار سۇپىسىنىڭ كۆپ ئىقتىدارلىرىدىن بەھرىمەن بولۇڭ'
                  : 'Join Aqil Platform with your free account'}
              </p>
            </div>
          </div>

          <button
            onClick={closeAuthModal}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1.5 mx-6 mt-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setAuthModalTab('login');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
              authModalTab === 'login'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{isUg ? 'كىرىش' : 'Login'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthModalTab('register');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
              authModalTab === 'register'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{isUg ? 'تىزىملىتىش' : 'Sign Up'}</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {authModalTab === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isUg ? 'تولۇق ئىسىم-فامىلىڭىز' : 'Full Name'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isUg ? 'مەسىلەن: ئەلىمجان نەزەر' : 'e.g. Alimjan Nazar'}
                    className="w-full px-3.5 py-2.5 pe-9 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isUg ? 'ئەزا نامى (Username)' : 'Username'}
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alimjan"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {isUg ? 'ئېلخەت ئادرېسى (Email)' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full px-3.5 py-2.5 pe-9 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {isUg ? 'پارول (Password)' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 pointer-events-none" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pe-9 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2 transform active:scale-98"
          >
            {loading ? (
              <span>{isUg ? 'بىر تەرەپ قىلىنىۋاتىدۇ...' : 'Processing...'}</span>
            ) : (
              <>
                <span>
                  {authModalTab === 'login'
                    ? isUg
                      ? 'ھېساباتقا كىرىش'
                      : 'Sign In'
                    : isUg
                    ? 'ھېسابات قۇرۇش'
                    : 'Create Account'}
                </span>
                <ArrowRight className={`w-4 h-4 ${isUg ? 'rotate-180' : ''}`} />
              </>
            )}
          </button>

          {/* Quick Demo Hint */}
          <div className="pt-2 text-center text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Supabase بىخەتەرلىك ھېسابات سىستېمىسى قوغدالغان</span>
          </div>
        </form>
      </div>
    </div>
  );
};

