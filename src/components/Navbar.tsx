'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sparkles,
  ChevronDown,
  Image as ImageIcon,
  Languages,
  Mic,
  Video,
  MessageSquare,
  History,
  Settings,
  ScanText,
  PenTool,
  Megaphone,
  Radio,
  Moon,
  Sun,
  Menu,
  X,
  Globe,
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Check,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { Language } from '../types';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage, theme, setTheme, t } = useSettings();
  const { user, isAdmin, openAuthModal, logout } = useAuth();

  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsExpanded, setToolsExpanded] = useState(true);

  const langMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  const isRtl = language === 'ug' || language === 'ar';

  const languages: { code: Language; name: string; nativeName: string; flag: string }[] = [
    { code: 'ug', name: 'Uyghur', nativeName: 'ئۇيغۇرچە', flag: '🌙' },
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  ];

  const currentLang = languages.find((l) => l.code === language) || languages[0];

  const navLabels = {
    navigation: { ug: 'يول باشلاش', en: 'Navigation', ar: 'التنقل', tr: 'Gezinme' },
    toolsCenter: { ug: 'قوراللار مەركىزى', en: 'AI Tools', ar: 'مركز الأدوات', tr: 'Araçlar Merkezi' },
    admin: { ug: 'ئارقا سۇپا', en: 'Admin Panel', ar: 'لوحة التحكم', tr: 'Yönetim Paneli' },
    login: { ug: 'كىرىش', en: 'Sign In', ar: 'دخول', tr: 'Giriş' },
    logout: { ug: 'ھېساباتتىن چىقىش', en: 'Sign Out', ar: 'تسجيل الخروج', tr: 'Çıkış Yap' },
    adminDashboard: { ug: 'ئارقا باشقۇرۇش', en: 'Dashboard', ar: 'لوحة الإدارة', tr: 'Yönetim' },
    selectLanguage: { ug: 'تىل تاللاش', en: 'Language', ar: 'اختر اللغة', tr: 'Dil Seçin' },
    theme: { ug: 'تېما', en: 'Theme', ar: 'المظهر', tr: 'Tema' },
    menu: { ug: 'تىزىملىك', en: 'Menu', ar: 'القائمة', tr: 'Menü' },
    close: { ug: 'تىزىملىكنى تاقاش', en: 'Close menu', ar: 'إغلاق القائمة', tr: 'Menüyü kapat' },
  };

  const toolItems = [
    { href: '/image', label: t.navImage, icon: ImageIcon, color: 'text-pink-500', bg: 'bg-pink-500/10' },
    { href: '/ad-video', label: t.navVideo, icon: Video, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { href: '/ocr', label: t.navOcr, icon: ScanText, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { href: '/translate', label: t.navTranslate, icon: Languages, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { href: '/writer', label: t.navWriter, icon: PenTool, color: 'text-fuchsia-500', bg: 'bg-fuchsia-500/10' },
    { href: '/marketing', label: t.navMarketing, icon: Megaphone, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { href: '/stt', label: t.navStt, icon: Radio, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { href: '/tts', label: t.navTts, icon: Mic, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { href: '/chat', label: t.navChat, icon: MessageSquare, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  ];

  // Close menus on outside click & Admin shortcut Ctrl+Shift+A
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (langMenuRef.current && !langMenuRef.current.contains(target)) {
        setLangDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && (event.key === 'A' || event.key === 'a')) {
        event.preventDefault();
        router.push('/admin');
      }
    };
    document.addEventListener('click', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [router]);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setLangDropdownOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const drawer = mobileDrawerRef.current;
    const trigger = mobileMenuButtonRef.current;
    if (!mobileMenuOpen || !drawer) return;
    drawer.showModal();
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => { if (desktop.matches) setMobileMenuOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      drawer.close();
      if (!desktop.matches) trigger?.focus({ preventScroll: true });
    };
  }, [mobileMenuOpen]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <>
      <nav className="sticky top-0 z-50 w-full glass-nav bg-white/80 dark:bg-slate-950/80 backdrop-blur-2xl border-b border-slate-200/70 dark:border-white/[0.07] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 h-16">
            {/* 1. Brand Logo & Name */}
            <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3.5 group">
              <div className="relative shrink-0">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 opacity-35 group-hover:opacity-75 blur-sm transition duration-300" />
                <div className="relative w-10 h-10 rounded-2xl overflow-hidden shadow-lg ring-1 ring-white/20 dark:ring-slate-700/80 bg-slate-900 flex-shrink-0">
                  <Image
                    src="/logo.png"
                    width={40}
                    height={40}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-extrabold text-sm sm:text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition tracking-tight">
                    {t.brandTitle}
                  </span>
                </div>
                <span className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 leading-none mt-1 truncate">
                  {t.brandSubtitle}
                </span>
              </div>
            </Link>

            {/* 2. Utility Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
              {/* Language Switcher Dropdown */}
              <div className="relative" ref={langMenuRef}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLangDropdownOpen(!langDropdownOpen);
                  }}
                  title="تىل تاللاش / Language / Dil / اللغة"
                  aria-label={navLabels.selectLanguage[language]}
                  aria-expanded={langDropdownOpen}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/40 hover:bg-slate-100/80 dark:hover:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 transition shadow-sm bg-white/90 dark:bg-slate-900/90"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-500" />
                  <span className="flex items-center gap-1.5">
                    <span>{currentLang.flag}</span>
                    <span className="font-semibold hidden sm:inline-block">{currentLang.nativeName}</span>
                  </span>
                  <ChevronDown
                    className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${
                      langDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {langDropdownOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute top-full mt-2 ${
                      isRtl ? 'left-0' : 'right-0'
                    } w-48 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-2xl z-50 space-y-1 animate-in fade-in zoom-in-95 duration-150`}
                  >
                    <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                      {navLabels.selectLanguage[language]}
                    </div>
                    {languages.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLanguage(l.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                          language === l.code
                            ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 font-bold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-base">{l.flag}</span>
                          <span>{l.nativeName}</span>
                        </span>
                        {language === l.code && <Check className="w-3.5 h-3.5 text-blue-500" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/40 hover:bg-slate-100/80 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 transition shadow-sm bg-white/90 dark:bg-slate-900/90"
                title={navLabels.theme[language]}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-600" />
                )}
              </button>

              {/* User Account / Login Button */}
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    aria-label={user.fullName || user.username}
                    aria-expanded={userDropdownOpen}
                    className="flex items-center gap-2 p-1 ps-2.5 pe-2 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 transition shadow-sm bg-white/90 dark:bg-slate-900/90"
                  >
                    <span className="hidden sm:inline-block max-w-[100px] truncate font-sans">
                      {user.fullName || user.username}
                    </span>
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                      {user.fullName?.slice(0, 1) || user.email.slice(0, 1).toUpperCase()}
                    </div>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute top-full mt-2 end-0 w-48 p-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-xl z-50 space-y-1 text-xs animate-in fade-in zoom-in-95 duration-150">
                      <div className="p-2 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-bold text-slate-900 dark:text-white block truncate">
                          {user.fullName}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate block font-sans">
                          {user.email}
                        </span>
                      </div>

                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-purple-500" />
                          <span>{navLabels.adminDashboard[language]}</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 p-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold transition"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{navLabels.logout[language]}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-blue-500/25 transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{navLabels.login[language]}</span>
                </button>
              )}

              {/* Mobile Hamburger Button */}
              <button
                type="button"
                ref={mobileMenuButtonRef}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 transition"
                aria-label={navLabels.menu[language]}
                aria-haspopup="dialog"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <dialog ref={mobileDrawerRef} aria-label={navLabels.navigation[language]}
          onCancel={(event) => { event.preventDefault(); setMobileMenuOpen(false); }}
          onClick={(event) => { if (event.target === event.currentTarget) setMobileMenuOpen(false); }}
          className="fixed inset-y-0 end-0 start-auto m-0 max-h-none h-[100dvh] w-72 max-w-[85vw] bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-2xl overscroll-contain backdrop:bg-black/60 backdrop:backdrop-blur-sm">
          <div className="min-h-full p-4 sm:p-5 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Image src="/logo.png" width={32} height={32} alt="" className="w-8 h-8 rounded-lg" />
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  {t.brandTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={navLabels.close[language]}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 flex-1">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition ${
                  pathname === '/'
                    ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{t.navHome}</span>
              </Link>

              {/* Tools Accordion in Mobile */}
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setToolsExpanded(!toolsExpanded)}
                  aria-expanded={toolsExpanded}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
                >
                  <div className="flex items-center gap-3">
                    <Compass className="w-4 h-4 text-blue-500" />
                    <span>{navLabels.toolsCenter[language]}</span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                      toolsExpanded ? 'rotate-180 text-blue-500' : ''
                    }`}
                  />
                </button>

                {toolsExpanded && (
                  <div className="space-y-1 ps-3 pe-1 py-1">
                    {toolItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition ${
                            isActive
                              ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/20'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                          }`}
                        >
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                              isActive ? 'bg-white/20 text-white' : `${item.bg} ${item.color}`
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <Link
                href="/history"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition ${
                  pathname === '/history'
                    ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <History className="w-4 h-4 text-slate-400" />
                <span>{t.navHistory}</span>
              </Link>

              <Link href="/settings" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900">
                <Settings className="w-4 h-4 text-slate-400" />
                <span>{t.navSettings}</span>
              </Link>

              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-purple-500" />
                  <span>{navLabels.admin[language]}</span>
                </Link>
              )}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
};
