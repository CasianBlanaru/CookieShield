'use client';

import { useEffect, useState } from 'react';

interface AppPreloaderProps {
  active?: boolean;
  variant?: 'bar' | 'splash';
}

const SESSION_KEY = 'cs_preloader_seen';

/**
 * Premium non-blocking architectural preloader for PixelCoda Shield.
 * - `variant="splash"`: sleek top luminous progress beam + floating glassmorphic Shield capsule
 *   that never blocks LCP or Speed Index, built with pure GPU-composited CSS/SVG (zero framer-motion).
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

  // Non-blocking premium floating splash capsule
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

    if (prefersReduced) {
      setProgress(100);
      const t = setTimeout(() => {
        try {
          window.sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore
        }
        setSplashState('hidden');
      }, 220);
      return () => clearTimeout(t);
    }

    const duration = 850;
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
        setSplashState('exiting');
        exitTimer = setTimeout(() => {
          try {
            window.sessionStorage.setItem(SESSION_KEY, '1');
          } catch {
            // ignore
          }
        }, 120);
        hideTimer = setTimeout(() => {
          setSplashState('hidden');
        }, 460);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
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
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[110] transition-opacity duration-400 ease-out ${
        isExiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top luminous progress beam */}
      <div className="h-[2.5px] w-full overflow-hidden bg-white/10">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#1d4ed8] via-[#60a5fa] to-white shadow-[0_0_12px_rgba(96,165,250,0.9)] transition-transform duration-75"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>

      {/* Compact floating glassmorphic Shield capsule (never blocks hero LCP) */}
      <div
        className={`fixed bottom-5 right-5 flex items-center gap-3 rounded-2xl border border-white/15 bg-[#0b0e16]/90 px-4 py-2.5 text-white shadow-[0_20px_50px_-12px_rgba(29,78,216,0.5)] backdrop-blur-xl transition-transform duration-400 ease-out ${
          isExiting ? 'translate-y-3 scale-95' : 'translate-y-0 scale-100'
        }`}
      >
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
          <div className="cs-preloader-orbit absolute inset-0 rounded-full border border-dashed border-[#60a5fa]/45" />
          <svg
            width="22"
            height="22"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M16 2.2L4.5 6.8V14.8C4.5 22.1 9.4 27.9 16 30C22.6 27.9 27.5 22.1 27.5 14.8V6.8L16 2.2Z"
              fill="#141926"
              stroke="#60a5fa"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <rect x="9.5" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#ffffff" />
            <rect x="14.1" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#60a5fa" />
            <rect x="18.7" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#3b82f6" />
            <rect x="9.5" y="14.1" width="3.8" height="3.8" rx="0.9" fill="#93c5fd" />
            <rect x="14.1" y="14.1" width="3.8" height="3.8" rx="0.9" fill="#ffffff" />
            <path
              d="M15.6 19.6L17.6 21.6L22.2 16.5"
              stroke="#60a5fa"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="font-display text-xs font-bold tracking-tight text-white">
            PixelCoda <span className="text-[#60a5fa]">Shield</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 tabular-nums">
            BITV 2.0 · {String(progress).padStart(2, '0')}%
          </span>
        </div>
      </div>
    </div>
  );
}
