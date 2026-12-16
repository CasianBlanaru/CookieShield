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
        <div className="mt-6 flex gap-3">
          <Link
            href="/studio"
            className="min-h-[40px] inline-flex items-center rounded-lg bg-[#0f1115] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f2937] dark:bg-white dark:text-[#090b10] dark:hover:bg-white/90"
          >
            {t.backToStudio}
          </Link>
          <Link
            href="/login"
            className="min-h-[40px] inline-flex items-center rounded-lg border border-[#0f1115]/18 px-4 py-2 text-xs font-semibold text-[#0f1115] hover:bg-[#f5f6f8] dark:border-white/18 dark:text-white dark:hover:bg-white/10"
          >
            {t.signIn}
          </Link>
        </div>
      </div>
    </main>
  );
}