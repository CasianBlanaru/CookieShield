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
  const frameBg = variant === 'dark' ? '#161b26' : '#0b0d12';
  const frameStroke = variant === 'dark' ? 'rgba(255,255,255,0.18)' : 'rgba(11,13,18,0.15)';
  const gateLeft = '#ffffff';
  const gateRight = '#3b82f6';
  const gateAccent = '#93c5fd';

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
        {/* Architectural Rounded Gate Badge */}
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="8"
          fill={frameBg}
          stroke={frameStroke}
          strokeWidth="1.5"
        />
        {/* Left Precision Gate Pillar */}
        <path
          d="M8.5 8.5H12.5V23.5H8.5V8.5Z"
          fill={gateLeft}
        />
        {/* Split Cobalt Security Prism / Gate Arc */}
        <path
          d="M14.5 8.5H18.2C21.6 8.5 23.8 10.7 23.8 14.1V17.9C23.8 21.3 21.6 23.5 18.2 23.5H14.5V19.6H18C19.3 19.6 20 18.9 20 17.6V14.4C20 13.1 19.3 12.4 18 12.4H14.5V8.5Z"
          fill={gateRight}
        />
        {/* Precision Gate Lock Key / Core */}
        <rect x="14.5" y="14.2" width="3.8" height="3.6" rx="1" fill={gateAccent} />
      </svg>

      {showWordmark && (
        <span className={wordmarkClassName}>
          Klar<span className="text-[#60a5fa]">Gate</span>
        </span>
      )}
    </span>
  );
}
