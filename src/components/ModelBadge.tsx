'use client';

import React, { useState } from 'react';
import { Cpu, ChevronRight, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { ModelSelectorModal } from './ModelSelectorModal';
import { FeatureCategory } from '../types';
import { DEFAULT_MODELS } from '../lib/constants';

interface ModelBadgeProps {
  category: FeatureCategory;
}

export const ModelBadge: React.FC<ModelBadgeProps> = ({ category }) => {
  const { t, selectedModels } = useSettings();
  const { isAdmin } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const modelId = selectedModels[category];
  const allList = DEFAULT_MODELS[category] || [];
  const foundPreset = allList.find((m) => m.id === modelId);

  const displayName = foundPreset ? foundPreset.name : modelId;
  const isDirectGemini = modelId.startsWith('gemini-direct:') || modelId.startsWith('gemini');
  const isNative = modelId.startsWith('browser-native:');

  let providerLabel = 'OpenRouter';
  if (isDirectGemini) providerLabel = 'Google Gemini Direct';
  if (isNative) providerLabel = 'Native Audio Engine';

  return (
    <>
      <div className="relative overflow-hidden flex items-center justify-between p-3.5 px-4 sm:px-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/75 shadow-sm backdrop-blur-xl mb-6 flex-wrap gap-3">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-75" />
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.activeModel}:
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-mono">
                {displayName}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {providerLabel}
              </span>
            </div>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-white dark:hover:text-white bg-blue-500/10 hover:bg-gradient-to-r hover:from-blue-600 hover:to-indigo-600 px-3.5 py-2 rounded-xl transition-all duration-200 border border-blue-500/25 hover:border-transparent shadow-sm"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.changeModel}</span>
          </button>
        )}
      </div>

      {isAdmin && (
        <ModelSelectorModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          category={category}
        />
      )}
    </>
  );
};
