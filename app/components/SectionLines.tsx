import React from 'react';

type SectionLinesVariant =
  | 'hero'
  | 'showreel'
  | 'architektur'
  | 'playground'
  | 'contact'
  | 'footer';

interface SectionLinesProps {
  variant: SectionLinesVariant;
}

export default function SectionLines({ variant }: SectionLinesProps) {
  if (variant === 'hero') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Diagonal Stripe-inspired architectural plane lines */}
        <div className="absolute -inset-x-[18%] top-[14%] h-px -rotate-[9deg] overflow-hidden bg-[#090b10]/[0.07] dark:bg-white/[0.08]">
          <div
            className="cs-line-beam-x h-full w-[26%] will-change-transform"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.55) 48%, rgba(96, 165, 250, 0.92) 72%, transparent 100%)',
            }}
          />
        </div>

        <div className="absolute -inset-x-[18%] top-[56%] h-px -rotate-[9deg] overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-x-slow h-full w-[22%] will-change-transform"
            style={{
              animationDelay: '-5s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(99, 102, 241, 0.45) 40%, rgba(56, 189, 248, 0.85) 68%, transparent 100%)',
            }}
          />
        </div>

        <div className="hidden sm:block absolute -inset-x-[18%] bottom-[14%] h-px -rotate-[9deg] overflow-hidden bg-[#090b10]/[0.05] dark:bg-white/[0.05]">
          <div
            className="cs-line-beam-x h-full w-[20%] will-change-transform"
            style={{
              animationDuration: '14s',
              animationDelay: '-8s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.4) 50%, rgba(147, 197, 253, 0.78) 76%, transparent 100%)',
            }}
          />
        </div>

        {/* Vertical architectural column rails */}
        <div className="hidden lg:block absolute inset-y-0 left-[8%] w-px overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-y h-[24%] w-full will-change-transform"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(37, 99, 235, 0.5) 55%, rgba(96, 165, 250, 0.85) 85%, transparent 100%)',
            }}
          />
        </div>

        <div className="hidden lg:block absolute inset-y-0 right-[9%] w-px overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-y-slow h-[22%] w-full will-change-transform"
            style={{
              animationDelay: '-6s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(96, 165, 250, 0.75) 25%, rgba(99, 102, 241, 0.45) 70%, transparent 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  if (variant === 'showreel') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-[22%] h-px overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.07]">
          <div
            className="cs-line-beam-x h-full w-[24%] will-change-transform"
            style={{
              animationDuration: '13s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.5) 50%, rgba(96, 165, 250, 0.88) 76%, transparent 100%)',
            }}
          />
        </div>

        <div className="absolute inset-x-0 bottom-[18%] h-px overflow-hidden bg-[#090b10]/[0.05] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-x-slow h-full w-[20%] will-change-transform"
            style={{
              animationDuration: '17s',
              animationDelay: '-4s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.75) 35%, rgba(99, 102, 241, 0.42) 70%, transparent 100%)',
            }}
          />
        </div>

        <div className="hidden md:block absolute inset-y-0 left-[6%] w-px overflow-hidden bg-[#090b10]/[0.05] dark:bg-white/[0.05]">
          <div
            className="cs-line-beam-y h-[22%] w-full will-change-transform"
            style={{
              animationDelay: '-3s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(59, 130, 246, 0.55) 60%, transparent 100%)',
            }}
          />
        </div>

        <div className="hidden md:block absolute inset-y-0 right-[6%] w-px overflow-hidden bg-[#090b10]/[0.05] dark:bg-white/[0.05]">
          <div
            className="cs-line-beam-y-slow h-[22%] w-full will-change-transform"
            style={{
              animationDelay: '-9s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(96, 165, 250, 0.55) 45%, transparent 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  if (variant === 'architektur') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Column-aligned Swiss blueprint verticals */}
        <div className="hidden lg:block absolute inset-y-0 left-[41.5%] w-px overflow-hidden bg-[#090b10]/[0.07] dark:bg-white/[0.07]">
          <div
            className="cs-line-beam-y h-[20%] w-full will-change-transform"
            style={{
              animationDuration: '14s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(29, 78, 216, 0.55) 55%, rgba(96, 165, 250, 0.85) 85%, transparent 100%)',
            }}
          />
        </div>

        <div className="hidden lg:block absolute inset-y-0 right-[7%] w-px overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-y-slow h-[18%] w-full will-change-transform"
            style={{
              animationDelay: '-7s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(59, 130, 246, 0.55) 50%, transparent 100%)',
            }}
          />
        </div>

        {/* Subtle horizontal crossbars */}
        <div className="absolute inset-x-0 top-[24%] h-px overflow-hidden bg-[#090b10]/[0.05] dark:bg-white/[0.05]">
          <div
            className="cs-line-beam-x h-full w-[18%] will-change-transform"
            style={{
              animationDuration: '14s',
              animationDelay: '-2s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(29, 78, 216, 0.42) 55%, rgba(96, 165, 250, 0.72) 80%, transparent 100%)',
            }}
          />
        </div>

        <div className="absolute inset-x-0 bottom-[22%] h-px overflow-hidden bg-[#090b10]/[0.05] dark:bg-white/[0.05]">
          <div
            className="cs-line-beam-x-slow h-full w-[18%] will-change-transform"
            style={{
              animationDuration: '18s',
              animationDelay: '-9s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(96, 165, 250, 0.7) 30%, rgba(29, 78, 216, 0.35) 70%, transparent 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  if (variant === 'playground') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-[15%] h-px overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-x h-full w-[22%] will-change-transform"
            style={{
              animationDuration: '13s',
              animationDelay: '-4s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(29, 78, 216, 0.48) 50%, rgba(96, 165, 250, 0.85) 78%, transparent 100%)',
            }}
          />
        </div>

        <div className="hidden sm:block absolute -inset-x-[12%] bottom-[18%] h-px rotate-[4deg] overflow-hidden bg-[#090b10]/[0.05] dark:bg-white/[0.05]">
          <div
            className="cs-line-beam-x-slow h-full w-[20%] will-change-transform"
            style={{
              animationDuration: '16s',
              animationDelay: '-7s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.75) 35%, rgba(99, 102, 241, 0.42) 72%, transparent 100%)',
            }}
          />
        </div>

        <div className="hidden lg:block absolute inset-y-0 left-[7%] w-px overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-y h-[20%] w-full will-change-transform"
            style={{
              animationDelay: '-5s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(37, 99, 235, 0.55) 60%, transparent 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  if (variant === 'contact') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -inset-x-[14%] top-[18%] h-px -rotate-[6deg] overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-x h-full w-[20%] will-change-transform"
            style={{
              animationDuration: '14s',
              animationDelay: '-3s',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(29, 78, 216, 0.45) 50%, rgba(96, 165, 250, 0.78) 78%, transparent 100%)',
            }}
          />
        </div>

        <div className="hidden lg:block absolute inset-y-0 left-[41%] w-px overflow-hidden bg-[#090b10]/[0.06] dark:bg-white/[0.06]">
          <div
            className="cs-line-beam-y-slow h-[22%] w-full will-change-transform"
            style={{
              animationDuration: '15s',
              animationDelay: '-6s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(59, 130, 246, 0.55) 50%, transparent 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  // variant === 'footer'
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -inset-x-[16%] top-[24%] h-px -rotate-[7deg] overflow-hidden bg-white/[0.08]">
        <div
          className="cs-line-beam-x h-full w-[28%] will-change-transform"
          style={{
            animationDuration: '11s',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.5) 45%, rgba(147, 197, 253, 0.92) 76%, transparent 100%)',
          }}
        />
      </div>

      <div className="absolute -inset-x-[16%] bottom-[30%] h-px -rotate-[7deg] overflow-hidden bg-white/[0.07]">
        <div
          className="cs-line-beam-x-slow h-full w-[24%] will-change-transform"
          style={{
            animationDuration: '15s',
            animationDelay: '-6s',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.8) 32%, rgba(99, 102, 241, 0.48) 72%, transparent 100%)',
          }}
        />
      </div>

      <div className="hidden md:block absolute inset-y-0 left-[12%] w-px overflow-hidden bg-white/[0.06]">
        <div
          className="cs-line-beam-y h-[26%] w-full will-change-transform"
          style={{
            animationDelay: '-4s',
            background:
              'linear-gradient(180deg, transparent 0%, rgba(96, 165, 250, 0.65) 60%, transparent 100%)',
          }}
        />
      </div>

      <div className="hidden md:block absolute inset-y-0 right-[12%] w-px overflow-hidden bg-white/[0.06]">
        <div
          className="cs-line-beam-y-slow h-[26%] w-full will-change-transform"
          style={{
            animationDelay: '-9s',
            background:
              'linear-gradient(180deg, transparent 0%, rgba(129, 140, 248, 0.6) 45%, transparent 100%)',
          }}
        />
      </div>
    </div>
  );
}
