'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { isReservedAdminIdentifier } from '../lib/supabase';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, authModalTab, setAuthModalTab, login, register } =
    useAuth();
  const { language } = useSettings();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isAuthModalOpen || !dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password;

    if (!cleanEmail) {
      setErrorMsg('ئېلخەت ئادرېسى كىرگۈزۈلمىدى.');
      return;
    }

    if (isReservedAdminIdentifier(cleanEmail) || (authModalTab === 'register' && isReservedAdminIdentifier(username))) {
      setErrorMsg(
        'بۇ كۆزنەك پەقەت زىيارەتچى ئەزالارنىڭ تىزىملىتىپ كىرىشى ئۈچۈنلا ئىشلىتىلىدۇ. باشقۇرغۇچى بۇ يەردىن كىرمەيدۇ.'
      );
      return;
    }

    if (!cleanPass || cleanPass.length < 6) {
      setErrorMsg('بىخەتەرلىك ئۈچۈن ئاز دېگەندە 6 خانىلىق پارول كىرگۈزۈڭ.');
      return;
    }

    setLoading(true);

    if (authModalTab === 'login') {
      const res = await login(cleanEmail, cleanPass);
      setLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'كىرىش مەغلۇپ بولدى.');
      } else {
        setPassword('');
      }
    } else {
      if (!username.trim() || username.trim().length < 3) {
        setErrorMsg('ئەزا نامىنى يېزىڭ (ئاز دېگەندە 3 ھەرپ).');
        setLoading(false);
        return;
      }
      const res = await register({
        email: cleanEmail,
        password: cleanPass,
        fullName: fullName.trim() || username.trim(),
        username: username.trim(),
      });
      setLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'تىزىملىتىش مەغلۇپ بولدى.');
      } else {
        setPassword('');
        setSuccessMsg(res.needsConfirmation ? 'ھېساباتنى قوزغىتىش ئۈچۈن ئېلخەتتىكى جەزملەشتۈرۈش ئۇلانمىسىنى ئېچىڭ.' : 'تىزىملىتىش مۇۋەپپەقىيەتلىك بولدى!');
      }
    }
  };

  const isRtl = language === 'ug' || language === 'ar';
  const labels = {
    loginTitle: {
      ug: 'زىيارەتچى ھېساباتىغا كىرىش',
      en: 'Visitor Account Login',
      ar: 'دخول الزوار والأعضاء',
      tr: 'Ziyaretçi Girişi',
    },
    registerTitle: {
      ug: 'يېڭى زىيارەتچى تىزىملىتىش',
      en: 'Visitor Registration',
      ar: 'تسجيل زائر جديد',
      tr: 'Yeni Ziyaretçi Kaydı',
    },
    subTitle: {
      ug: 'پەقەت زىيارەتچى ئەزالارنىڭ تىزىملىتىپ كىرىشى ئۈچۈن مەخسۇس كۆزنەك',
      en: 'Dedicated portal exclusively for visitor members',
      ar: 'بوابة مخصصة حصرياً لتسجيل ودخول الزوار',
      tr: 'Sadece ziyaretçi üyelerin kayıt ve girişi içindir',
    },
    loginTab: { ug: 'كىرىش', en: 'Login', ar: 'دخول', tr: 'Giriş' },
    registerTab: { ug: 'تىزىملىتىش', en: 'Sign Up', ar: 'تسجيل', tr: 'Kayıt Ol' },
    fullName: {
      ug: 'تولۇق ئىسىم-فامىلىڭىز',
      en: 'Full Name',
      ar: 'الاسم الكامل',
      tr: 'Ad Soyad',
    },
    fullNamePlaceholder: {
      ug: 'مەسىلەن: ئەلىمجان نەزەر',
      en: 'e.g. Alimjan Nazar',
      ar: 'مثال: محمد علي',
      tr: 'Örn: Ahmet Yılmaz',
    },
    username: {
      ug: 'ئەزا نامى (Username)',
      en: 'Username',
      ar: 'اسم المستخدم',
      tr: 'Kullanıcı Adı',
    },
    email: {
      ug: 'ئېلخەت ئادرېسى (Email)',
      en: 'Email Address',
      ar: 'البريد الإلكتروني',
      tr: 'E-posta Adresi',
    },
    password: {
      ug: 'پارول (ئاز دېگەندە 6 خانە)',
      en: 'Password (min 6 chars)',
      ar: 'كلمة المرور (6 أحرف على الأقل)',
      tr: 'Şifre (en az 6 karakter)',
    },
    processing: {
      ug: 'بىر تەرەپ قىلىنىۋاتىدۇ...',
      en: 'Processing...',
      ar: 'جارٍ المعالجة...',
      tr: 'İşleniyor...',
    },
    submitLogin: {
      ug: 'زىيارەتچى سۈپىتىدە كىرىش',
      en: 'Sign In as Visitor',
      ar: 'دخول كزائر',
      tr: 'Ziyaretçi Olarak Giriş Yap',
    },
    submitRegister: {
      ug: 'زىيارەتچى ھېساباتى قۇرۇش',
      en: 'Create Visitor Account',
      ar: 'إنشاء حساب زائر',
      tr: 'Ziyaretçi Hesabı Oluştur',
    },
    secureHint: {
      ug: 'ھېساباتنى Supabase ئارقىلىق قوغدايمىز.',
      en: 'Accounts are managed by Supabase.',
      ar: 'تُدار الحسابات عبر Supabase.',
      tr: 'Hesaplar Supabase ile yönetilir.',
    },
  };
  const l = (key: keyof typeof labels) => labels[key][language] || labels[key].ug;

  return (
    <dialog ref={dialogRef} aria-label={l(authModalTab === 'login' ? 'loginTitle' : 'registerTitle')}
      onCancel={(event) => { event.preventDefault(); closeAuthModal(); }}
      className="fixed m-auto w-[calc(100%-2rem)] max-w-md max-h-[calc(100dvh-2rem)] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-y-auto overscroll-contain backdrop:bg-slate-950/80 backdrop:backdrop-blur-md">
        {/* Top Gradient Accent */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-500" />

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
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {authModalTab === 'login' ? l('loginTitle') : l('registerTitle')}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-bold">
                  زىيارەتچى
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {l('subTitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            aria-label={{ ug: 'تاقاش', en: 'Close', ar: 'إغلاق', tr: 'Kapat' }[language]}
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
              setSuccessMsg(null);
            }}
            className={`py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
              authModalTab === 'login'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{l('loginTab')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthModalTab('register');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
              authModalTab === 'register'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{l('registerTab')}</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {authModalTab === 'register' && (
            <>
              <div>
                <label htmlFor="visitor-full-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {l('fullName')}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 pointer-events-none" />
                  <input
                    id="visitor-full-name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={80}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={l('fullNamePlaceholder')}
                    className="w-full px-3.5 py-2.5 pe-9 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="visitor-username" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {l('username')}
                </label>
                <input
                  id="visitor-username"
                  type="text"
                  autoComplete="username"
                  required
                  minLength={3}
                  maxLength={40}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alimjan"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="visitor-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {l('email')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 pointer-events-none" />
              <input
                id="visitor-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full px-3.5 py-2.5 pe-9 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="visitor-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {l('password')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 pointer-events-none" />
              <input
                id="visitor-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={authModalTab === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pe-9 ps-9 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-1/2 -translate-y-1/2 start-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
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
              <span>{l('processing')}</span>
            ) : (
              <>
                <span>{authModalTab === 'login' ? l('submitLogin') : l('submitRegister')}</span>
                <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </>
            )}
          </button>

          {/* Security Footer Note */}
          <div className="pt-2 text-center text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>{l('secureHint')}</span>
          </div>
        </form>
    </dialog>
  );
};
