'use client';

import { useState } from 'react';
import Link from 'next/link';
import { register } from '../lib/api';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function RegisterForm({ onRegistrationSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (password !== passwordConfirmation) {
        throw new Error('Passwords do not match.');
      }

      await register(name, email, password, passwordConfirmation);
      if (onRegistrationSuccess) {
        onRegistrationSuccess();
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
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
          <span className="font-display text-base font-bold tracking-tight">CookieShield</span>
        </Link>

        <div className="max-w-md space-y-5">
          <h2 className="font-display text-4xl font-semibold leading-[1.15] tracking-tight text-balance">
            Built for teams that care about craft and compliance.
          </h2>
          <p className="text-[15px] leading-relaxed text-white/65">
            Create your workspace to sync cookie banner themes, localized German/English/French texts, and retention rules across projects.
          </p>
        </div>

        <p className="text-xs text-white/40">CookieShield · GDPR & DSGVO Consent Studio</p>
      </div>

      {/* Right Crisp Form Panel */}
      <div className="flex flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525866] transition-colors hover:text-[#0f1115]"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>Back to Studio</span>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-sm py-12">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f1115]">
            Create account
          </h1>
          <p className="mt-1.5 text-sm text-[#525866]">
            Start managing your consent configurations with cloud sync.
          </p>

          {error && (
            <div className="mt-6 rounded-lg border border-[#dc2626]/20 bg-[#fef2f2] px-4 py-3 text-xs font-medium text-[#b91c1c]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-[#525866]">
                Full name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Alex Morgan"
                className="w-full rounded-lg border border-[#0f1115]/14 bg-white px-3.5 py-2.5 text-sm text-[#0f1115] placeholder:text-[#7b8291] transition-colors focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/12"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-[#525866]">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@company.com"
                className="w-full rounded-lg border border-[#0f1115]/14 bg-white px-3.5 py-2.5 text-sm text-[#0f1115] placeholder:text-[#7b8291] transition-colors focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/12"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-[#525866]">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-[#0f1115]/14 bg-white px-3.5 py-2.5 text-sm text-[#0f1115] placeholder:text-[#7b8291] transition-colors focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/12"
              />
            </div>

            <div>
              <label
                htmlFor="passwordConfirmation"
                className="mb-1.5 block text-xs font-medium text-[#525866]"
              >
                Confirm password
              </label>
              <input
                id="passwordConfirmation"
                type="password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
                minLength={8}
                placeholder="Repeat password"
                className="w-full rounded-lg border border-[#0f1115]/14 bg-white px-3.5 py-2.5 text-sm text-[#0f1115] placeholder:text-[#7b8291] transition-colors focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/12"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full rounded-lg bg-[#0f1115] py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#232730] active:scale-[0.99] disabled:opacity-60"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#525866]">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-[#0f1115] underline underline-offset-2">
              Sign in
            </Link>
          </p>
        </div>

        <div className="text-xs text-[#7b8291]">© CookieShield</div>
      </div>
    </div>
  );
}