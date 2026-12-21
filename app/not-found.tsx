'use client';

import Link from 'next/link';
import { useLanguage, LanguageToggle } from './components/LanguageProvider';
import { ThemeToggle } from './components/ThemeProvider';
import { getTranslations } from './lib/i18n';
import BrandLogo from './components/BrandLogo';

export default function NotFound() {
  const { lang } = useLanguage();
  const t = getTranslations(lang).notFound;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] p-6 text-[#0f1115] dark:bg-[#090b10] dark:text-white">
      <div className="w-full max-w-md rounded-xl border border-[#0f1115]/12 bg-white p-8 dark:border-white/12 dark:bg-[#121622]">
        <div className="mb-6 flex items-center justify-between gap-3">
          <span className="inline-flex dark:hidden">
            <BrandLogo size={22} variant="light" />
          </span>
          <span className="hidden dark:inline-flex">
            <BrandLogo size={22} variant="dark" />
          </span>
          <div className="flex items-center gap-2">
            <ThemeToggle variant="auto" compact />
            <LanguageToggle variant="light" compact className="dark:hidden" />
            <LanguageToggle variant="dark" compact className="hidden dark:inline-flex" />
          </div>
        </div>
        <p className="font-mono text-xs font-semibold text-[#4b5563] dark:text-white/60">{t.code}</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0f1115] dark:text-white">
          {t.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#374151] dark:text-white/75">{t.description}</p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:gap-3">
          <Link
            href="/studio"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0f1115] px-4 py-2 text-sm font-semibold text-white transition-transform hover:bg-[#1f2937] active:scale-[0.98] dark:bg-white dark:text-[#090b10] dark:hover:bg-white/90 sm:min-h-[40px] sm:rounded-lg sm:text-xs"
          >
            {t.backToStudio}
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#0f1115]/18 px-4 py-2 text-sm font-semibold text-[#0f1115] transition-transform hover:bg-[#f5f6f8] active:scale-[0.98] dark:border-white/18 dark:text-white dark:hover:bg-white/10 sm:min-h-[40px] sm:rounded-lg sm:text-xs"
          >
            {t.signIn}
          </Link>
        </div>
      </div>
    </main>
  );
}