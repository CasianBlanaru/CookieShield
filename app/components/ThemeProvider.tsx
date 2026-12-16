'use client';

import React, { useEffect, useState } from 'react';
import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { useLanguage } from './LanguageProvider';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}

interface ThemeToggleProps {
  variant?: 'dark' | 'light' | 'auto';
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({
  variant = 'auto',
  compact = false,
  className = '',
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const { lang } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? resolvedTheme !== 'light' : variant === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';
  const label =
    lang === 'de'
      ? isDark
        ? 'Zum Light Mode wechseln'
        : 'Zum Dark Mode wechseln'
      : isDark
        ? 'Switch to Light Mode'
        : 'Switch to Dark Mode';

  const surfaceClass =
    variant === 'dark'
      ? 'border-white/15 bg-white/[0.06] text-white/90 hover:bg-white/[0.12] hover:text-white'
      : variant === 'light'
        ? 'border-[#0f1115]/15 bg-white text-[#0f1115] hover:bg-[#f5f6f8]'
        : 'border-[#0f1115]/15 bg-white/90 text-[#0f1115] hover:bg-[#f5f6f8] dark:border-white/15 dark:bg-white/[0.06] dark:text-white/90 dark:hover:bg-white/[0.12]';

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'w-9 px-0' : 'px-3'
      } ${surfaceClass} ${className}`}
    >
      {isDark ? (
        <SunIcon className="h-4 w-4 text-amber-300" aria-hidden="true" />
      ) : (
        <MoonIcon className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />
      )}
      {!compact && (
        <span>{isDark ? (lang === 'de' ? 'Light' : 'Light') : (lang === 'de' ? 'Dark' : 'Dark')}</span>
      )}
    </button>
  );
}
