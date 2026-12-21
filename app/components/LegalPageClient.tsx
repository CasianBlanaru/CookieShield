'use client';

import Link from 'next/link';
import BrandLogo from './BrandLogo';
import { LanguageToggle, useLanguage } from './LanguageProvider';
import { ThemeToggle } from './ThemeProvider';
import { getTranslations } from '../lib/i18n';

interface LegalPageClientProps {
  page: 'impressum' | 'datenschutz';
}

export default function LegalPageClient({ page }: LegalPageClientProps) {
  const { lang } = useLanguage();
  const tAll = getTranslations(lang);
  const common = tAll.common;
  const imp = tAll.impressum;
  const ds = tAll.datenschutz;

  const contentId = page === 'impressum' ? 'impressum-content' : 'datenschutz-content';

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f5f6f8] text-[#0f1115] dark:bg-[#090b10] dark:text-white">
      <a href={`#${contentId}`} className="skip-link">
        {common.skipToMain}
      </a>

      <header className="pointer-events-none relative z-40 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:sticky sm:top-4 sm:px-4 sm:pt-4">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2.5 sm:flex-nowrap sm:gap-3">
          <Link
            href="/"
            aria-label="PixelCoda Shield"
            className="pointer-events-auto order-1 inline-flex h-11 items-center rounded-full border border-[#0f1115]/12 bg-white/90 px-3.5 text-[#0f1115] shadow-md backdrop-blur-xl whitespace-nowrap shrink-0 dark:border-white/15 dark:bg-[#121622]/90 dark:text-white sm:h-12 sm:px-5"
          >
            <span className="inline-flex dark:hidden">
              <BrandLogo size={20} variant="light" wordmarkClassName="font-display text-[14px] sm:text-[15px] font-bold tracking-tight" />
            </span>
            <span className="hidden dark:inline-flex">
              <BrandLogo size={20} variant="dark" wordmarkClassName="font-display text-[14px] sm:text-[15px] font-bold tracking-tight" />
            </span>
          </Link>
          <nav
            aria-label={common.legalNavLabel}
            className="pointer-events-auto order-3 flex w-full h-12 items-center justify-between gap-1 rounded-full border border-[#0f1115]/12 bg-white/90 p-1 text-xs font-semibold text-[#374151] shadow-md backdrop-blur-xl dark:border-white/15 dark:bg-[#121622]/90 dark:text-white/80 sm:order-2 sm:inline-flex sm:w-auto sm:h-12 sm:p-1.5 sm:text-[13px]"
          >
            <Link
              href="/studio"
              className="flex min-h-[40px] flex-1 items-center justify-center rounded-full px-3 py-2 text-center transition-transform active:scale-[0.97] hover:bg-[#0f1115]/5 hover:text-[#0f1115] dark:hover:bg-white/10 dark:hover:text-white whitespace-nowrap sm:flex-initial sm:min-h-0 sm:px-4 sm:py-2"
            >
              {common.studio}
            </Link>
            <Link
              href="/impressum"
              aria-current={page === 'impressum' ? 'page' : undefined}
              className={`flex min-h-[40px] flex-1 items-center justify-center rounded-full px-3 py-2 text-center transition-transform active:scale-[0.97] whitespace-nowrap sm:flex-initial sm:min-h-0 sm:px-4 sm:py-2 ${
                page === 'impressum'
                  ? 'bg-[#0f1115] text-white dark:bg-white dark:text-[#090b10]'
                  : 'hover:bg-[#0f1115]/5 hover:text-[#0f1115] dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              {common.imprint}
            </Link>
            <Link
              href="/datenschutz"
              aria-current={page === 'datenschutz' ? 'page' : undefined}
              className={`flex min-h-[40px] flex-1 items-center justify-center rounded-full px-3 py-2 text-center transition-transform active:scale-[0.97] whitespace-nowrap sm:flex-initial sm:min-h-0 sm:px-4 sm:py-2 ${
                page === 'datenschutz'
                  ? 'bg-[#0f1115] text-white dark:bg-white dark:text-[#090b10]'
                  : 'hover:bg-[#0f1115]/5 hover:text-[#0f1115] dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              {common.privacy}
            </Link>
          </nav>
          <div className="pointer-events-auto order-2 flex items-center gap-1.5 shrink-0 sm:order-3 sm:gap-2">
            <ThemeToggle variant="auto" compact className="shadow-md" />
            <LanguageToggle variant="light" compact className="shadow-md dark:hidden" />
            <LanguageToggle variant="dark" compact className="hidden shadow-md dark:inline-flex" />
            <Link
              href="/studio"
              className="hidden md:inline-flex h-12 items-center rounded-full bg-[#0f1115] px-5 text-[13px] font-bold text-white shadow-md hover:bg-[#1f2937] dark:bg-white dark:text-[#090b10] dark:hover:bg-white/90 whitespace-nowrap"
            >
              {common.goToStudio}
            </Link>
          </div>
        </div>
      </header>

      <main id={contentId} className="mx-auto max-w-4xl px-4 pt-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-[#0f1115]/10 bg-white p-5 dark:border-white/12 dark:bg-[#121622] sm:p-12">
          {page === 'impressum' ? (
            <>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1115] dark:text-white sm:text-4xl lg:text-5xl">
                {imp.title}
              </h1>
              <p className="mt-3 text-sm text-[#4b5563] dark:text-white/65 sm:text-base">{imp.subtitle}</p>

              <div className="mt-6 space-y-6 border-t border-[#0f1115]/10 pt-6 text-[15px] leading-relaxed text-[#1f2937] dark:border-white/10 dark:text-white/85 sm:mt-8 sm:space-y-8 sm:pt-8 sm:text-[17px]">
                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {imp.providerHeading}
                  </h2>
                  <p className="mt-2">
                    <strong>Casian Blanaru</strong>
                    <br />
                    {imp.providerLine2}
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {imp.contactHeading}
                  </h2>
                  <p className="mt-2">
                    {imp.emailLabel}{' '}
                    <a
                      href="mailto:casian@me.com"
                      className="font-medium text-[#1d4ed8] underline underline-offset-2 dark:text-[#93c5fd]"
                    >
                      casian@me.com
                    </a>
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {imp.editorialHeading}
                  </h2>
                  <p className="mt-2">{imp.editorialText}</p>
                </section>

                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {imp.a11yHeading}
                  </h2>
                  <p className="mt-2">{imp.a11yText}</p>
                </section>

                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {imp.liabilityHeading}
                  </h2>
                  <p className="mt-2">{imp.liabilityText}</p>
                </section>
              </div>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1115] dark:text-white sm:text-4xl lg:text-5xl">
                {ds.title}
              </h1>
              <p className="mt-3 text-sm text-[#4b5563] dark:text-white/65 sm:text-base">{ds.subtitle}</p>

              <div className="mt-6 space-y-6 border-t border-[#0f1115]/10 pt-6 text-[15px] leading-relaxed text-[#1f2937] dark:border-white/10 dark:text-white/85 sm:mt-8 sm:space-y-8 sm:pt-8 sm:text-[17px]">
                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {ds.s1Heading}
                  </h2>
                  <p className="mt-2">
                    {ds.s1TextBefore}{' '}
                    <strong>Casian Blanaru</strong> ({imp.providerLine2}){ds.s1Contact}{' '}
                    <a
                      href="mailto:casian@me.com"
                      className="font-medium text-[#1d4ed8] underline underline-offset-2 dark:text-[#93c5fd]"
                    >
                      casian@me.com
                    </a>
                    .
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {ds.s2Heading}
                  </h2>
                  <p className="mt-2">
                    {ds.s2TextBefore}{' '}
                    <span className="font-mono text-[15px]">localStorage</span>{' '}
                    {ds.s2TextAfter}
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {ds.s3Heading}
                  </h2>
                  <p className="mt-2">{ds.s3Text}</p>
                </section>

                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {ds.s4Heading}
                  </h2>
                  <p className="mt-2">{ds.s4Text}</p>
                </section>

                <section>
                  <h2 className="font-display text-xl font-semibold text-[#0f1115] dark:text-white sm:text-2xl">
                    {ds.s5Heading}
                  </h2>
                  <ul className="mt-2 list-disc space-y-2 pl-5">
                    {ds.rights.map((right) => (
                      <li key={right}>{right}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
