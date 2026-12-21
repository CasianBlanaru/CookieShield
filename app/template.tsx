'use client';

import { useEffect, useState } from 'react';

let hasMountedInitialRoute = false;

/**
 * Animates every subsequent route entry with a crisp GPU-composited fade & lift,
 * then immediately clears the animation class so `position: fixed` headers,
 * bottom tab bars, and modals are never trapped inside a transformed containing block.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (!hasMountedInitialRoute) {
      hasMountedInitialRoute = true;
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    setShouldAnimate(true);
    const fallback = setTimeout(() => {
      setShouldAnimate(false);
    }, 440);

    return () => clearTimeout(fallback);
  }, []);

  return (
    <div
      className={shouldAnimate ? 'cs-page-enter' : undefined}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && shouldAnimate) setShouldAnimate(false);
      }}
    >
      {children}
    </div>
  );
}
