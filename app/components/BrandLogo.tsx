import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'dark' | 'light';
  showWordmark?: boolean;
  wordmarkClassName?: string;
}

export default function BrandLogo({
  size = 24,
  variant = 'dark',
  showWordmark = true,
  wordmarkClassName = 'font-display text-[15px] font-bold tracking-tight',
}: BrandLogoProps) {
  const shieldFill = variant === 'dark' ? '#141926' : '#0f172a';
  const shieldStroke = variant === 'dark' ? 'rgba(147,197,253,0.45)' : 'rgba(15,23,42,0.22)';
  const accentColor = variant === 'dark' ? '#60a5fa' : '#1d4ed8';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer Architectural Shield Silhouette */}
        <path
          d="M16 2.2L4.5 6.8V14.8C4.5 22.1 9.4 27.9 16 30C22.6 27.9 27.5 22.1 27.5 14.8V6.8L16 2.2Z"
          fill={shieldFill}
          stroke={shieldStroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Subtle Cobalt Facet on Right Half */}
        <path
          d="M16 3.5L26.2 7.6V14.8C26.2 21.3 21.9 26.5 16 28.6V3.5Z"
          fill="#2563eb"
          fillOpacity="0.22"
        />
        {/* PixelCoda Modular Pixel Grid Core */}
        <rect x="9.5" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#ffffff" />
        <rect x="14.1" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#60a5fa" />
        <rect x="18.7" y="9.5" width="3.8" height="3.8" rx="0.9" fill="#3b82f6" />
        <rect x="9.5" y="14.1" width="3.8" height="3.8" rx="0.9" fill="#93c5fd" />
        <rect x="14.1" y="14.1" width="3.8" height="3.8" rx="0.9" fill="#ffffff" />
        <rect x="9.5" y="18.7" width="3.8" height="3.8" rx="0.9" fill="#ffffff" fillOpacity="0.88" />
        {/* Shield Verification Keystone */}
        <path
          d="M15.6 19.6L17.6 21.6L22.2 16.5"
          stroke="#60a5fa"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span className={wordmarkClassName}>
          PixelCoda <span style={{ color: accentColor }}>Shield</span>
        </span>
      )}
    </span>
  );
}
