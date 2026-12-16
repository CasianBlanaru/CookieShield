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
    <div className="min-h-screen bg-[#f5f6f8] text-[#0f1115] dark:bg-[#090b10] dark:text-white">
      <a href={`#${contentId}`} className="skip-link">
        {common.skipToMain}
      </a>

      <header className="pointer-events-none sticky top-3 z-40 px-3 pt-3 sm:top-4 sm:px-4 sm:pt-4">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 sm:gap-3">
          <Link
            href="/"
            className="pointer-events-auto inline-flex h-11 items-center rounded-full border border-[#0f1115]/12 bg-white/90 px-3.5 text-[#0f1115] shadow-md backdrop-blur-xl whitespace-nowrap dark:border-white/15 dark:bg-[#121622]/90 dark:text-white sm:h-12 sm:px-5"
          >
            <span className="inline-flex dark:hidden">
              <BrandLogo size={20} variant="light" />
            </span>
            <span className="hidden dark:inline-flex">
              <BrandLogo size={20} variant="dark" />
            </span>
          </Link>
          <nav
            aria-label={common.legalNavLabel}
            className="pointer-events-auto inline-flex h-11 items-center gap-1 rounded-full border border-[#0f1115]/12 bg-white/90 p-1 text-xs font-semibold text-[#374151] shadow-md backdrop-blur-xl dark:border-white/15 dark:bg-[#121622]/90 dark:text-white/80 sm:h-12 sm:p-1.5 sm:text-[13px]"
          >
            <Link
              href="/studio"
              className="rounded-full px-3 py-1.5 hover:bg-[#0f1115]/5 hover:text-[#0f1115] dark:hover:bg-white/10 dark:hover:text-white whitespace-nowrap sm:px-4 sm:py-2"
            >
              {common.studio}
            </Link>
            <Link
              href="/impressum"
              aria-current={page === 'impressum' ? 'page' : undefined}
              className={`rounded-full px-3 py-1.5 whitespace-nowrap sm:px-4 sm:py-2 ${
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
              className={`rounded-full px-3 py-1.5 whitespace-nowrap sm:px-4 sm:py-2 ${
                page === 'datenschutz'
                  ? 'bg-[#0f1115] text-white dark:bg-white dark:text-[#090b10]'
                  : 'hover:bg-[#0f1115]/5 hover:text-[#0f1115] dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              {common.privacy}
            </Link>
          </nav>
          <div className="pointer-events-auto flex items-center gap-2">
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

      <main id={contentId} className="mx-auto max-w-4xl px-6 py-14">
        <div className="rounded-2xl border border-[#0f1115]/10 bg-white p-8 dark:border-white/12 dark:bg-[#121622] sm:p-12">
          {page === 'impressum' ? (
            <>
              <h1 className="font-display text-4xl font-bold tracking-tight text-[#0f1115] dark:text-white sm:text-5xl">
                {imp.title}
              </h1>
              <p className="mt-3 text-base text-[#4b5563] dark:text-white/65">{imp.subtitle}</p>

              <div className="mt-8 space-y-8 border-t border-[#0f1115]/10 pt-8 text-base leading-relaxed text-[#1f2937] dark:border-white/10 dark:text-white/85 sm:text-[17px]">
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
              <h1 className="font-display text-4xl font-bold tracking-tight text-[#0f1115] dark:text-white sm:text-5xl">
                {ds.title}
              </h1>
              <p className="mt-3 text-base text-[#4b5563] dark:text-white/65">{ds.subtitle}</p>

              <div className="mt-8 space-y-8 border-t border-[#0f1115]/10 pt-8 text-base leading-relaxed text-[#1f2937] dark:border-white/10 dark:text-white/85 sm:text-[17px]">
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
