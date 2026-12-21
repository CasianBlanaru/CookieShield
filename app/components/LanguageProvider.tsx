'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'de';

const STORAGE_KEY = 'pixelcoda_shield_lang';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'de' || saved === 'en') {
        setLangState(saved);
        document.documentElement.lang = saved;
      } else {
        document.documentElement.lang = 'en';
      }
    } catch {
      document.documentElement.lang = 'en';
    }
  }, []);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'de' : 'en');
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}

interface LanguageToggleProps {
  variant?: 'dark' | 'light';
  className?: string;
  compact?: boolean;
}

export function LanguageToggle({
  variant = 'dark',
  className = '',
  compact = false,
}: LanguageToggleProps) {
  const { lang, setLang } = useLanguage();

  const wrapClass =
    variant === 'dark'
      ? 'border-white/15 bg-white/[0.06] text-white/75'
      : 'border-[#0f1115]/15 bg-[#f5f6f8] text-[#4b5563]';

  const activeClass =
    variant === 'dark'
      ? 'bg-white text-[#0b0d12] shadow-xs'
      : 'bg-[#0f1115] text-white shadow-xs';

  const inactiveClass =
    variant === 'dark'
      ? 'text-white/70 hover:text-white'
      : 'text-[#4b5563] hover:text-[#0f1115]';

  return (
    <div
      role="group"
      aria-label={lang === 'de' ? 'Sprache wählen' : 'Select language'}
      className={`inline-flex items-center rounded-full border p-0.5 shrink-0 ${wrapClass} ${className}`}
    >
      {(['en', 'de'] as const).map((code) => {
        const isActive = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={isActive}
            aria-label={
              code === 'en'
                ? lang === 'de'
                  ? 'Sprache auf Englisch umstellen'
                  : 'Switch language to English'
                : lang === 'de'
                  ? 'Sprache auf Deutsch umstellen'
                  : 'Switch language to German'
            }
            className={`${
              compact ? 'min-h-[32px] sm:min-h-[28px] px-2.5 sm:px-2 text-[11px]' : 'min-h-[36px] sm:min-h-[32px] px-3 sm:px-2.5 text-xs'
            } rounded-full font-mono font-semibold uppercase transition-colors cursor-pointer whitespace-nowrap ${
              isActive ? activeClass : inactiveClass
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
