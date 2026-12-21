'use client';

import React from 'react';
import { useLanguage } from './LanguageProvider';
import { getTranslations } from '../lib/i18n';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function ErrorFallback({ onReload }: { onReload: () => void }) {
  const { lang } = useLanguage();
  const t = getTranslations(lang).errorBoundary;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f6f8] p-4 text-[#0f1115] dark:bg-[#090b10] dark:text-white sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#0f1115]/14 bg-white p-6 shadow-sm dark:border-white/12 dark:bg-[#121622]">
        <h2 className="font-display text-lg font-bold text-[#0f1115] dark:text-white">{t.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#374151] dark:text-white/75">{t.description}</p>
        <button
          type="button"
          onClick={onReload}
          className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#0f1115] px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:bg-[#1f2937] active:scale-[0.98] dark:bg-white dark:text-[#090b10] dark:hover:bg-white/90 sm:w-auto"
        >
          {t.reload}
        </button>
      </div>
    </div>
  );
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback onReload={() => this.setState({ hasError: false, message: '' })} />
      );
    }

    return this.props.children;
  }
}
