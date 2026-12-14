'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BannerPreview from './BannerPreview';
import ShowreelStage from './ShowreelStage';
import { DEFAULT_BANNER_SETTINGS } from '../lib/bannerService';
import {
  ArrowRightIcon,
  ShieldCheckIcon,
  ArrowUpRightIcon,
} from '@heroicons/react/24/outline';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const PLAYGROUND_THEMES = [
  {
    id: 'light',
    label: 'Studio Light',
    bannerBgColor: '#ffffff',
    bannerTextColor: '#111827',
    buttonBgColor: '#0f1115',
    buttonTextColor: '#ffffff',
    linkColor: '#1d4ed8',
    activeColor: '#1d4ed8',
    borderStyle: 'hairline',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    bannerBgColor: '#0f1115',
    bannerTextColor: '#f9fafb',
    buttonBgColor: '#ffffff',
    buttonTextColor: '#0f1115',
    linkColor: '#93c5fd',
    activeColor: '#60a5fa',
    borderStyle: 'hairline',
  },
  {
    id: 'aaa',
    label: 'BITV AAA',
    bannerBgColor: '#ffffff',
    bannerTextColor: '#000000',
    buttonBgColor: '#000000',
    buttonTextColor: '#ffffff',
    linkColor: '#0000ee',
    activeColor: '#000000',
    borderStyle: 'high-contrast',
  },
];

const MECHANISMS = [
  {
    num: '01.',
    title: 'BITV 2.0 & WCAG AA+ Echtzeit-Audit',
    detail:
      'Jede Farbkombination wird live auf 4,5:1- und 7:1-Kontraste geprüft. Bei Abweichung korrigiert Auto-Fix Text- und Button-Vordergründe mathematisch exakt.',
    meta: 'Kontrast-Engine · Fokus-Management',
  },
  {
    num: '02.',
    title: 'Gleichwertige Buttons & Float-Widerruf',
    detail:
      'DSGVO- und TDDDG-konforme Schaltflächen ohne Dark Patterns. Nach dem Speichern ermöglicht der anpassbare Floating Cookie Button jederzeit den Widerruf mit einem Klick.',
    meta: 'Art. 7(3) DSGVO · TDDDG § 25',
  },
  {
    num: '03.',
    title: 'Shadow DOM & 0 ms Defer-Export',
    detail:
      'Vollständig gekapseltes Vanilla-JS ohne externe CDN-Abhängigkeiten, inklusive Google Consent Mode v2 und React/Next.js-Export für 100 % Lighthouse-Werte.',
    meta: 'cookieshield.js · React · JSON',
  },
  {
    num: '04.',
    title: 'Multi-User Firestore Studio',
    detail:
      'Verwalte mehrere Domains und Sprachfassungen (DE · EN · FR) in deinem eigenen Workspace, lokal im Entwurf oder sicher synchronisiert über Firebase Auth & Firestore.',
    meta: 'Cloud Sync · Multi-Domain',
  },
];

export default function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sculptureRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);

  const [selectedTheme, setSelectedTheme] = useState(PLAYGROUND_THEMES[0]);
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [previewLang, setPreviewLang] = useState('de');
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const playgroundSettings = {
    ...DEFAULT_BANNER_SETTINGS,
    ...selectedTheme,
    showFloatButton: true,
    floatButtonStyle: 'pill',
    floatButtonPosition: 'bottom-left',
    floatButtonLabel: 'Cookie-Einstellungen',
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        tl.fromTo(
          '.hero-stagger',
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.09,
            clearProps: 'transform,opacity',
          }
        ).fromTo(
          '.hero-sculpture-enter',
          { scale: 0.9, y: 24, opacity: 0 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 1.0,
            clearProps: 'transform,opacity',
          },
          '-=0.55'
        );

        // Scroll-driven parallax on the hero sculptural shield
        if (heroSectionRef.current) {
          gsap.to('.hero-sculpture-parallax', {
            y: -48,
            scale: 0.96,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }

        gsap.to('.orbital-ring-slow', {
          rotation: 360,
          duration: 36,
          repeat: -1,
          ease: 'none',
          transformOrigin: '50% 50%',
        });

        gsap.to('.orbital-ring-reverse', {
          rotation: -360,
          duration: 50,
          repeat: -1,
          ease: 'none',
          transformOrigin: '50% 50%',
        });

        // Section architectural mechanisms: separate number punch + text glide + hairline draw
        gsap.utils.toArray<HTMLElement>('.reveal-row').forEach((row) => {
          const numEl = row.querySelector('.reveal-num');
          const contentEl = row.querySelector('.reveal-content');
          const lineEl = row.querySelector('.reveal-line');

          const rowTl = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: 'top 86%',
              toggleActions: 'play none none none',
            },
          });

          if (lineEl) {
            rowTl.fromTo(
              lineEl,
              { scaleX: 0 },
              { scaleX: 1, duration: 0.65, ease: 'power3.out', transformOrigin: 'left center' }
            );
          }
          if (numEl) {
            rowTl.fromTo(
              numEl,
              { x: -24, opacity: 0, scale: 0.92 },
              {
                x: 0,
                opacity: 1,
                scale: 1,
                duration: 0.65,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              '-=0.45'
            );
          }
          if (contentEl) {
            rowTl.fromTo(
              contentEl,
              { y: 22, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              '-=0.45'
            );
          }
        });

        gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((block) => {
          gsap.fromTo(
            block,
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.72,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: block,
                start: 'top 86%',
                toggleActions: 'play none none none',
              },
            }
          );
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!sculptureRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    gsap.to(sculptureRef.current, {
      rotateX: rx,
      rotateY: ry,
      duration: 0.55,
      ease: 'power2.out',
    });
  };

  const handleHeroPointerLeave = () => {
    if (!sculptureRef.current) return;
    gsap.to(sculptureRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.65,
      ease: 'power3.out',
    });
  };

  return (
    <div ref={rootRef} className="min-h-screen bg-[#090b10] text-[#090b10]">
      <a href="#hero-main" className="skip-link">
        Zum Hauptinhalt springen
      </a>

      {/* Airy Floating 3-Capsule Navigation */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-40 px-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          {/* Float Capsule 1: Brand Wordmark */}
          <Link
            href="/"
            className="pointer-events-auto inline-flex h-12 items-center gap-2.5 rounded-full border border-white/14 bg-[#11141d]/80 px-5 text-white shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-colors hover:border-white/30 whitespace-nowrap shrink-0"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 2.5L4.5 5.8V11.4C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.4V5.8L12 2.5Z"
                fill="#ffffff"
              />
              <path
                d="M9.5 12L11.2 13.7L14.8 10.1"
                stroke="#090b10"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-[15px] font-bold tracking-tight">CookieShield</span>
          </Link>

          {/* Float Capsule 2: Concise Navigation */}
          <nav
            aria-label="Hauptnavigation"
            className="pointer-events-auto hidden lg:inline-flex h-12 items-center gap-1 rounded-full border border-white/14 bg-[#11141d]/80 p-1.5 text-[13px] font-medium text-white/80 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          >
            <a
              href="#showreel"
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Showreel
            </a>
            <a
              href="#architektur"
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Architektur
            </a>
            <a
              href="#playground"
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Playground
            </a>
            <Link
              href="/impressum"
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Impressum
            </Link>
            <Link
              href="/datenschutz"
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Datenschutz
            </Link>
          </nav>

          {/* Float Capsule 3: Account & Primary Studio CTA */}
          <div className="pointer-events-auto inline-flex h-12 items-center gap-1.5 rounded-full border border-white/14 bg-[#11141d]/80 p-1.5 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)] backdrop-blur-xl shrink-0">
            <Link
              href="/login"
              className="hidden sm:inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
            >
              Anmelden
            </Link>
            <Link
              href="/studio"
              className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-5 text-[13px] font-bold text-[#090b10] transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
            >
              <span>Studio öffnen</span>
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION — Kinetic Sculptural Editorial Stage */}
      <section
        ref={heroSectionRef}
        id="hero-main"
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={handleHeroPointerLeave}
        className="relative overflow-hidden bg-[#090b10] pt-20 text-white"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 55% at 72% 48%, rgba(37, 99, 235, 0.22), transparent 72%), radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 28px 28px',
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-12 lg:gap-10 lg:py-20">
          {/* Left Editorial Statement */}
          <div className="lg:col-span-6 space-y-8">
            <p className="hero-stagger font-mono text-[13px] uppercase tracking-[0.18em] text-[#93c5fd]">
              BITV 2.0 · DSGVO · TDDDG · Shadow DOM
            </p>

            <h1 className="hero-stagger font-display text-[clamp(2.75rem,5.8vw,5.1rem)] font-bold leading-[1.02] tracking-[-0.03em] text-balance text-white">
              BARRIEREFREI.
              <br />
              RECHTSSICHER.
              <br />
              <span className="text-white/55">ZERO BLOAT.</span>
            </h1>

            <p className="hero-stagger max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">
              Das präzise Consent-Banner-Studio für Agenturen und Entwickler. Mit Live-Kontrastprüfung nach BITV 2.0, anpassbarem Floating Reopen Button, Multi-User Firestore-Sync und 0 ms Defer-Export.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/studio"
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-white px-8 py-3.5 text-[15px] font-bold text-[#090b10] transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Banner-Studio öffnen</span>
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#showreel"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/[0.06]"
              >
                <span>Showreel ansehen</span>
              </a>
            </div>
          </div>

          {/* Right Monumental Sculptural Privacy Shield Centerpiece */}
          <div className="hero-sculpture-enter hero-sculpture-parallax lg:col-span-6 flex items-center justify-center [perspective:1100px]">
            <div
              ref={sculptureRef}
              className="relative flex w-full max-w-[500px] items-center justify-center py-6 will-change-transform"
            >
              {/* Spatial Architectural Callouts */}
              <div className="pointer-events-none absolute left-0 top-6 hidden sm:block">
                <span className="block font-mono text-xs text-[#93c5fd]">01 · WCAG AA+</span>
                <span className="block text-[13px] font-semibold text-white/85">17.74:1 Kontrast</span>
                <div className="mt-1.5 h-px w-20 bg-gradient-to-r from-white/45 to-transparent" />
              </div>

              <div className="pointer-events-none absolute right-0 top-12 hidden sm:block text-right">
                <span className="block font-mono text-xs text-[#93c5fd]">02 · RUNTIME</span>
                <span className="block text-[13px] font-semibold text-white/85">Shadow DOM 0 ms</span>
                <div className="ml-auto mt-1.5 h-px w-20 bg-gradient-to-l from-white/45 to-transparent" />
              </div>

              <div className="pointer-events-none absolute bottom-10 left-0 hidden sm:block">
                <div className="mb-1.5 h-px w-20 bg-gradient-to-r from-white/45 to-transparent" />
                <span className="block font-mono text-xs text-[#93c5fd]">03 · CONSENT</span>
                <span className="block text-[13px] font-semibold text-white/85">Google Mode v2</span>
              </div>

              <div className="pointer-events-none absolute bottom-6 right-0 hidden sm:block text-right">
                <div className="ml-auto mb-1.5 h-px w-20 bg-gradient-to-l from-white/45 to-transparent" />
                <span className="block font-mono text-xs text-[#93c5fd]">04 · ART. 7 DSGVO</span>
                <span className="block text-[13px] font-semibold text-white/85">Float Reopen</span>
              </div>

              {/* Precision Sculptural Shield SVG */}
              <svg
                viewBox="0 0 360 360"
                className="h-[310px] w-[310px] sm:h-[390px] sm:w-[390px]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="shieldFacetA" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="50%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#090b10" />
                  </linearGradient>
                  <linearGradient id="shieldFacetB" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.48" />
                    <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.06" />
                  </linearGradient>
                  <linearGradient id="shieldRim" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
                    <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.12" />
                  </linearGradient>
                </defs>

                <g className="orbital-ring-slow">
                  <circle
                    cx="180"
                    cy="180"
                    r="156"
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                  />
                  <circle cx="180" cy="24" r="3.5" fill="#60a5fa" />
                </g>

                <g className="orbital-ring-reverse">
                  <circle
                    cx="180"
                    cy="180"
                    r="126"
                    fill="none"
                    stroke="rgba(96,165,250,0.22)"
                    strokeWidth="1"
                    strokeDasharray="2 10"
                  />
                  <circle cx="306" cy="180" r="3" fill="#ffffff" />
                </g>

                <path
                  d="M180 56L84 98V172C84 238 124 292 180 310C236 292 276 238 276 172V98L180 56Z"
                  fill="url(#shieldFacetA)"
                  stroke="url(#shieldRim)"
                  strokeWidth="1.5"
                />
                <path
                  d="M180 56L276 98V172C276 238 236 292 180 310V56Z"
                  fill="url(#shieldFacetB)"
                />
                <path
                  d="M180 82L108 114V170C108 222 138 265 180 280C222 265 252 222 252 170V114L180 82Z"
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1"
                />
                <path
                  d="M148 182L171 205L214 156"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL-SCRUBBED KINETIC SHOWREEL STAGE */}
      <ShowreelStage />

      {/* SECTION 01 — Editorial Mechanisms (Monumental Display Numbers + GSAP Choreography) */}
      <section id="architektur" className="bg-[#f7f6f3] py-24 text-[#090b10] sm:py-32">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 space-y-6">
              <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8]">
                Architektur &amp; Compliance
              </p>
              <h2 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl">
                Gebaut für 100 % Lighthouse — nicht für Cookie-Bloat.
              </h2>
              <p className="text-lg leading-relaxed text-[#374151]">
                Viele Consent-Tools verlangsamen den First Contentful Paint und scheitern bei Tastaturbedienung oder Kontrasten. CookieShield kombiniert ein klares Studio mit radikal leichtgewichtigen Exporten.
              </p>
              <div className="pt-2">
                <Link
                  href="/studio"
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#090b10] px-6 py-3 text-[15px] font-bold text-white transition-transform hover:scale-[1.02]"
                >
                  <span>Alle Studio-Funktionen testen</span>
                  <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {MECHANISMS.map((item) => (
              <article
                key={item.num}
                className="reveal-row relative grid grid-cols-1 gap-5 py-10 sm:grid-cols-12 sm:items-start sm:gap-6"
              >
                <div className="reveal-line absolute inset-x-0 top-0 h-px bg-[#090b10]/15" />
                <div className="reveal-num sm:col-span-3 font-display text-5xl font-bold leading-none tracking-tighter text-[#1d4ed8] tabular-nums sm:text-7xl">
                  {item.num}
                </div>
                <div className="reveal-content sm:col-span-9 space-y-3">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#090b10] sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="text-base leading-relaxed text-[#374151] sm:text-lg">
                    {item.detail}
                  </p>
                  <p className="font-mono text-[13px] font-medium text-[#4b5563]">{item.meta}</p>
                </div>
              </article>
            ))}
            <div className="h-px w-full bg-[#090b10]/15" />
          </div>
        </div>
      </section>

      {/* SECTION 02 — Interactive Live Banner Playground & Proof Metrics */}
      <section id="playground" className="bg-white py-24 text-[#090b10] sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="reveal-block flex flex-col justify-between gap-8 border-b border-[#090b10]/10 pb-12 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-4">
              <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8]">
                Interaktiver Live-Playground
              </p>
              <h2 className="font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                Teste Banner, Kontraste &amp; Floating Reopen Button direkt hier.
              </h2>
              <p className="text-base leading-relaxed text-[#4b5563] sm:text-lg">
                Klicke im Preview auf &bdquo;Alle akzeptieren&ldquo; oder &bdquo;Alle ablehnen&ldquo;, um den schwebenden Cookie-Button in Aktion zu erleben.
              </p>
            </div>

            {/* Concrete Tabular Metrics */}
            <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:gap-9">
              {[
                { val: '100 %', label: 'BITV 2.0' },
                { val: '0 ms', label: 'Render-Block' },
                { val: '4', label: 'Export-Formate' },
                { val: 'DE·EN·FR', label: 'Sprachen' },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563]">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] tabular-nums sm:text-4xl">
                    {stat.val}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Playground Controls */}
          <div className="reveal-block mt-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {PLAYGROUND_THEMES.map((theme) => {
                const active = selectedTheme.id === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setSelectedTheme(theme);
                      setBannerDismissed(false);
                    }}
                    className={`min-h-[44px] rounded-full border px-5 py-2 text-[13px] font-semibold transition-colors ${
                      active
                        ? 'border-[#090b10] bg-[#090b10] text-white'
                        : 'border-[#090b10]/15 bg-white text-[#090b10] hover:border-[#090b10]/40'
                    }`}
                  >
                    {theme.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBannerDismissed(false);
                  setShowDetailedView((v) => !v);
                }}
                className="min-h-[44px] rounded-full border border-[#090b10]/15 bg-white px-5 py-2 text-[13px] font-semibold text-[#090b10] hover:bg-[#f5f6f8]"
              >
                {showDetailedView ? 'Compact-Ansicht' : 'Preferences-Ansicht'}
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed((d) => !d)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1d4ed8]/30 bg-[#eff6ff] px-5 py-2 text-[13px] font-semibold text-[#1d4ed8] hover:bg-[#dbeafe]"
              >
                <ShieldCheckIcon className="h-4 w-4" aria-hidden="true" />
                <span>{bannerDismissed ? 'Banner einblenden' : 'Float-Button zeigen'}</span>
              </button>
            </div>
          </div>

          {/* Live Banner Preview Frame */}
          <div className="reveal-block mt-6 rounded-3xl border border-[#090b10]/12 bg-[#0b0d12] p-3 shadow-[0_28px_80px_-24px_rgba(9,11,16,0.45)] sm:p-6">
            <BannerPreview
              settings={playgroundSettings}
              domain="nordwerk.studio"
              showDetailedView={showDetailedView}
              onToggleDetailedView={setShowDetailedView}
              previewDevice="desktop"
              previewLang={previewLang}
              onPreviewLangChange={setPreviewLang}
              bannerDismissed={bannerDismissed}
              onBannerDismissedChange={setBannerDismissed}
            />
          </div>
        </div>
      </section>

      {/* SECTION 03 — Final Callout & Quiet Architectural Footer */}
      <footer className="bg-[#090b10] py-24 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="reveal-block flex flex-col justify-between gap-8 border-b border-white/12 pb-16 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-4">
              <p className="font-mono text-[13px] uppercase tracking-[0.16em] text-[#93c5fd]">
                Bereit für den Einsatz
              </p>
              <h2 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl">
                Konfiguriere deinen barrierefreien Banner in unter zwei Minuten.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/studio"
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-white px-8 py-3.5 text-[15px] font-bold text-[#090b10] transition-transform hover:scale-[1.02]"
              >
                <span>Studio jetzt starten</span>
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[52px] items-center rounded-full border border-white/25 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:border-white/50"
              >
                Konto erstellen
              </Link>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 text-sm text-white/65 sm:flex-row sm:items-center">
            <span>Casian Blanaru · PixelCoda · CookieShield</span>
            <nav aria-label="Footer-Navigation" className="flex flex-wrap items-center gap-6">
              <Link href="/studio" className="hover:text-white">
                Studio
              </Link>
              <Link href="/login" className="hover:text-white">
                Anmelden
              </Link>
              <Link href="/register" className="hover:text-white">
                Registrieren
              </Link>
              <Link href="/impressum" className="hover:text-white">
                Impressum
              </Link>
              <Link href="/datenschutz" className="hover:text-white">
                Datenschutz
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
