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
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { language, t } = useSettings();
  const [toolsExpanded, setToolsExpanded] = useState(true);

  const navLabels = {
    navigation: { ug: 'يول باشلاش', en: 'Navigation', ar: 'التنقل', tr: 'Gezinme' },
    toolsCenter: { ug: 'قوراللار مەركىزى', en: 'AI Tools', ar: 'مركز الأدوات', tr: 'Araçlar Merkezi' },
    admin: { ug: 'ئارقا سۇپا', en: 'Admin Panel', ar: 'لوحة التحكم', tr: 'Yönetim Paneli' },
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

  // Auto-expand tools if user navigates to any tool
  useEffect(() => {
    if (isAnyToolActive) {
      setToolsExpanded(true);
    }
  }, [pathname, isAnyToolActive]);

  const navItemClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
      isActive
        ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/25 ring-1 ring-blue-500/30'
        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900/80 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <aside className="hidden md:flex flex-col w-60 lg:w-64 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl border-e border-slate-200/80 dark:border-slate-800/80 p-3.5 z-30 transition-colors">
      <div className="space-y-1.5 flex-1">
        <div className="px-3 pb-1 text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wider">
          {navLabels.navigation[language]}
        </div>

        {/* 1. Home Link */}
        <Link href="/" className={navItemClass(pathname === '/')}>
          <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <span className="flex-1">{t.navHome}</span>
        </Link>

        {/* 2. Tools Center with Accordion Expand/Collapse */}
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setToolsExpanded(!toolsExpanded)}
            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
              isAnyToolActive && !toolsExpanded
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900/80 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Compass className="w-4 h-4 text-blue-500 flex-shrink-0" />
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
            <div className="space-y-1 ps-4 pe-1 py-1 border-s-2 border-slate-200 dark:border-slate-800 ms-4 animate-in fade-in slide-in-from-top-1 duration-150">
              {toolItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isActive ? 'bg-white/20 text-white' : `${item.bg} ${item.color}`
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Translation Direct Link */}
        <Link href="/translate" className={navItemClass(pathname === '/translate')}>
          <Languages className="w-4 h-4 text-blue-500 flex-shrink-0" />
          <span className="flex-1">{t.navTranslate}</span>
        </Link>

        {/* 4. Chat Direct Link */}
        <Link href="/chat" className={navItemClass(pathname === '/chat')}>
          <MessageSquare className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span className="flex-1">{t.navChat}</span>
        </Link>

        {/* 5. History Direct Link */}
        <Link href="/history" className={navItemClass(pathname === '/history')}>
          <History className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <span className="flex-1">{t.navHistory}</span>
        </Link>

        {/* 6. Admin Panel Direct Link */}
        <Link
          href="/admin"
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            pathname === '/admin'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25 ring-1 ring-purple-500/40'
              : 'text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 text-purple-500 flex-shrink-0" />
          <span className="flex-1">{navLabels.admin[language]}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-300 font-sans">
            PRO
          </span>
        </Link>
      </div>
    </aside>
  );
};
