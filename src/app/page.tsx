'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  Image as ImageIcon,
  Languages,
  Mic,
  Video,
  MessageSquare,
  ArrowRight,
  Cpu,
  ScanText,
  PenTool,
  Radio,
  Megaphone,
  History,
  Zap,
  ShieldCheck,
  Globe2,
  Layers,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

type ToolCategory = 'all' | 'vision' | 'language' | 'audio' | 'assistant';

export default function HomePage() {
  const { t, language } = useSettings();
  const isRtl = language === 'ug' || language === 'ar';
  const [activeCategory, setActiveCategory] = useState<ToolCategory>('all');

  const categories: { id: ToolCategory; label: string }[] = [
    { id: 'all', label: 'ھەممىسى (9)' },
    { id: 'language', label: 'تىل ۋە يېزىقچىلىق' },
    { id: 'vision', label: 'كۆرۈنۈش ۋە سەنئەت' },
    { id: 'audio', label: 'ئاۋاز ۋە نۇتۇق' },
    { id: 'assistant', label: 'ئەقلىي پاراڭ ۋە ماركېتىنگ' },
  ];

  const features = [
    {
      href: '/image',
      title: t.featureImageTitle,
      desc: t.featureImageDesc,
      icon: ImageIcon,
      color: 'from-pink-500 to-rose-600',
      glow: 'group-hover:shadow-pink-500/15',
      borderAccent: 'from-pink-500 via-rose-500 to-orange-500',
      badge: 'Gemini 3.1 Flash Image',
      category: 'vision' as ToolCategory,
    },
    {
      href: '/translate',
      title: t.featureTranslateTitle,
      desc: t.featureTranslateDesc,
      icon: Languages,
      color: 'from-blue-500 to-cyan-600',
      glow: 'group-hover:shadow-blue-500/15',
      borderAccent: 'from-blue-500 via-cyan-500 to-teal-500',
      badge: 'Gemini 3.8 Flash',
      category: 'language' as ToolCategory,
    },
    {
      href: '/ocr',
      title: t.featureOcrTitle,
      desc: t.featureOcrDesc,
      icon: ScanText,
      color: 'from-indigo-500 to-blue-600',
      glow: 'group-hover:shadow-indigo-500/15',
      borderAccent: 'from-indigo-500 via-blue-500 to-cyan-500',
      badge: 'Gemini 3.8 Flash Vision',
      category: 'vision' as ToolCategory,
    },
    {
      href: '/writer',
      title: t.featureWriterTitle,
      desc: t.featureWriterDesc,
      icon: PenTool,
      color: 'from-fuchsia-500 to-purple-600',
      glow: 'group-hover:shadow-fuchsia-500/15',
      borderAccent: 'from-fuchsia-500 via-purple-500 to-indigo-500',
      badge: 'Gemini 3.8 Flash Writer',
      category: 'language' as ToolCategory,
    },
    {
      href: '/marketing',
      title: t.featureMarketingTitle,
      desc: t.featureMarketingDesc,
      icon: Megaphone,
      color: 'from-amber-500 to-yellow-600',
      glow: 'group-hover:shadow-amber-500/15',
      borderAccent: 'from-amber-500 via-orange-500 to-yellow-500',
      badge: 'Viral Copy & E-com',
      category: 'assistant' as ToolCategory,
    },
    {
      href: '/stt',
      title: t.featureSttTitle,
      desc: t.featureSttDesc,
      icon: Radio,
      color: 'from-rose-500 to-red-600',
      glow: 'group-hover:shadow-rose-500/15',
      borderAccent: 'from-rose-500 via-red-500 to-orange-500',
      badge: 'Speech to Text (STT)',
      category: 'audio' as ToolCategory,
    },
    {
      href: '/tts',
      title: t.featureTtsTitle,
      desc: t.featureTtsDesc,
      icon: Mic,
      color: 'from-amber-500 to-orange-600',
      glow: 'group-hover:shadow-orange-500/15',
      borderAccent: 'from-amber-500 via-orange-500 to-red-500',
      badge: 'Gemini 3.8 Flash TTS',
      category: 'audio' as ToolCategory,
    },
    {
      href: '/ad-video',
      title: t.featureVideoTitle,
      desc: t.featureVideoDesc,
      icon: Video,
      color: 'from-purple-500 to-indigo-600',
      glow: 'group-hover:shadow-purple-500/15',
      borderAccent: 'from-purple-500 via-indigo-500 to-blue-500',
      badge: 'Gemini 3.8 Flash Director',
      category: 'vision' as ToolCategory,
    },
    {
      href: '/chat',
      title: t.featureChatTitle,
      desc: t.featureChatDesc,
      icon: MessageSquare,
      color: 'from-emerald-500 to-teal-600',
      glow: 'group-hover:shadow-emerald-500/15',
      borderAccent: 'from-emerald-500 via-teal-500 to-cyan-500',
      badge: 'Gemini 3.8 Flash Chat',
      category: 'assistant' as ToolCategory,
    },
  ];

  const filteredFeatures =
    activeCategory === 'all'
      ? features
      : features.filter((item) => item.category === activeCategory);

  const stats = [
    {
      icon: Layers,
      value: '9+',
      label: 'كەسپىي AI قورالى',
      sub: 'بىر بېكەتلىك ئەقلىي سۇپا',
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    },
    {
      icon: Cpu,
      value: 'Gemini 3.8',
      label: 'ئەڭ يېڭى ماتور',
      sub: 'Flash & OpenRouter بىرلەشمىسى',
      color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
    },
    {
      icon: Globe2,
      value: 'كۆپ تىللىق',
      label: 'ئۇيغۇرچە يادرولۇق قوللاش',
      sub: 'تەبىئىي ئىملا ۋە يۇقىرى توغرىلىق',
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      icon: Zap,
      value: '99.9%',
      label: 'يۇقىرى سۈرئەتلىك ئىنكاس',
      sub: 'بىخەتەر ۋە مۇقىم بۇلۇت مۇلازىمىتى',
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    },
  ];

  return (
    <div className="space-y-12 py-2">
      {/* Flagship Modern Hero Section */}
      <section className="relative overflow-hidden rounded-[2rem] bg-white/85 dark:bg-slate-900/75 p-8 sm:p-12 lg:p-16 border border-slate-200/80 dark:border-slate-800/80 shadow-2xl shadow-blue-950/5 backdrop-blur-2xl text-center">
        {/* Top Luminous Gradient Line */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600" />

        {/* Decorative Aurora Orbs Inside Hero */}
        <div className="pointer-events-none absolute -top-28 -right-28 w-80 h-80 rounded-full bg-blue-500/15 dark:bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-28 w-80 h-80 rounded-full bg-purple-500/15 dark:bg-purple-500/20 blur-3xl" />

        <div className="relative max-w-3xl mx-auto space-y-6">
          {/* Studio Pill Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 dark:from-blue-500/20 dark:via-indigo-500/20 dark:to-purple-500/20 border border-blue-500/25 text-blue-600 dark:text-blue-300 text-xs font-bold shadow-sm backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="w-5 h-5 rounded-md overflow-hidden ring-1 ring-blue-500/30 flex-shrink-0">
              <Image src="/logo.png" width={20} height={20} alt="" className="w-full h-full object-cover" />
            </div>
            <span>
              {t.brandTitle} — {t.brandSubtitle}
            </span>
          </div>

          {/* Main Hero Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.25]">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-blue-800 to-indigo-900 dark:from-white dark:via-blue-100 dark:to-indigo-300">
              {t.heroTitle}
            </span>
          </h1>

          {/* Subtitle Description */}
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-2xl mx-auto">
            {t.heroDesc}
          </p>

          {/* Action Buttons */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/translate"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-200 transform hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.startExploring}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </Link>

            <Link
              href="/chat"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 font-bold text-sm shadow-sm transition-all duration-200 transform hover:-translate-y-0.5"
            >
              <MessageSquare className="w-4 h-4 text-emerald-500" />
              <span>{t.navChat}</span>
            </Link>

            <Link
              href="/history"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 hover:bg-blue-50/60 dark:hover:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm transition-all duration-200"
            >
              <History className="w-4 h-4 text-blue-500" />
              <span>{t.navHistory}</span>
            </Link>
          </div>
        </div>

        {/* 4-Column Platform Capabilities Strip */}
        <div className="relative mt-10 pt-8 border-t border-slate-200/70 dark:border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-4 text-start">
          {stats.map((item, idx) => {
            const StatIcon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800/70"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${item.color}`}>
                  <StatIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                    {item.value}
                  </div>
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate">
                    {item.label}
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate hidden sm:block">
                    {item.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9 Core Feature Cards Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                <Sparkles className="w-4 h-4" />
              </span>
              <span>{t.featuresHeading}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              ئېھتىياجىڭىزغا ماس كېلىدىغان ئەقلىي ئىقتىدارنى تاللاپ دەرھال ئىشلىتىشنى باشلاڭ
            </p>
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/70 dark:border-slate-800/80'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bento Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFeatures.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.href}
                href={feat.href}
                className={`group relative overflow-hidden flex flex-col justify-between p-6 rounded-3xl bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-800/80 hover:border-blue-500/50 dark:hover:border-blue-500/50 shadow-sm hover:shadow-2xl ${feat.glow} backdrop-blur-xl transition-all duration-300 transform hover:-translate-y-1.5`}
              >
                {/* Top Hover Accent Gradient Line */}
                <div
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${feat.borderAccent} opacity-60 group-hover:opacity-100 transition-opacity`}
                />

                {/* Subtle Radial Corner Glow */}
                <div
                  className={`pointer-events-none absolute -top-12 -left-12 w-32 h-32 rounded-full bg-gradient-to-br ${feat.color} opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-300`}
                />

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white shadow-lg shadow-black/10 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/70">
                      {feat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400">
                  <span className="group-hover:underline">{t.startExploring}</span>
                  <div className="w-7 h-7 rounded-xl bg-blue-500/10 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-all duration-200">
                    <ArrowRight
                      className={`w-3.5 h-3.5 transform transition-transform ${
                        isRtl
                          ? 'rotate-180 group-hover:-translate-x-0.5'
                          : 'group-hover:translate-x-0.5'
                      }`}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
