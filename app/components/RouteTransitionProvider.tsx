'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import BrandLogo from './BrandLogo';

/**
 * Forces every route navigation to start cleanly at the top of the page
 * (even when `scroll-behavior: smooth` is enabled on `html`) and renders
 * a sleek non-janky transition beam + glass veil on internal route changes.
 */
export default function RouteTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'entering' | 'leaving'>('idle');
  const [beamKey, setBeamKey] = useState(0);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  };

  // Scroll cleanly to the top on every route change and dismiss the transition veil
  useEffect(() => {
    const isInitial = prevPathRef.current === null;
    const pathChanged = !isInitial && prevPathRef.current !== pathname;
    prevPathRef.current = pathname;

    const scrollToTopInstant = () => {
      if (typeof window === 'undefined') return;
      if (window.location.hash) return;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    if (!isInitial && pathChanged) {
      scrollToTopInstant();
      const raf = requestAnimationFrame(() => {
        scrollToTopInstant();
      });

      clearTimers();
      setPhase('leaving');
      leaveTimerRef.current = setTimeout(() => {
        setPhase('idle');
      }, 280);

      return () => {
        cancelAnimationFrame(raf);
      };
    }

    if (isInitial) {
      if (typeof window !== 'undefined' && !window.location.hash) {
        scrollToTopInstant();
      }
    }
  }, [pathname]);

  // Intercept internal route clicks for immediate transition feedback
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;
      if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      clearTimers();
      setBeamKey((k) => k + 1);
      setPhase('entering');

      // Safety fallback so veil can never stay stuck if navigation cancels
      safetyTimerRef.current = setTimeout(() => {
        setPhase('leaving');
        leaveTimerRef.current = setTimeout(() => {
          setPhase('idle');
        }, 260);
      }, 1100);
    };

    document.addEventListener('click', handleClick, false);
    return () => {
      document.removeEventListener('click', handleClick, false);
      clearTimers();
    };
  }, []);

  const isVisible = phase !== 'idle';
  const isEntering = phase === 'entering';

  return (
    <>
      {children}

      {isVisible && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[105] transition-opacity duration-300 ease-out ${
            isEntering ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* Top luminous route progress beam */}
          <div className="fixed inset-x-0 top-0 h-[3px] overflow-hidden bg-[#1d4ed8]/10">
            <div
              key={beamKey}
              className="cs-route-beam h-full w-full bg-gradient-to-r from-[#1d4ed8] via-[#3b82f6] to-[#93c5fd] shadow-[0_0_12px_rgba(59,130,246,0.85)]"
            />
          </div>

          {/* Subtle frosted transition curtain with centered Shield mark */}
          <div className="fixed inset-0 flex items-center justify-center bg-[#f5f6f8]/72 backdrop-blur-md dark:bg-[#090b10]/72">
            <div
              className={`flex items-center gap-3 rounded-2xl border border-[#0f1115]/10 bg-white/92 px-5 py-3 shadow-[0_18px_45px_-16px_rgba(15,17,21,0.22)] transition-transform duration-300 ease-out dark:border-white/14 dark:bg-[#111520]/92 dark:shadow-[0_20px_50px_-14px_rgba(0,0,0,0.65)] ${
                isEntering ? 'scale-100 translate-y-0' : 'scale-95 -translate-y-2'
              }`}
            >
              <span className="inline-flex dark:hidden">
                <BrandLogo size={22} variant="light" />
              </span>
              <span className="hidden dark:inline-flex">
                <BrandLogo size={22} variant="dark" />
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
