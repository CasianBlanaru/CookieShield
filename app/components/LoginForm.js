'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function LoginForm({ onLogin, error }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onLogin(email, password);
    } catch {
      // Handled in parent
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('admin@example.com');
    setPassword('password');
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

        <div className="max-w-md space-y-6">
          <h2 className="font-display text-4xl font-semibold leading-[1.15] tracking-tight text-balance">
            Privacy consent engineered for clarity.
          </h2>
          <p className="text-[15px] leading-relaxed text-white/65">
            Design, localize, and preview GDPR/DSGVO cookie banners in real time—then deploy a single lightweight configuration snippet across every domain.
          </p>

          {/* Subtle Consent Motif Card */}
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-5">
            <div className="flex items-center justify-between text-xs text-white/50">
              <span>Preview</span>
              <span className="font-mono">DE · EN · FR</span>
            </div>
            <p className="mt-3 text-sm font-medium text-white">We value your privacy</p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">
              Choose which cookie categories you allow. You can update your consent preferences at any time.
            </p>
            <div className="mt-4 flex gap-2">
              <span className="rounded-md bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0f1115]">
                Accept All
              </span>
              <span className="rounded-md border border-white/20 px-3 py-1.5 text-[11px] font-medium text-white/80">
                Preferences
              </span>
            </div>
          </div>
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
            Sign in
          </h1>
          <p className="mt-1.5 text-sm text-[#525866]">
            Access your saved banner configurations and cloud sync.
          </p>

          {error && (
            <div className="mt-6 rounded-lg border border-[#dc2626]/20 bg-[#fef2f2] px-4 py-3 text-xs font-medium text-[#b91c1c]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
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
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#0f1115]/14 bg-white px-3.5 py-2.5 text-sm text-[#0f1115] placeholder:text-[#7b8291] transition-colors focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/12"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-[#0f1115] py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#232730] active:scale-[0.99] disabled:opacity-60"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[#0f1115]/8 pt-5 text-xs">
            <span className="font-mono text-[#7b8291]">admin@example.com / password</span>
            <button
              type="button"
              onClick={fillDemo}
              className="font-medium text-[#2563eb] transition-colors hover:text-[#1d4ed8]"
            >
              Use demo
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[#525866]">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-semibold text-[#0f1115] underline underline-offset-2">
              Create account
            </Link>
          </p>
        </div>

        <div className="text-xs text-[#7b8291]">© CookieShield</div>
      </div>
    </div>
  );
}