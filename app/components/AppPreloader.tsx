'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface AppPreloaderProps {
  active?: boolean;
  variant?: 'bar' | 'splash';
}

const PIXEL_BLOCKS = [
  { x: 9.5, y: 9.5, fill: '#ffffff', delay: 0.24 },
  { x: 14.1, y: 9.5, fill: '#60a5fa', delay: 0.3 },
  { x: 18.7, y: 9.5, fill: '#3b82f6', delay: 0.36 },
  { x: 9.5, y: 14.1, fill: '#93c5fd', delay: 0.42 },
  { x: 14.1, y: 14.1, fill: '#ffffff', delay: 0.48 },
  { x: 9.5, y: 18.7, fill: 'rgba(255,255,255,0.88)', delay: 0.54 },
];

const SESSION_KEY = 'cs_preloader_seen';

/**
 * Premium architectural preloader for PixelCoda Shield.
 * - `variant="splash"`: cinematic full-screen launch sequence (plays once per session).
 * - `variant="bar"`: sleek non-blocking top beam for live cloud sync / saving states.
 */
export default function AppPreloader({
  active = false,
  variant = 'bar',
}: AppPreloaderProps) {
  const [barVisible, setBarVisible] = useState(variant === 'bar');
  const [showSplash, setShowSplash] = useState(variant === 'splash');
  const [progress, setProgress] = useState(0);

  // Top bar mode (used by CookieDashboard for non-blocking sync indicator)
  useEffect(() => {
    if (variant !== 'bar') return;
    const timer = setTimeout(() => setBarVisible(false), 450);
    return () => clearTimeout(timer);
  }, [variant]);

  // Splash preloader mode
  useEffect(() => {
    if (variant !== 'splash') return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
        setShowSplash(false);
        return;
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      const t = setTimeout(() => {
        try {
          window.sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore
        }
        setShowSplash(false);
      }, 180);
      return () => clearTimeout(t);
    }

    const duration = 1250;
    const start = performance.now();
    let rafId = 0;
    let closeTimer: ReturnType<typeof setTimeout> | undefined;

    const tick = (now: number) => {
      const elapsed = now - start;
      const linear = Math.min(elapsed / duration, 1);
      // Smooth ease-out cubic curve
      const eased = 1 - Math.pow(1 - linear, 3);
      setProgress(Math.round(eased * 100));

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        closeTimer = setTimeout(() => {
          try {
            window.sessionStorage.setItem(SESSION_KEY, '1');
          } catch {
            // ignore
          }
          setShowSplash(false);
        }, 260);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (closeTimer) clearTimeout(closeTimer);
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

  return (
    <AnimatePresence>
      {showSplash && (
        <motion.div
          key="cs-premium-splash"
          role="status"
          aria-live="polite"
          aria-label="Loading PixelCoda Shield"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.03,
            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-[#07090e] text-white"
        >
          {/* Subtle architectural dot grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px)',
              backgroundSize: '26px 26px',
            }}
          />

          {/* Ambient radial cobalt glow */}
          <div
            aria-hidden="true"
            className="cs-preloader-glow pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.22)_0%,rgba(29,78,216,0.06)_45%,transparent_72%)] blur-2xl"
          />

          {/* Emblem + orbital rings */}
          <div className="relative flex h-36 w-36 items-center justify-center">
            {/* Outer dashed orbital ring */}
            <svg
              aria-hidden="true"
              viewBox="0 0 144 144"
              className="cs-preloader-orbit absolute inset-0 h-full w-full"
            >
              <circle
                cx="72"
                cy="72"
                r="66"
                fill="none"
                stroke="rgba(96,165,250,0.18)"
                strokeWidth="1"
                strokeDasharray="6 10"
              />
              <circle cx="72" cy="6" r="2" fill="#60a5fa" />
            </svg>

            {/* Inner hairline orbital ring */}
            <svg
              aria-hidden="true"
              viewBox="0 0 144 144"
              className="cs-preloader-orbit-reverse absolute inset-0 h-full w-full"
            >
              <circle
                cx="72"
                cy="72"
                r="52"
                fill="none"
                stroke="rgba(255,255,255,0.09)"
                strokeWidth="1"
                strokeDasharray="24 44"
              />
            </svg>

            {/* Frosted emblem housing */}
            <motion.div
              initial={{ opacity: 0, scale: 0.84 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-white/12 bg-[#0d1220]/90 shadow-[0_20px_50px_-12px_rgba(37,99,235,0.45)] backdrop-blur-xl"
            >
              <svg
                width="44"
                height="44"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                {/* Drawn shield contour */}
                <motion.path
                  d="M16 2.2L4.5 6.8V14.8C4.5 22.1 9.4 27.9 16 30C22.6 27.9 27.5 22.1 27.5 14.8V6.8L16 2.2Z"
                  fill="#141926"
                  stroke="#60a5fa"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, fillOpacity: 0 }}
                  animate={{ pathLength: 1, fillOpacity: 1 }}
                  transition={{
                    pathLength: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
                    fillOpacity: { duration: 0.4, delay: 0.25 },
                  }}
                />
                {/* Right cobalt facet */}
                <motion.path
                  d="M16 3.5L26.2 7.6V14.8C26.2 21.3 21.9 26.5 16 28.6V3.5Z"
                  fill="#2563eb"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.24 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                />
                {/* Modular pixel grid core */}
                {PIXEL_BLOCKS.map((block) => (
                  <motion.rect
                    key={`${block.x}-${block.y}`}
                    x={block.x}
                    y={block.y}
                    width="3.8"
                    height="3.8"
                    rx="0.9"
                    fill={block.fill}
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.32,
                      delay: block.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      transformOrigin: `${block.x + 1.9}px ${block.y + 1.9}px`,
                    }}
                  />
                ))}
                {/* Animated verification checkmark */}
                <motion.path
                  d="M15.6 19.6L17.6 21.6L22.2 16.5"
                  stroke="#60a5fa"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    pathLength: { duration: 0.4, delay: 0.68, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.15, delay: 0.68 },
                  }}
                />
              </svg>
            </motion.div>
          </div>

          {/* Wordmark */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 flex flex-col items-center text-center"
          >
            <div className="font-display text-[22px] font-bold tracking-tight text-white">
              PixelCoda <span className="text-[#60a5fa]">Shield</span>
            </div>

            {/* Precision hairline progress bar */}
            <div className="mt-6 h-[2px] w-52 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#1d4ed8] via-[#60a5fa] to-white shadow-[0_0_12px_rgba(96,165,250,0.9)]"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Tabular monospace counter */}
            <div className="mt-3 flex w-52 items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
              <span>BITV 2.0 · GDPR</span>
              <span className="tabular-nums text-white/90">
                {String(progress).padStart(2, '0')}%
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
