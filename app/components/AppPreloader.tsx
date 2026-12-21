'use client';

import { useEffect, useState } from 'react';

interface AppPreloaderProps {
  active?: boolean;
  variant?: 'bar' | 'splash';
}

const SESSION_KEY = 'cs_preloader_seen';

/**
 * Premium architectural preloader for PixelCoda Shield.
 * - `variant="splash"`: full-viewport light/dark-aware Shield entrance with SVG stroke draw,
 *   counter-rotating precision rings, staggered modular pixel illumination, and smooth exit lift.
 *   Plays once per browser session and honors prefers-reduced-motion.
 * - `variant="bar"`: sleek non-blocking top beam for live cloud sync / saving states.
 */
export default function AppPreloader({
  active = false,
  variant = 'bar',
}: AppPreloaderProps) {
  const [barVisible, setBarVisible] = useState(variant === 'bar');
  const [splashState, setSplashState] = useState<'hidden' | 'active' | 'exiting'>('hidden');
  const [progress, setProgress] = useState(0);

  // Top bar mode (used by CookieDashboard for non-blocking sync indicator)
  useEffect(() => {
    if (variant !== 'bar') return;
    const timer = setTimeout(() => setBarVisible(false), 450);
    return () => clearTimeout(timer);
  }, [variant]);

  // Premium full-viewport splash preloader (runs once per session)
  useEffect(() => {
    if (variant !== 'splash') return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    setSplashState('active');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (prefersReduced) {
      setProgress(100);
      const t = setTimeout(() => {
        try {
          window.sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore
        }
        document.body.style.overflow = prevOverflow;
        setSplashState('hidden');
      }, 220);
      return () => {
        document.body.style.overflow = prevOverflow;
        clearTimeout(t);
      };
    }

    const duration = 920;
    const start = performance.now();
    let rafId = 0;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const tick = (now: number) => {
      const elapsed = now - start;
      const linear = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - linear, 3);
      setProgress(Math.round(eased * 100));

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        exitTimer = setTimeout(() => {
          try {
            window.sessionStorage.setItem(SESSION_KEY, '1');
          } catch {
            // ignore
          }
          document.body.style.overflow = prevOverflow;
          setSplashState('exiting');
          hideTimer = setTimeout(() => {
            setSplashState('hidden');
          }, 440);
        }, 90);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      if (exitTimer) clearTimeout(exitTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [variant]);

  if (variant === 'bar') {
    if (!barVisible && !active) return null;
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden bg-[#1d4ed8]/10"
      >
        <div className="cs-preloader-bar h-full w-1/3 bg-gradient-to-r from-transparent via-[#60a5fa] to-[#1d4ed8] shadow-[0_0_12px_rgba(96,165,250,0.85)]" />
      </div>
    );
  }

  if (splashState === 'hidden') return null;

  const isExiting = splashState === 'exiting';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="PixelCoda Shield"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-[#f5f6f8] text-[#0f1115] dark:bg-[#090b10] dark:text-white ${
        isExiting ? 'cs-preloader-exit pointer-events-none' : ''
      }`}
    >
      {/* Top luminous progress beam */}
      <div className="absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-[#0f1115]/[0.06] dark:bg-white/[0.08]">
        <div
          className="h-full w-full origin-left bg-gradient-to-r from-[#1d4ed8] via-[#3b82f6] to-[#93c5fd] shadow-[0_0_14px_rgba(59,130,246,0.75)] transition-transform duration-75"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>

      {/* Subtle architectural dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-100"
        style={{
          backgroundImage: 'radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Soft cobalt ambient glow */}
      <div
        aria-hidden="true"
        className="cs-preloader-glow pointer-events-none absolute h-[340px] w-[340px] rounded-full blur-3xl sm:h-[420px] sm:w-[420px]"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.24) 0%, rgba(96, 165, 250, 0.08) 46%, transparent 72%)',
        }}
      />

      {/* Centered Shield emblem with precision counter-rotating rings */}
      <div className="relative flex flex-col items-center">
        <div className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
          {/* Outer subtle hairline ring */}
          <div className="cs-preloader-orbit absolute inset-0 rounded-full border border-dashed border-[#1d4ed8]/30 dark:border-[#60a5fa]/35" />
          {/* Inner reverse ring */}
          <div className="cs-preloader-orbit-reverse absolute inset-2.5 rounded-full border border-[#0f1115]/10 dark:border-white/12" />
          {/* Shield emblem surface */}
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-[#0f1115]/10 bg-white/90 shadow-[0_20px_50px_-18px_rgba(29,78,216,0.38)] backdrop-blur-xl dark:border-white/14 dark:bg-[#111520]/90 dark:shadow-[0_24px_60px_-16px_rgba(37,99,235,0.5)]">
            <svg
              width="44"
              height="44"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Shield base fill */}
              <path
                d="M16 2.2L4.5 6.8V14.8C4.5 22.1 9.4 27.9 16 30C22.6 27.9 27.5 22.1 27.5 14.8V6.8L16 2.2Z"
                fill="#141926"
              />
              {/* Cobalt facet */}
              <path
                d="M16 3.5L26.2 7.6V14.8C26.2 21.3 21.9 26.5 16 28.6V3.5Z"
                fill="#2563eb"
                fillOpacity="0.24"
              />
              {/* Animated stroke outline */}
              <path
                d="M16 2.2L4.5 6.8V14.8C4.5 22.1 9.4 27.9 16 30C22.6 27.9 27.5 22.1 27.5 14.8V6.8L16 2.2Z"
                stroke="#60a5fa"
                strokeWidth="1.5"
                strokeLinejoin="round"
                className="cs-shield-draw"
              />
              {/* Staggered modular PixelCoda grid core */}
              <rect x="9.5" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#ffffff" className="cs-pixel-pop" style={{ animationDelay: '160ms' }} />
              <rect x="14.1" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#60a5fa" className="cs-pixel-pop" style={{ animationDelay: '220ms' }} />
              <rect x="18.7" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#3b82f6" className="cs-pixel-pop" style={{ animationDelay: '280ms' }} />
              <rect x="9.5" y="14.1" width="3.8" height="3.8" rx="0.9" fill="#93c5fd" className="cs-pixel-pop" style={{ animationDelay: '340ms' }} />
              <rect x="14.1" y="14.1" width="3.8" height="3.8" rx="0.9" fill="#ffffff" className="cs-pixel-pop" style={{ animationDelay: '400ms' }} />
              {/* Shield verification checkmark */}
              <path
                d="M15.6 19.6L17.6 21.6L22.2 16.5"
                stroke="#60a5fa"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="cs-check-draw"
              />
            </svg>
          </div>
        </div>

        {/* Brand wordmark */}
        <div className="mt-7 flex flex-col items-center gap-1.5 text-center">
          <span className="font-display text-2xl font-bold tracking-tight text-[#0f1115] dark:text-white">
            PixelCoda <span className="text-[#1d4ed8] dark:text-[#60a5fa]">Shield</span>
          </span>
          <span className="text-[13px] font-medium text-[#4b5563] dark:text-white/55">
            Consent Studio
          </span>
        </div>

        {/* Precision horizontal progress bar + tabular percentage */}
        <div className="mt-8 flex w-56 flex-col items-center gap-2.5 sm:w-64">
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#0f1115]/10 dark:bg-white/12">
            <div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#1d4ed8] via-[#3b82f6] to-[#60a5fa] transition-transform duration-75"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <span className="font-mono text-xs font-medium tracking-[0.14em] text-[#4b5563] tabular-nums dark:text-white/55">
            {String(progress).padStart(2, '0')}%
          </span>
        </div>
      </div>
    </div>
  );
}
