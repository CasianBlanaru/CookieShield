'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import BrandLogo from './BrandLogo';
import { LanguageToggle, useLanguage } from './LanguageProvider';
import { ThemeToggle } from './ThemeProvider';
import { getTranslations } from '../lib/i18n';

export default function RegisterForm({ onRegister, onGoogleLogin, error }) {
  const { lang } = useLanguage();
  const tAll = getTranslations(lang);
  const common = tAll.common;
  const t = tAll.auth.register;
  const errT = tAll.auth.errors;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [localError, setLocalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const activeError = localError || error;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setLocalError(errT.missingName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError(errT.invalidEmail);
      return;
    }
    if (!password || password.length < 6) {
      setLocalError(errT.weakPassword);
      return;
    }
    if (password !== passwordConfirmation) {
      setLocalError(errT.passwordMismatch);
      return;
    }
    setIsLoading(true);
    try {
      await onRegister(trimmedName, trimmedEmail, password, passwordConfirmation);
    } catch {
      // Handled in parent
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLocalError('');
    setIsLoading(true);
    try {
      await onGoogleLogin();
    } catch {
      // Handled in parent
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden flex-col justify-between bg-[#0f1115] p-12 text-white lg:flex lg:border-r lg:border-white/10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="cs-stripe-orb-a absolute -top-24 -left-16 h-[340px] w-[380px] rounded-full blur-3xl will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(37, 99, 235, 0.24) 0%, rgba(56, 189, 248, 0.06) 50%, transparent 74%)',
            }}
          />
          <div
            className="cs-stripe-orb-b absolute -bottom-24 right-[-10%] h-[320px] w-[360px] rounded-full blur-3xl will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(99, 102, 241, 0.18) 0%, rgba(37, 99, 235, 0.06) 50%, transparent 74%)',
            }}
          />
        </div>

        <Link href="/" className="relative inline-flex items-center whitespace-nowrap">
          <BrandLogo size={24} variant="dark" wordmarkClassName="font-display text-lg font-bold tracking-tight" />
        </Link>

        <div className="relative max-w-md space-y-5">
          <h2 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-balance sm:text-[2.75rem]">
            {t.showcaseHeadline}
          </h2>
          <p className="text-base leading-relaxed text-white/80 sm:text-[17px]">
            {t.showcaseDesc}
          </p>
        </div>

        <div className="relative flex items-center justify-between text-[13px] text-white/65">
          <span>{common.copyrightLine}</span>
          <div className="flex gap-4">
            <Link href="/impressum" className="underline underline-offset-2 hover:text-white">
              {common.imprint}
            </Link>
            <Link href="/datenschutz" className="underline underline-offset-2 hover:text-white">
              {common.privacy}
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between bg-white px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[#0f1115] dark:bg-[#090b10] dark:text-white sm:px-12 sm:py-8 lg:px-16">
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <Link
            href="/studio"
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 text-sm font-semibold text-[#374151] transition-colors hover:text-[#0f1115] dark:text-white/75 dark:hover:text-white whitespace-nowrap"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
            <span>{common.backToStudio}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-[40px] sm:min-h-[34px] items-center rounded-full border border-[#0f1115]/15 px-3.5 text-xs font-semibold text-[#0f1115] transition-colors hover:bg-[#f5f6f8] dark:border-white/15 dark:text-white dark:hover:bg-white/10 whitespace-nowrap"
            >
              {t.switchLink}
            </Link>
            <ThemeToggle variant="auto" compact />
            <LanguageToggle variant="light" compact className="dark:hidden" />
            <LanguageToggle variant="dark" compact className="hidden dark:inline-flex" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-md py-6 sm:py-10">
          <div className="mb-6 lg:hidden">
            <Link href="/" className="inline-flex items-center whitespace-nowrap">
              <span className="inline-flex dark:hidden">
                <BrandLogo size={26} variant="light" wordmarkClassName="font-display text-lg font-bold tracking-tight" />
              </span>
              <span className="hidden dark:inline-flex">
                <BrandLogo size={26} variant="dark" wordmarkClassName="font-display text-lg font-bold tracking-tight" />
              </span>
            </Link>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0f1115] dark:text-white">
            {t.title}
          </h1>
          <p className="mt-2 text-base text-[#374151] dark:text-white/70">
            {t.subtitle}
          </p>

          {activeError && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-[#b91c1c]/25 bg-[#fef2f2] px-4 py-3 text-sm font-medium leading-relaxed text-[#991b1b] dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200"
            >
              {activeError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogle}
            disabled={isLoading}
            aria-busy={isLoading}
            className="mt-6 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#0f1115]/20 bg-white px-4 py-3 text-[15px] font-semibold text-[#0f1115] transition-all hover:bg-[#f5f6f8] active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 dark:border-white/18 dark:bg-[#121622] dark:text-white dark:hover:bg-[#1a2030]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            <span>{t.googleBtn}</span>
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-[#4b5563] dark:text-white/55">
            <div className="h-px flex-1 bg-[#0f1115]/12 dark:bg-white/12" />
            <span>{t.divider}</span>
            <div className="h-px flex-1 bg-[#0f1115]/12 dark:bg-white/12" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-[13px] font-semibold text-[#374151] dark:text-white/85">
                {t.nameLabel}
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (localError) setLocalError('');
                }}
                required
                autoComplete="name"
                placeholder={t.namePlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-[#0f1115]/18 bg-white px-3.5 py-2.5 text-base text-[#0f1115] placeholder:text-[#4b5563] focus:border-[#1d4ed8] focus:outline-none dark:border-white/15 dark:bg-[#121622] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#60a5fa] sm:text-[15px]"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-[#374151] dark:text-white/85">
                {t.emailLabel}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (localError) setLocalError('');
                }}
                required
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-[#0f1115]/18 bg-white px-3.5 py-2.5 text-base text-[#0f1115] placeholder:text-[#4b5563] focus:border-[#1d4ed8] focus:outline-none dark:border-white/15 dark:bg-[#121622] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#60a5fa] sm:text-[15px]"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13px] font-semibold text-[#374151] dark:text-white/85">
                {t.passwordLabel}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (localError) setLocalError('');
                }}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder={t.passwordPlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-[#0f1115]/18 bg-white px-3.5 py-2.5 text-base text-[#0f1115] placeholder:text-[#4b5563] focus:border-[#1d4ed8] focus:outline-none dark:border-white/15 dark:bg-[#121622] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#60a5fa] sm:text-[15px]"
              />
            </div>

            <div>
              <label
                htmlFor="passwordConfirmation"
                className="mb-1.5 block text-[13px] font-semibold text-[#374151] dark:text-white/85"
              >
                {t.confirmPasswordLabel}
              </label>
              <input
                id="passwordConfirmation"
                type="password"
                value={passwordConfirmation}
                onChange={(e) => {
                  setPasswordConfirmation(e.target.value);
                  if (localError) setLocalError('');
                }}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder={t.confirmPasswordPlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-[#0f1115]/18 bg-white px-3.5 py-2.5 text-base text-[#0f1115] placeholder:text-[#4b5563] focus:border-[#1d4ed8] focus:outline-none dark:border-white/15 dark:bg-[#121622] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#60a5fa] sm:text-[15px]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="mt-2 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0f1115] py-3 text-[15px] font-semibold text-white transition-all hover:bg-[#1f2937] active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 dark:bg-white dark:text-[#090b10] dark:hover:bg-white/90"
            >
              {isLoading && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white dark:border-[#090b10]/30 dark:border-t-[#090b10]"
                />
              )}
              <span>{isLoading ? t.submittingBtn : t.submitBtn}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#374151] dark:text-white/70">
            {t.switchPrompt}{' '}
            <Link href="/login" className="font-semibold text-[#0f1115] underline underline-offset-2 hover:text-[#1d4ed8] dark:text-white dark:hover:text-[#93c5fd]">
              {t.switchLink}
            </Link>
          </p>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 text-[13px] text-[#4b5563] dark:text-white/55 sm:flex-row sm:items-center">
          <span>© {common.copyrightLine}</span>
          <div className="flex gap-5 lg:hidden">
            <Link href="/impressum" className="inline-flex min-h-[44px] items-center underline">
              {common.imprint}
            </Link>
            <Link href="/datenschutz" className="inline-flex min-h-[44px] items-center underline">
              {common.privacy}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}