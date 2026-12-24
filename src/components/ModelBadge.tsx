'use client';

import React, { useState } from 'react';
import {
  Cpu,
  SlidersHorizontal,
  Image as ImageIcon,
  Languages,
  Mic,
  Video,
  MessageSquare,
  ScanText,
  PenTool,
  Megaphone,
  Radio,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { ModelSelectorModal } from './ModelSelectorModal';
import { FeatureCategory } from '../types';
import { DEFAULT_MODELS } from '../lib/constants';

interface ModelBadgeProps {
  category: FeatureCategory;
}

const CATEGORY_THEMES: Record<
  FeatureCategory,
  {
    icon: React.ComponentType<{ className?: string }>;
    accentBar: string;
    iconBox: string;
    glow: string;
    buttonHover: string;
  }
> = {
  image: {
    icon: ImageIcon,
    accentBar: 'from-pink-500 via-rose-500 to-amber-400',
    iconBox: 'from-pink-500/15 to-rose-500/15 border-pink-500/25 text-pink-600 dark:text-pink-400',
    glow: 'from-pink-500/10 to-rose-500/5',
    buttonHover: 'hover:from-pink-600 hover:to-rose-600',
  },
  video: {
    icon: Video,
    accentBar: 'from-purple-500 via-violet-500 to-indigo-500',
    iconBox: 'from-purple-500/15 to-violet-500/15 border-purple-500/25 text-purple-600 dark:text-purple-400',
    glow: 'from-purple-500/10 to-violet-500/5',
    buttonHover: 'hover:from-purple-600 hover:to-violet-600',
  },
  ocr: {
    icon: ScanText,
    accentBar: 'from-indigo-500 via-blue-500 to-cyan-400',
    iconBox: 'from-indigo-500/15 to-blue-500/15 border-indigo-500/25 text-indigo-600 dark:text-indigo-400',
    glow: 'from-indigo-500/10 to-blue-500/5',
    buttonHover: 'hover:from-indigo-600 hover:to-blue-600',
  },
  translate: {
    icon: Languages,
    accentBar: 'from-blue-500 via-cyan-500 to-teal-400',
    iconBox: 'from-blue-500/15 to-cyan-500/15 border-blue-500/25 text-blue-600 dark:text-blue-400',
    glow: 'from-blue-500/10 to-cyan-500/5',
    buttonHover: 'hover:from-blue-600 hover:to-cyan-600',
  },
  writer: {
    icon: PenTool,
    accentBar: 'from-fuchsia-500 via-purple-500 to-indigo-500',
    iconBox: 'from-fuchsia-500/15 to-purple-500/15 border-fuchsia-500/25 text-fuchsia-600 dark:text-fuchsia-400',
    glow: 'from-fuchsia-500/10 to-purple-500/5',
    buttonHover: 'hover:from-fuchsia-600 hover:to-purple-600',
  },
  marketing: {
    icon: Megaphone,
    accentBar: 'from-amber-500 via-orange-500 to-rose-400',
    iconBox: 'from-amber-500/15 to-orange-500/15 border-amber-500/25 text-amber-600 dark:text-amber-400',
    glow: 'from-amber-500/10 to-orange-500/5',
    buttonHover: 'hover:from-amber-600 hover:to-orange-600',
  },
  stt: {
    icon: Radio,
    accentBar: 'from-rose-500 via-pink-500 to-orange-400',
    iconBox: 'from-rose-500/15 to-pink-500/15 border-rose-500/25 text-rose-600 dark:text-rose-400',
    glow: 'from-rose-500/10 to-pink-500/5',
    buttonHover: 'hover:from-rose-600 hover:to-pink-600',
  },
  tts: {
    icon: Mic,
    accentBar: 'from-amber-500 via-yellow-500 to-orange-500',
    iconBox: 'from-amber-500/15 to-orange-500/15 border-amber-500/25 text-amber-600 dark:text-amber-400',
    glow: 'from-amber-500/10 to-orange-500/5',
    buttonHover: 'hover:from-amber-600 hover:to-orange-600',
  },
  chat: {
    icon: MessageSquare,
    accentBar: 'from-emerald-500 via-teal-500 to-cyan-500',
    iconBox: 'from-emerald-500/15 to-teal-500/15 border-emerald-500/25 text-emerald-600 dark:text-emerald-400',
    glow: 'from-emerald-500/10 to-teal-500/5',
    buttonHover: 'hover:from-emerald-600 hover:to-teal-600',
  },
};

export const ModelBadge: React.FC<ModelBadgeProps> = ({ category }) => {
  const { t, selectedModels } = useSettings();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const modelId = selectedModels[category];
  const allList = DEFAULT_MODELS[category] || [];
  const foundPreset = allList.find((m) => m.id === modelId);

  const displayName = foundPreset ? foundPreset.name : modelId;
  const isDirectGemini = modelId.startsWith('gemini-direct:') || modelId.startsWith('gemini');
  const isNative = modelId.startsWith('browser-native:') || modelId.startsWith('browser:');
  const isPollinations = modelId.startsWith('pollinations:');

  let providerLabel = 'OpenRouter';
  if (isDirectGemini) providerLabel = 'Google Gemini Direct';
  if (isNative) providerLabel = 'Native Browser Engine';
  if (isPollinations) providerLabel = 'Pollinations Free AI';

  const categoryTitles: Record<FeatureCategory, { title: string; desc: string }> = {
    image: { title: t.featureImageTitle, desc: t.featureImageDesc },
    video: { title: t.featureVideoTitle, desc: t.featureVideoDesc },
    ocr: { title: t.featureOcrTitle, desc: t.featureOcrDesc },
    translate: { title: t.featureTranslateTitle, desc: t.featureTranslateDesc },
    writer: { title: t.featureWriterTitle, desc: t.featureWriterDesc },
    marketing: { title: t.featureMarketingTitle, desc: t.featureMarketingDesc },
    stt: { title: t.featureSttTitle, desc: t.featureSttDesc },
    tts: { title: t.featureTtsTitle, desc: t.featureTtsDesc },
    chat: { title: t.featureChatTitle, desc: t.featureChatDesc },
  };

  const theme = CATEGORY_THEMES[category];
  const CategoryIcon = theme.icon;
  const meta = categoryTitles[category];

  return (
    <>
      <div className="relative overflow-hidden studio-card p-4 sm:px-6 sm:py-5 mb-6">
        <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.accentBar}`} />
        <div className={`pointer-events-none absolute -top-12 -end-12 w-44 h-44 rounded-full bg-gradient-to-br ${theme.glow} blur-2xl`} />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${theme.iconBox} border flex items-center justify-center shadow-inner flex-shrink-0`}>
              <CategoryIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                {meta.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                {meta.desc}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80">
              <Cpu className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
                {t.activeModel}:
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 max-w-[180px] sm:max-w-[230px] truncate">
                {displayName}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 font-semibold whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {providerLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className={`flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-white dark:hover:text-white bg-blue-500/10 hover:bg-gradient-to-r ${theme.buttonHover} px-3.5 py-2 rounded-xl transition-all duration-200 border border-blue-500/25 hover:border-transparent shadow-sm`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{t.changeModel}</span>
            </button>
          </div>
        </div>
      </div>

      <ModelSelectorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        category={category}
      />
    </>
  );
};
