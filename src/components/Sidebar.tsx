'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sparkles,
  ChevronDown,
  Image as ImageIcon,
  Languages,
  Mic,
  Video,
  MessageSquare,
  History,
  ScanText,
  PenTool,
  Megaphone,
  Radio,
  Compass,
  LayoutDashboard,
  Settings,
  Cpu,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { language, t } = useSettings();
  const { isAdmin } = useAuth();
  const [toolsExpanded, setToolsExpanded] = useState(true);

  const navLabels = {
    navigation: { ug: 'يول باشلاش', en: 'Navigation', ar: 'التنقل', tr: 'Gezinme' },
    toolsCenter: { ug: 'قوراللار مەركىزى', en: 'AI Tools', ar: 'مركز الأدوات', tr: 'Araçlar Merkezi' },
    admin: { ug: 'ئارقا سۇپا', en: 'Admin Panel', ar: 'لوحة التحكم', tr: 'Yönetim Paneli' },
    engineActive: { ug: 'ئەقلىي ماتور ئاكتىپ', en: 'AI Engine Ready', ar: 'المحرك الذكي نشط', tr: 'YZ Motoru Aktif' },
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

  const isAnyToolActive = toolItems.some((item) => pathname === item.href);

  useEffect(() => {
    if (isAnyToolActive) {
      setToolsExpanded(true);
    }
  }, [pathname, isAnyToolActive]);

  const navItemClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-lg shadow-blue-500/25 ring-1 ring-blue-400/30'
        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/90 dark:hover:bg-slate-900/80 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <aside className="hidden md:flex flex-col justify-between w-64 lg:w-[268px] shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto no-scrollbar bg-white/80 dark:bg-slate-950/75 backdrop-blur-2xl border-e border-slate-200/70 dark:border-white/[0.07] p-4 z-30 transition-colors">
      <div className="space-y-2">
        <div className="px-3 pb-1 flex items-center justify-between text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wider">
          <span>{navLabels.navigation[language]}</span>
        </div>

        {/* 1. Home Link */}
        <Link href="/" className={navItemClass(pathname === '/')}>
          <div
            className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${
              pathname === '/'
                ? 'bg-white/20 text-white'
                : 'bg-amber-500/10 text-amber-500'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="flex-1">{t.navHome}</span>
          {pathname === '/' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
        </Link>

        {/* 2. Tools Center with Accordion Expand/Collapse */}
        <div className="space-y-1.5 pt-1">
          <button
            type="button"
            onClick={() => setToolsExpanded(!toolsExpanded)}
            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
              isAnyToolActive && !toolsExpanded
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/90 dark:hover:bg-slate-900/80'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center flex-shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <span>{navLabels.toolsCenter[language]}</span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                toolsExpanded ? 'rotate-180 text-blue-500' : ''
              }`}
            />
          </button>

          {/* Expanded 9 AI Tools */}
          {toolsExpanded && (
            <div className="space-y-1 ps-3 pe-1 py-1 animate-in fade-in slide-in-from-top-1 duration-150">
              {toolItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-blue-500/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/80 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform ${
                        isActive ? 'bg-white/20 text-white scale-105' : `${item.bg} ${item.color}`
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate flex-1">{item.label}</span>
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-white flex-shrink-0" />}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. History Direct Link (Restored in its original place) */}
        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/70 space-y-1.5">
          <Link href="/history" className={navItemClass(pathname === '/history')}>
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${
                pathname === '/history'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-500/10 text-slate-500 dark:text-slate-400'
              }`}
            >
              <History className="w-4 h-4" />
            </div>
            <span className="flex-1">{t.navHistory}</span>
            {pathname === '/history' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
          </Link>

          <Link href="/settings" className={navItemClass(pathname === '/settings')}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-500/10">
              <Settings className="h-4 w-4" />
            </span>
            <span className="flex-1">{t.navSettings}</span>
          </Link>

          {/* 4. Admin Panel Direct Link — Strictly visible ONLY to authenticated Administrator */}
          {isAdmin && (
            <Link
              href="/admin"
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                pathname === '/admin'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25 ring-1 ring-purple-400/40'
                  : 'text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 dark:hover:bg-purple-950/40 border border-purple-500/15'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  pathname === '/admin' ? 'bg-white/20 text-white' : 'bg-purple-500/15 text-purple-500'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
              </div>
              <span className="flex-1">{navLabels.admin[language]}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-sans font-bold ${
                  pathname === '/admin'
                    ? 'bg-white/20 text-white'
                    : 'bg-purple-500/15 text-purple-600 dark:text-purple-300'
                }`}
              >
                ADMIN
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Bottom Engine Status Card */}
      <div className="mt-4 p-3.5 rounded-2xl bg-gradient-to-br from-slate-100/90 to-slate-50/60 dark:from-slate-900/90 dark:to-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
              {navLabels.engineActive[language]}
            </span>
          </div>
          <Cpu className="w-3.5 h-3.5 text-blue-500" />
        </div>
        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
          Gemini &amp; Multi-Cloud Studio
        </div>
      </div>
    </aside>
  );
};
