'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PlayIcon, PauseIcon } from '@heroicons/react/24/solid';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const CHAPTERS = [
  {
    id: 0,
    code: '01',
    time: '00:00',
    title: 'Shadow DOM Kapselung',
    subtitle: 'Isoliertes Styling ohne CSS-Kollisionen auf jeder Host-Domain.',
  },
  {
    id: 1,
    code: '02',
    time: '00:04',
    title: 'BITV 2.0 Kontrast-Engine',
    subtitle: 'Echtzeit-Prüfung auf 4,5:1 AA & 7:1 AAA mit 1-Klick Auto-Fix.',
  },
  {
    id: 2,
    code: '03',
    time: '00:08',
    title: '0 ms Defer & Consent Mode v2',
    subtitle: 'Skript-Blocker schaltet Tracking erst nach expliziter Freigabe frei.',
  },
  {
    id: 3,
    code: '04',
    time: '00:12',
    title: 'DSGVO Art. 7 Float-Widerruf',
    subtitle: 'Schwebender Reopen-Button für jederzeitigen Widerruf mit einem Klick.',
  },
];

export default function ShowreelStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [activeChapter, setActiveChapter] = useState(0);
  const progressRef = useRef(0);
  const scrollBoostRef = useRef(0);
  const isPlayingRef = useRef(true);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        gsap.fromTo(
          '.showreel-head-item',
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 86%',
              toggleActions: 'play none none none',
            },
          }
        );

        if (frameRef.current) {
          gsap.fromTo(
            frameRef.current,
            { scale: 0.93, y: 44, rotateX: 4, opacity: 0 },
            {
              scale: 1,
              y: 0,
              rotateX: 0,
              opacity: 1,
              duration: 0.95,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: frameRef.current,
                start: 'top 84%',
                toggleActions: 'play none none none',
              },
            }
          );
        }

        gsap.fromTo(
          '.showreel-chapter',
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.showreel-chapters-grid',
              start: 'top 90%',
              toggleActions: 'play none none none',
            },
          }
        );

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
          onUpdate: (self) => {
            scrollBoostRef.current = self.progress;
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let lastTs = performance.now();
    let lastReportedChapter = -1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawScene = (now: number) => {
      const rawDt = Number.isFinite(now) ? (now - lastTs) / 1000 : 0;
      const dt = Math.max(0, Math.min(0.05, rawDt));
      lastTs = Number.isFinite(now) ? now : performance.now();

      if (isPlayingRef.current && !prefersReduced) {
        progressRef.current = (((progressRef.current + dt * 0.085) % 1) + 1) % 1;
      }

      const boost = Number.isFinite(scrollBoostRef.current) ? Math.max(0, scrollBoostRef.current) : 0;
      const combined = (((progressRef.current + boost * 0.35) % 1) + 1) % 1;
      const chapterIdx = Math.max(0, Math.min(CHAPTERS.length - 1, Math.floor(combined * CHAPTERS.length)));
      const chapter = CHAPTERS[chapterIdx] || CHAPTERS[0];

      if (chapterIdx !== lastReportedChapter) {
        lastReportedChapter = chapterIdx;
        setActiveChapter(chapterIdx);
      }

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${combined})`;
      }

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w < 2 || h < 2) {
        animId = requestAnimationFrame(drawScene);
        return;
      }

      context.clearRect(0, 0, w, h);

      // Deep obsidian studio backdrop
      const bgGrad = context.createRadialGradient(
        w * (0.45 + Math.sin(combined * Math.PI * 2) * 0.14),
        h * 0.45,
        20,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      bgGrad.addColorStop(0, 'rgba(37, 99, 235, 0.26)');
      bgGrad.addColorStop(0.5, 'rgba(17, 24, 39, 0.4)');
      bgGrad.addColorStop(1, 'rgba(9, 11, 16, 1)');
      context.fillStyle = bgGrad;
      context.fillRect(0, 0, w, h);

      // Architectural perspective grid
      context.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      context.lineWidth = 1;
      const step = 44;
      const offsetX = (combined * step * 2) % step;
      for (let x = -step + offsetX; x < w + step; x += step) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, h);
        context.stroke();
      }
      for (let y = 0; y < h; y += step) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(w, y);
        context.stroke();
      }

      const cx = w * 0.5;
      const cy = h * 0.48;
      const baseR = Math.min(w, h) * 0.23;

      // Rotating orbital rings scrubbed by progress
      context.save();
      context.translate(cx, cy);
      context.rotate(combined * Math.PI * 2);
      context.strokeStyle = 'rgba(96, 165, 250, 0.36)';
      context.setLineDash([8, 10]);
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(0, 0, baseR * 1.48, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = '#93c5fd';
      context.beginPath();
      context.arc(baseR * 1.48, 0, 4.5, 0, Math.PI * 2);
      context.fill();
      context.restore();

      context.save();
      context.translate(cx, cy);
      context.rotate(-combined * Math.PI * 1.5);
      context.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      context.lineWidth = 1;
      context.beginPath();
      context.arc(0, 0, baseR * 1.15, 0, Math.PI * 2);
      context.stroke();
      context.restore();

      // Animated UI Card inside the Showreel Canvas
      const cardW = Math.min(w * 0.72, 420);
      const cardH = Math.min(h * 0.46, 210);
      const cardX = cx - cardW / 2;
      const cardY = cy - cardH / 2 + Math.sin(combined * Math.PI * 4) * 6;

      context.save();
      context.fillStyle = chapterIdx === 1 ? 'rgba(255, 255, 255, 0.96)' : 'rgba(15, 19, 28, 0.92)';
      context.strokeStyle =
        chapterIdx === 1 ? 'rgba(15, 17, 21, 0.18)' : 'rgba(255, 255, 255, 0.22)';
      context.lineWidth = 1.5;
      context.beginPath();
      context.roundRect(cardX, cardY, cardW, cardH, 16);
      context.fill();
      context.stroke();

      const fg = chapterIdx === 1 ? '#0f1115' : '#ffffff';
      const muted = chapterIdx === 1 ? 'rgba(15, 17, 21, 0.65)' : 'rgba(255, 255, 255, 0.68)';

      // Card header line
      context.fillStyle = '#3b82f6';
      context.font = '600 11px ui-monospace, monospace';
      context.fillText(`SCENE ${chapter.code} · LIVE ENGINE`, cardX + 24, cardY + 34);

      // Card headline
      context.fillStyle = fg;
      context.font = '700 19px system-ui, -apple-system, sans-serif';
      context.fillText(chapter.title, cardX + 24, cardY + 66);

      // Card subline
      context.fillStyle = muted;
      context.font = '400 13px system-ui, -apple-system, sans-serif';
      const desc = chapter.subtitle;
      context.fillText(desc.slice(0, 56), cardX + 24, cardY + 94);

      // Interactive simulated equal-weight buttons inside film frame
      const btnY = cardY + cardH - 56;
      const btnW = (cardW - 60) / 2;
      context.fillStyle = chapterIdx === 1 ? '#0f1115' : 'rgba(255,255,255,0.12)';
      context.beginPath();
      context.roundRect(cardX + 24, btnY, btnW, 34, 8);
      context.fill();

      context.fillStyle = chapterIdx === 1 ? '#1d4ed8' : '#ffffff';
      context.beginPath();
      context.roundRect(cardX + 36 + btnW, btnY, btnW, 34, 8);
      context.fill();

      context.fillStyle = chapterIdx === 1 ? '#ffffff' : '#ffffff';
      context.font = '600 12px system-ui, sans-serif';
      context.fillText('Alle ablehnen', cardX + 24 + 16, btnY + 21);

      context.fillStyle = chapterIdx === 1 ? '#ffffff' : '#0b0d12';
      context.fillText('Alle akzeptieren', cardX + 36 + btnW + 16, btnY + 21);
      context.restore();

      animId = requestAnimationFrame(drawScene);
    };

    animId = requestAnimationFrame(drawScene);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const jumpToChapter = (idx: number) => {
    progressRef.current = idx / 4 + 0.02;
    scrollBoostRef.current = 0;
    setActiveChapter(idx);
  };

  return (
    <section
      ref={sectionRef}
      id="showreel"
      aria-label="CookieShield Motion Showreel"
      className="bg-[#090b10] px-4 py-12 text-white sm:px-8 sm:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="showreel-head-item font-mono text-xs uppercase tracking-[0.18em] text-[#93c5fd]">
              Motion Architecture · Scroll-Interactive Reel
            </p>
            <h2 className="showreel-head-item mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              So arbeitet CookieShield in Echtzeit.
            </h2>
          </div>
          <p className="showreel-head-item font-mono text-xs text-white/60 tabular-nums">
            {CHAPTERS[activeChapter].time} / 00:16 · 60 FPS
          </p>
        </div>

        {/* Widescreen Cinema Showreel Frame */}
        <div className="[perspective:1200px]">
          <div
            ref={frameRef}
            className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0b0d12] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] will-change-transform"
          >
            <div className="relative aspect-[16/10] w-full sm:aspect-[16/8.2]">
              <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />

              {/* Top Overlay Controls */}
              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3 sm:inset-x-6 sm:top-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#090b10]/75 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="font-mono text-xs font-semibold text-[#60a5fa]">
                    {CHAPTERS[activeChapter].code}
                  </span>
                  <span className="text-xs font-medium text-white/90 sm:text-sm">
                    {CHAPTERS[activeChapter].title}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Showreel pausieren' : 'Showreel abspielen'}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-[#090b10]/80 px-4 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#090b10]"
                >
                  {isPlaying ? (
                    <>
                      <PauseIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <PlayIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
              </div>

              {/* Bottom Progress Scrub Bar */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/12">
                <div
                  ref={progressFillRef}
                  className="h-full origin-left bg-[#3b82f6]"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
            </div>

            {/* Chapter Navigation Strip */}
            <div className="showreel-chapters-grid grid grid-cols-2 divide-y divide-white/10 border-t border-white/10 bg-[#0d1017] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {CHAPTERS.map((ch, idx) => {
                const active = activeChapter === idx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    className={`showreel-chapter flex flex-col items-start gap-1 px-4 py-4 text-left transition-colors sm:px-6 ${
                      active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        active ? 'text-[#60a5fa]' : 'text-white/45'
                      }`}
                    >
                      {ch.code} · {ch.time}
                    </span>
                    <span
                      className={`text-sm font-semibold ${
                        active ? 'text-white' : 'text-white/70'
                      }`}
                    >
                      {ch.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
