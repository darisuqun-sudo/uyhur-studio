'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { History, Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export const Footer: React.FC = () => {
  const { t } = useSettings();

  return (
    <footer className="border-t border-slate-200/70 dark:border-white/[0.07] bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl text-slate-500 dark:text-slate-400 text-xs py-6 transition-colors mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg overflow-hidden ring-1 ring-slate-200 dark:ring-slate-800 flex-shrink-0">
            <Image src="/logo.png" width={24} height={24} alt="" className="w-full h-full object-cover" />
          </div>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {t.brandTitle}
          </span>
          <span className="text-slate-400">© 2026</span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <Sparkles className="w-3 h-3 text-blue-500" />
            <span>Powered by</span>
            <span className="font-bold text-purple-600 dark:text-purple-400">OpenRouter</span>
            <span>&</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">Google Gemini</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/history"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            <History className="w-3.5 h-3.5" />
            <span>{t.navHistory}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
