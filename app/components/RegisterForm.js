'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function RegisterForm({ onRegister, onGoogleLogin, error }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onRegister(name, email, password, passwordConfirmation);
    } catch {
      // Handled in parent
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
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
      {/* Left Architectural Showcase Panel */}
      <div className="relative hidden flex-col justify-between bg-[#0f1115] p-12 text-white lg:flex">
        <Link href="/" className="inline-flex items-center gap-2.5 whitespace-nowrap">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2.5L4.5 5.8V11.4C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.4V5.8L12 2.5Z"
              fill="#ffffff"
            />
            <path
              d="M9.5 12L11.2 13.7L14.8 10.1"
              stroke="#0f1115"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight">CookieShield</span>
        </Link>

        <div className="max-w-md space-y-5">
          <h2 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-balance sm:text-[2.75rem]">
            Built for teams that care about craft and compliance.
          </h2>
          <p className="text-base leading-relaxed text-white/80 sm:text-[17px]">
            Create your multi-user workspace to save multiple domain configurations in Firestore and export self-hosted BITV 2.0 scripts.
          </p>
        </div>

        <div className="flex items-center justify-between text-[13px] text-white/65">
          <span>Casian Blanaru · CookieShield</span>
          <div className="flex gap-4">
            <Link href="/impressum" className="underline underline-offset-2 hover:text-white">
              Impressum
            </Link>
            <Link href="/datenschutz" className="underline underline-offset-2 hover:text-white">
              Datenschutz
            </Link>
          </div>
        </div>
      </div>

      {/* Right Crisp Form Panel */}
      <div className="flex flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            href="/studio"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#374151] transition-colors hover:text-[#0f1115]"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
            <span>Back to Studio</span>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md py-10">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0f1115]">
            Create account
          </h1>
          <p className="mt-2 text-base text-[#374151]">
            Start managing your consent configurations with Firestore sync.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-[#b91c1c]/25 bg-[#fef2f2] px-4 py-3 text-sm font-medium leading-relaxed text-[#991b1b]"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogle}
            disabled={isLoading}
            className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg border border-[#0f1115]/20 bg-white px-4 py-3 text-[15px] font-semibold text-[#0f1115] transition-colors hover:bg-[#f5f6f8] disabled:opacity-60"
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
            <span>Mit Google registrieren</span>
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-[#4b5563]">
            <div className="h-px flex-1 bg-[#0f1115]/12" />
            <span>oder mit E-Mail</span>
            <div className="h-px flex-1 bg-[#0f1115]/12" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-[13px] font-semibold text-[#374151]">
                Full name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                placeholder="Casian Blanaru"
                className="min-h-[46px] w-full rounded-lg border border-[#0f1115]/18 bg-white px-3.5 py-2.5 text-[15px] text-[#0f1115] placeholder:text-[#4b5563] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-[#374151]">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="min-h-[46px] w-full rounded-lg border border-[#0f1115]/18 bg-white px-3.5 py-2.5 text-[15px] text-[#0f1115] placeholder:text-[#4b5563] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13px] font-semibold text-[#374151]">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                className="min-h-[46px] w-full rounded-lg border border-[#0f1115]/18 bg-white px-3.5 py-2.5 text-[15px] text-[#0f1115] placeholder:text-[#4b5563] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="passwordConfirmation"
                className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
              >
                Confirm password
              </label>
              <input
                id="passwordConfirmation"
                type="password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Repeat password"
                className="min-h-[46px] w-full rounded-lg border border-[#0f1115]/18 bg-white px-3.5 py-2.5 text-[15px] text-[#0f1115] placeholder:text-[#4b5563] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 min-h-[48px] w-full rounded-lg bg-[#0f1115] py-3 text-[15px] font-semibold text-white transition-all hover:bg-[#1f2937] disabled:opacity-60"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#374151]">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-[#0f1115] underline underline-offset-2">
              Sign in
            </Link>
          </p>
        </div>

        <div className="flex items-center justify-between text-[13px] text-[#4b5563]">
          <span>© Casian Blanaru</span>
          <div className="flex gap-4 lg:hidden">
            <Link href="/impressum" className="underline">
              Impressum
            </Link>
            <Link href="/datenschutz" className="underline">
              Datenschutz
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}