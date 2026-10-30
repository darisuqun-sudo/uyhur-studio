'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled application error:', error);
  }, [error]);

  return (
    <div className="flex-1 flex items-center justify-center py-20 px-4">
      <div className="max-w-md w-full text-center space-y-6 bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            خاتالىق كۆرۈلدى
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            سىستېمىدا كۈتۈلمىگەن مەسىلە كۆرۈلدى. قايتا سىناپ كۆرۈڭ ياكى باش بەتكە قايتىڭ.
          </p>
          {error?.message && (
            <p className="text-xs font-mono text-slate-400 bg-slate-100 dark:bg-slate-950 p-2.5 rounded-xl break-all">
              {error.message}
            </p>
          )}
        </div>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm shadow-lg shadow-blue-500/25 transition"
          >
            <RefreshCw className="w-4 h-4" />
            قايتا سىناش
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-sm transition"
          >
            <Home className="w-4 h-4" />
            باش بەت
          </Link>
        </div>
      </div>
    </div>
  );
}
