'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import ShowreelStage from './ShowreelStage';
import ContactSection from './ContactSection';
import BrandLogo from './BrandLogo';
import SectionLines from './SectionLines';
import { LanguageToggle, useLanguage } from './LanguageProvider';
import { ThemeToggle } from './ThemeProvider';
import { getTranslations } from '../lib/i18n';
import { DEFAULT_BANNER_SETTINGS } from '../lib/bannerService';
import {
  ArrowRightIcon,
  ShieldCheckIcon,
  ArrowUpRightIcon,
  Bars3Icon,
  XMarkIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  HomeIcon,
  PlayCircleIcon,
  CpuChipIcon,
  SwatchIcon,
  ChatBubbleLeftRightIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';

const BannerPreview = dynamic(() => import('./BannerPreview'));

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
    borderColor: '#d1d5db',
    borderWidth: 1,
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
    borderColor: '#2a3142',
    borderWidth: 1,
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
    borderColor: '#000000',
    borderWidth: 2,
  },
];

export default function LandingPage() {
  const { lang } = useLanguage();
  const tr = getTranslations(lang);
  const t = tr.landing;
  const common = tr.common;

  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const sculptureRef = useRef<HTMLDivElement>(null);
  const calloutLayerRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const archSectionRef = useRef<HTMLElement>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [activeSection, setActiveSection] = useState<'hero' | 'showreel' | 'architektur' | 'playground' | 'contact'>('hero');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(PLAYGROUND_THEMES[0]);
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [previewLang, setPreviewLang] = useState('en');
  const [playgroundDevice, setPlaygroundDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const tiltRafRef = useRef(0);

  useEffect(() => {
    setPreviewLang(lang);
  }, [lang]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setPlaygroundDevice('mobile');
    }
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [mobileNavOpen]);

  const scrollToSection = (sectionId: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(sectionId);
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  const playgroundSettings = {
    ...DEFAULT_BANNER_SETTINGS,
    ...selectedTheme,
    showFloatButton: true,
    floatButtonStyle: 'pill',
    floatButtonPosition: 'bottom-left',
    floatButtonLabel: t.defaultFloatLabel,
  };

  useEffect(() => {
    let scrollRaf = 0;

    const updateOnScroll = () => {
      scrollRaf = 0;
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 40);

      if (progressBarRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      if (archSectionRef.current) {
        const rect = archSectionRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        const hidden = rect.top <= vh * 0.14 && rect.bottom >= vh * 0.18;
        setIsHeaderHidden((prev) => {
          if (hidden && !prev) setMobileNavOpen(false);
          return hidden;
        });
      }
    };

    const handleScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateOnScroll();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let revealObserver: IntersectionObserver | null = null;
    let sectionObserver: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== 'undefined') {
      const revealEls = document.querySelectorAll<HTMLElement>('.cs-reveal');
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              if (entry.target.classList.contains('metric-grid') && !prefersReduced) {
                entry.target.querySelectorAll<HTMLElement>('.metric-count').forEach((el) => {
                  const targetVal = Number(el.dataset.target || '0');
                  const suffix = el.dataset.suffix || '';
                  const start = performance.now();
                  const dur = 950;
                  const step = (now: number) => {
                    const tVal = Math.min(1, (now - start) / dur);
                    const eased = 1 - Math.pow(1 - tVal, 3);
                    el.textContent = `${Math.round(targetVal * eased)}${suffix}`;
                    if (tVal < 1) requestAnimationFrame(step);
                  };
                  requestAnimationFrame(step);
                });
              }
              revealObserver?.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
      );
      revealEls.forEach((el) => revealObserver?.observe(el));

      const sectionMap: Array<{
        id: 'hero' | 'showreel' | 'architektur' | 'playground' | 'contact';
        selector: string;
      }> = [
        { id: 'hero', selector: '#hero-main' },
        { id: 'showreel', selector: '#showreel' },
        { id: 'architektur', selector: '#architektur' },
        { id: 'playground', selector: '#playground' },
        { id: 'contact', selector: '#contact' },
      ];

      sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const found = sectionMap.find(
                (s) => entry.target.id && s.selector === `#${entry.target.id}`
              );
              if (found) setActiveSection(found.id);
            }
          });
        },
        { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
      );

      sectionMap.forEach(({ selector }) => {
        const el = document.querySelector(selector);
        if (el) sectionObserver?.observe(el);
      });
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      revealObserver?.disconnect();
      sectionObserver?.disconnect();
    };
  }, []);

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!sculptureRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    tiltRafRef.current = requestAnimationFrame(() => {
      if (sculptureRef.current) {
        sculptureRef.current.style.transform = `rotateX(${(ny * -10).toFixed(2)}deg) rotateY(${(nx * 12).toFixed(2)}deg)`;
      }
      if (calloutLayerRef.current) {
        calloutLayerRef.current.style.transform = `translate3d(${(nx * 10).toFixed(1)}px, ${(ny * 8).toFixed(1)}px, 0)`;
      }
    });
  };

  const handleHeroPointerLeave = () => {
    if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    if (sculptureRef.current) {
      sculptureRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (calloutLayerRef.current) {
      calloutLayerRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen overflow-x-clip bg-[#f7f6f3] text-[#090b10] dark:bg-[#090b10] dark:text-white"
    >
      <a href="#hero-main" className="skip-link">
        {common.skipToMain}
      </a>

      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="nav-scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#1d4ed8] via-[#60a5fa] to-[#0f1115] dark:from-[#60a5fa] dark:via-[#93c5fd] dark:to-white"
      />

      <header
        ref={headerRef}
        aria-hidden={isHeaderHidden}
        className={`pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 px-3 transition-[transform,opacity] duration-300 ease-out sm:top-4 sm:px-8 will-change-transform ${
          isHeaderHidden ? '-translate-y-11 scale-95 opacity-0' : 'translate-y-0 scale-100 opacity-100'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3">
          <Link
            href="/"
            aria-label="PixelCoda Shield"
            tabIndex={isHeaderHidden ? -1 : undefined}
            className={`nav-capsule nav-capsule-left inline-flex h-11 items-center rounded-full border px-3 backdrop-blur-xl transition-all duration-300 whitespace-nowrap shrink-0 sm:h-12 sm:px-5 ${
              isHeaderHidden ? 'pointer-events-none' : 'pointer-events-auto'
            } ${
              isScrolled
                ? 'sm:translate-x-1 scale-[0.98] sm:scale-[0.97] border-[#090b10]/18 bg-white/95 text-[#090b10] shadow-[0_18px_45px_-14px_rgba(9,11,16,0.2)] dark:border-white/25 dark:bg-[#090b10]/92 dark:text-white dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)]'
                : 'border-[#090b10]/12 bg-white/90 text-[#090b10] shadow-[0_12px_30px_-10px_rgba(9,11,16,0.14)] hover:border-[#090b10]/25 dark:border-white/14 dark:bg-[#11141d]/85 dark:text-white dark:shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)] dark:hover:border-white/35'
            }`}
          >
            <span className="inline-flex min-[380px]:hidden dark:hidden">
              <BrandLogo size={20} variant="light" showWordmark={false} />
            </span>
            <span className="hidden min-[380px]:inline-flex dark:hidden">
              <BrandLogo size={20} variant="light" wordmarkClassName="font-display text-[13px] sm:text-[15px] font-bold tracking-tight" />
            </span>
            <span className="hidden dark:inline-flex dark:min-[380px]:hidden">
              <BrandLogo size={20} variant="dark" showWordmark={false} />
            </span>
            <span className="hidden dark:min-[380px]:inline-flex">
              <BrandLogo size={20} variant="dark" wordmarkClassName="font-display text-[13px] sm:text-[15px] font-bold tracking-tight" />
            </span>
          </Link>

          <nav
            aria-label={common.mainNavLabel}
            className={`nav-capsule nav-capsule-center hidden lg:inline-flex h-12 items-center gap-1 rounded-full border p-1.5 text-[13px] font-medium backdrop-blur-xl transition-all duration-300 ${
              isHeaderHidden ? 'pointer-events-none' : 'pointer-events-auto'
            } ${
              isScrolled
                ? 'scale-[0.985] border-[#090b10]/18 bg-white/95 text-[#374151] shadow-[0_18px_45px_-14px_rgba(9,11,16,0.2)] dark:border-white/25 dark:bg-[#090b10]/92 dark:text-white/80 dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)]'
                : 'border-[#090b10]/12 bg-white/90 text-[#374151] shadow-[0_12px_30px_-10px_rgba(9,11,16,0.14)] dark:border-white/14 dark:bg-[#11141d]/85 dark:text-white/80 dark:shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)]'
            }`}
          >
            <a
              href="#showreel"
              tabIndex={isHeaderHidden ? -1 : undefined}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('showreel');
              }}
              className={`rounded-full px-4 py-2 whitespace-nowrap transition-colors ${
                activeSection === 'showreel'
                  ? 'bg-[#090b10]/10 text-[#090b10] dark:bg-white/14 dark:text-white'
                  : 'hover:bg-[#090b10]/[0.06] hover:text-[#090b10] dark:hover:bg-white/[0.08] dark:hover:text-white'
              }`}
            >
              Showreel
            </a>
            <a
              href="#architektur"
              tabIndex={isHeaderHidden ? -1 : undefined}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('architektur');
              }}
              className={`rounded-full px-4 py-2 whitespace-nowrap transition-colors ${
                activeSection === 'architektur'
                  ? 'bg-[#090b10]/10 text-[#090b10] dark:bg-white/14 dark:text-white'
                  : 'hover:bg-[#090b10]/[0.06] hover:text-[#090b10] dark:hover:bg-white/[0.08] dark:hover:text-white'
              }`}
            >
              {lang === 'de' ? 'Architektur' : 'Architecture'}
            </a>
            <a
              href="#playground"
              tabIndex={isHeaderHidden ? -1 : undefined}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('playground');
              }}
              className={`rounded-full px-4 py-2 whitespace-nowrap transition-colors ${
                activeSection === 'playground'
                  ? 'bg-[#090b10]/10 text-[#090b10] dark:bg-white/14 dark:text-white'
                  : 'hover:bg-[#090b10]/[0.06] hover:text-[#090b10] dark:hover:bg-white/[0.08] dark:hover:text-white'
              }`}
            >
              Playground
            </a>
            <a
              href="#contact"
              tabIndex={isHeaderHidden ? -1 : undefined}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contact');
              }}
              className={`rounded-full px-4 py-2 whitespace-nowrap transition-colors ${
                activeSection === 'contact'
                  ? 'bg-[#090b10]/10 text-[#090b10] dark:bg-white/14 dark:text-white'
                  : 'hover:bg-[#090b10]/[0.06] hover:text-[#090b10] dark:hover:bg-white/[0.08] dark:hover:text-white'
              }`}
            >
              {common.contact}
            </a>
            <Link
              href="/impressum"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-[#090b10]/[0.06] hover:text-[#090b10] dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              {common.imprint}
            </Link>
            <Link
              href="/datenschutz"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-[#090b10]/[0.06] hover:text-[#090b10] dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              {common.privacy}
            </Link>
          </nav>

          <div
            className={`relative nav-capsule nav-capsule-right inline-flex h-11 items-center gap-1 rounded-full border p-1 backdrop-blur-xl transition-all duration-300 shrink-0 sm:h-12 sm:gap-1.5 sm:p-1.5 ${
              isHeaderHidden ? 'pointer-events-none' : 'pointer-events-auto'
            } ${
              isScrolled
                ? 'sm:-translate-x-1 scale-[0.98] sm:scale-[0.97] border-[#090b10]/18 bg-white/95 shadow-[0_18px_45px_-14px_rgba(9,11,16,0.2)] dark:border-white/25 dark:bg-[#090b10]/92 dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)]'
                : 'border-[#090b10]/12 bg-white/90 shadow-[0_12px_30px_-10px_rgba(9,11,16,0.14)] dark:border-white/14 dark:bg-[#11141d]/85 dark:shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)]'
            }`}
          >
            <ThemeToggle variant="auto" compact className="hidden sm:inline-flex" />
            <LanguageToggle variant="light" compact className="hidden sm:inline-flex dark:hidden" />
            <LanguageToggle variant="dark" compact className="hidden sm:dark:inline-flex" />
            <Link
              href="/login"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="hidden sm:inline-flex h-9 items-center rounded-full px-3 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#090b10]/[0.06] hover:text-[#090b10] dark:text-white/85 dark:hover:bg-white/[0.08] dark:hover:text-white whitespace-nowrap"
            >
              {common.signIn}
            </Link>
            <Link
              href="/register"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="hidden xl:inline-flex h-9 items-center rounded-full px-3 text-[13px] font-medium text-[#1d4ed8] transition-colors hover:bg-[#090b10]/[0.06] dark:text-[#93c5fd] dark:hover:bg-white/[0.08] dark:hover:text-white whitespace-nowrap"
            >
              {common.register}
            </Link>
            <Link
              href="/studio"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-[#090b10] px-3.5 text-xs font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] dark:bg-white dark:text-[#090b10] whitespace-nowrap sm:gap-2 sm:px-5 sm:text-[13px]"
            >
              <span>{common.openStudio}</span>
              <ArrowRightIcon
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-4 sm:w-4"
                aria-hidden="true"
              />
            </Link>
            <button
              type="button"
              tabIndex={isHeaderHidden ? -1 : undefined}
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? common.menuClose : common.menuOpen}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#374151] transition-transform hover:bg-[#090b10]/8 hover:text-[#090b10] active:scale-[0.94] dark:text-white/85 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
            >
              {mobileNavOpen ? (
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Bars3Icon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Native Mobile Bottom Sheet Navigation */}
      {mobileNavOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-sm cs-backdrop-fade lg:hidden"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={common.menuOpen}
            className="fixed inset-x-0 bottom-0 z-[71] max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-[#090b10]/10 bg-white/98 px-5 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[#090b10] shadow-2xl backdrop-blur-xl cs-sheet-up dark:border-white/12 dark:bg-[#0f131d]/98 dark:text-white lg:hidden"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#090b10]/15 dark:bg-white/20" aria-hidden="true" />
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="inline-flex dark:hidden">
                <BrandLogo size={22} variant="light" />
              </span>
              <span className="hidden dark:inline-flex">
                <BrandLogo size={22} variant="dark" />
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label={common.menuClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#090b10]/[0.06] text-[#090b10] transition-transform active:scale-[0.94] dark:bg-white/10 dark:text-white"
              >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label={common.mainNavLabel} className="overflow-hidden rounded-2xl border border-[#090b10]/8 bg-[#f7f6f3]/80 divide-y divide-[#090b10]/8 dark:border-white/10 dark:bg-white/[0.04] dark:divide-white/8">
              {[
                { id: 'showreel', label: 'Showreel', Icon: PlayCircleIcon },
                { id: 'architektur', label: lang === 'de' ? 'Architektur' : 'Architecture', Icon: CpuChipIcon },
                { id: 'playground', label: 'Playground', Icon: SwatchIcon },
                { id: 'contact', label: common.contact, Icon: ChatBubbleLeftRightIcon },
              ].map(({ id, label, Icon }) => {
                const isActive = activeSection === id;
                return (
                  <a
                    key={id}
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(id);
                    }}
                    className={`flex min-h-[52px] items-center justify-between gap-3 px-4 text-[15px] font-medium transition-colors active:bg-[#090b10]/[0.07] dark:active:bg-white/10 ${
                      isActive ? 'text-[#1d4ed8] dark:text-[#93c5fd]' : 'text-[#090b10] dark:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-[#1d4ed8] dark:text-[#60a5fa]' : 'text-[#4b5563] dark:text-white/60'}`} aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                    <ChevronRightIcon className="h-4 w-4 text-[#6b7280] dark:text-white/35" aria-hidden="true" />
                  </a>
                );
              })}
            </nav>

            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#090b10]/8 bg-[#f7f6f3]/80 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
              <ThemeToggle variant="auto" compact />
              <LanguageToggle variant="light" compact className="dark:hidden" />
              <LanguageToggle variant="dark" compact className="hidden dark:inline-flex" />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <Link
                href="/login"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#090b10]/12 bg-white text-sm font-semibold text-[#090b10] transition-transform active:scale-[0.98] dark:border-white/12 dark:bg-white/[0.06] dark:text-white"
              >
                {common.signIn}
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#1d4ed8]/25 bg-[#1d4ed8]/[0.08] text-sm font-semibold text-[#1d4ed8] transition-transform active:scale-[0.98] dark:border-[#60a5fa]/30 dark:bg-[#3b82f6]/15 dark:text-[#93c5fd]"
              >
                {common.register}
              </Link>
            </div>

            <Link
              href="/studio"
              onClick={() => setMobileNavOpen(false)}
              className="mt-3.5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#090b10] text-[15px] font-bold text-white shadow-sm transition-transform active:scale-[0.98] dark:bg-white dark:text-[#090b10]"
            >
              <span>{common.openStudio}</span>
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="mt-3 flex items-center justify-center gap-6 text-[13px] text-[#4b5563] dark:text-white/60">
              <Link
                href="/impressum"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex min-h-[44px] items-center hover:text-[#090b10] dark:hover:text-white"
              >
                {common.imprint}
              </Link>
              <Link
                href="/datenschutz"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex min-h-[44px] items-center hover:text-[#090b10] dark:hover:text-white"
              >
                {common.privacy}
              </Link>
            </div>
          </div>
        </>
      )}

      <main id="main-content">
      <section
        ref={heroSectionRef}
        id="hero-main"
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={handleHeroPointerLeave}
        className="relative overflow-hidden bg-[#f7f6f3] pt-20 text-[#090b10] dark:bg-[#090b10] dark:text-white sm:pt-20"
      >
        {/* Subtle architectural dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-100"
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Subtle Stripe-style GPU-composited aurora mesh in Dark Mode */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-25 dark:opacity-100"
        >
          <div
            className="cs-stripe-orb-a absolute -left-24 -top-28 h-[460px] w-[460px] rounded-full blur-3xl will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(29, 78, 216, 0.22) 0%, rgba(56, 189, 248, 0.08) 48%, transparent 74%)',
            }}
          />
          <div
            className="cs-stripe-orb-b absolute right-[4%] top-[10%] h-[360px] w-[360px] rounded-full blur-3xl sm:h-[520px] sm:w-[520px] will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(37, 99, 235, 0.24) 0%, rgba(99, 102, 241, 0.1) 50%, transparent 75%)',
            }}
          />
        </div>

        <SectionLines variant="hero" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-8 sm:gap-12 sm:px-8 sm:py-16 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="hero-copy-parallax min-w-0 lg:col-span-7 space-y-6 sm:space-y-8">
            <p className="hero-eyebrow font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8] dark:text-[#93c5fd] sm:text-[13px] sm:tracking-[0.18em]">
              {t.eyebrow}
            </p>

            <h1 className="font-display text-[clamp(1.75rem,6.4vw,3.15rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#090b10] dark:text-white sm:text-[clamp(2.35rem,5.4vw,3.65rem)] lg:text-[clamp(2.55rem,3.6vw,4.15rem)]">
              <span className="block overflow-y-hidden pr-2 py-0.5">
                <span className="block">{t.heroLine1}</span>
              </span>
              <span className="block overflow-y-hidden pr-2 py-0.5">
                <span className="block">{t.heroLine2}</span>
              </span>
              <span className="block overflow-y-hidden pr-2 py-0.5">
                <span className="block text-[#090b10]/55 dark:text-white/55">
                  {t.heroLine3}
                </span>
              </span>
            </h1>

            <p className="hero-follow max-w-xl text-base leading-relaxed text-[#374151] dark:text-white/80 sm:text-xl">
              {t.heroDesc}
            </p>

            <div className="hero-follow flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                href="/studio"
                className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-[#090b10] px-7 py-3.5 text-[15px] font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] dark:bg-white dark:text-[#090b10] sm:min-h-[52px] sm:px-8"
              >
                <span>{t.heroCtaPrimary}</span>
                <ArrowRightIcon
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <a
                href="#showreel"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('showreel');
                }}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[#090b10]/20 px-7 py-3.5 text-[15px] font-semibold text-[#090b10] transition-colors hover:border-[#090b10]/45 hover:bg-[#090b10]/[0.04] dark:border-white/25 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/[0.06] sm:min-h-[52px]"
              >
                <span>{t.heroCtaSecondary}</span>
              </a>
            </div>
          </div>

          <div className="hero-sculpture-parallax lg:col-span-5 flex items-center justify-center [perspective:1100px]">
            <div className="w-full max-w-[480px]">
              <div
                ref={sculptureRef}
                className="relative flex w-full items-center justify-center py-6 transition-transform duration-300 ease-out will-change-transform"
              >
                <div
                  ref={calloutLayerRef}
                  className="hero-callout-layer pointer-events-none absolute inset-0 hidden transition-transform duration-300 ease-out sm:block will-change-transform"
                >
                  <div className="hero-callout-left absolute left-0 top-6">
                    <span className="block font-mono text-xs font-semibold text-[#1d4ed8] dark:text-[#93c5fd]">{t.callout1Code}</span>
                    <span className="block text-[13px] font-semibold text-[#090b10]/85 dark:text-white/85">{t.callout1Text}</span>
                    <div className="mt-1.5 h-px w-20 bg-gradient-to-r from-[#090b10]/35 to-transparent dark:from-white/45" />
                  </div>

                  <div className="hero-callout-right absolute right-0 top-12 text-right">
                    <span className="block font-mono text-xs font-semibold text-[#1d4ed8] dark:text-[#93c5fd]">{t.callout2Code}</span>
                    <span className="block text-[13px] font-semibold text-[#090b10]/85 dark:text-white/85">{t.callout2Text}</span>
                    <div className="ml-auto mt-1.5 h-px w-20 bg-gradient-to-l from-[#090b10]/35 to-transparent dark:from-white/45" />
                  </div>

                  <div className="hero-callout-left absolute bottom-10 left-0">
                    <div className="mb-1.5 h-px w-20 bg-gradient-to-r from-[#090b10]/35 to-transparent dark:from-white/45" />
                    <span className="block font-mono text-xs font-semibold text-[#1d4ed8] dark:text-[#93c5fd]">{t.callout3Code}</span>
                    <span className="block text-[13px] font-semibold text-[#090b10]/85 dark:text-white/85">{t.callout3Text}</span>
                  </div>

                  <div className="hero-callout-right absolute bottom-6 right-0 text-right">
                    <div className="ml-auto mb-1.5 h-px w-20 bg-gradient-to-l from-[#090b10]/35 to-transparent dark:from-white/45" />
                    <span className="block font-mono text-xs font-semibold text-[#1d4ed8] dark:text-[#93c5fd]">{t.callout4Code}</span>
                    <span className="block text-[13px] font-semibold text-[#090b10]/85 dark:text-white/85">{t.callout4Text}</span>
                  </div>
                </div>

                {/* GPU-composited orbital rings + floating Shield sculpture */}
                <div className="relative flex h-[215px] w-[215px] items-center justify-center min-[390px]:h-[245px] min-[390px]:w-[245px] sm:h-[370px] sm:w-[370px]">
                  <div
                    aria-hidden="true"
                    className="cs-preloader-orbit pointer-events-none absolute inset-0 will-change-transform"
                    style={{ animationDuration: '34s' }}
                  >
                    <svg viewBox="0 0 360 360" className="h-full w-full">
                      <circle
                        cx="180"
                        cy="180"
                        r="156"
                        fill="none"
                        stroke="rgba(148,163,184,0.28)"
                        strokeWidth="1"
                        strokeDasharray="6 8"
                      />
                      <circle cx="180" cy="24" r="3.5" fill="#3b82f6" />
                    </svg>
                  </div>

                  <div
                    aria-hidden="true"
                    className="cs-preloader-orbit-reverse pointer-events-none absolute inset-0 will-change-transform"
                    style={{ animationDuration: '48s' }}
                  >
                    <svg viewBox="0 0 360 360" className="h-full w-full">
                      <circle
                        cx="180"
                        cy="180"
                        r="126"
                        fill="none"
                        stroke="rgba(59,130,246,0.28)"
                        strokeWidth="1"
                        strokeDasharray="2 10"
                      />
                      <circle cx="306" cy="180" r="3" fill="#60a5fa" />
                    </svg>
                  </div>

                  <div className="cs-shield-float relative flex h-full w-full items-center justify-center will-change-transform">
                    <svg
                      viewBox="0 0 360 360"
                      className="h-full w-full"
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
            </div>
          </div>
        </div>
      </section>

      <ShowreelStage />

      <section
        ref={archSectionRef}
        id="architektur"
        className="scroll-mt-20 relative overflow-x-clip bg-[#ffffff] py-16 text-[#090b10] dark:bg-[#0d111a] dark:text-white sm:py-24 lg:py-32"
      >
        <SectionLines variant="architektur" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:gap-14 sm:px-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="cs-reveal lg:sticky lg:top-20 space-y-5 sm:space-y-6">
              <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8] dark:text-[#93c5fd]">
                {t.archEyebrow}
              </p>
              <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl">
                {t.archHeadline}
              </h2>
              <p className="text-base leading-relaxed text-[#374151] dark:text-white/75 sm:text-lg">
                {t.archDesc}
              </p>
              <div className="pt-2">
                <Link
                  href="/studio"
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#090b10] px-6 py-3 text-[15px] font-bold text-white transition-transform hover:scale-[1.02] dark:bg-white dark:text-[#090b10]"
                >
                  <span>{t.archCta}</span>
                  <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {t.mechanisms.map((item) => (
              <article
                key={item.num}
                className="cs-reveal relative grid grid-cols-1 gap-5 py-10 sm:grid-cols-12 sm:items-start sm:gap-6"
              >
                <div className="absolute inset-x-0 top-0 h-px bg-[#090b10]/15 dark:bg-white/12" />
                <div className="sm:col-span-3">
                  <div className="font-display text-5xl font-bold leading-none tracking-tighter text-[#1d4ed8] dark:text-[#60a5fa] tabular-nums sm:text-7xl">
                    {item.num}
                  </div>
                </div>
                <div className="sm:col-span-9 space-y-3">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#090b10] dark:text-white sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="text-base leading-relaxed text-[#374151] dark:text-white/75 sm:text-lg">
                    {item.detail}
                  </p>
                  <p className="font-mono text-[13px] font-medium text-[#4b5563] dark:text-[#93c5fd]/80">
                    {item.meta}
                  </p>
                </div>
              </article>
            ))}
            <div className="h-px w-full bg-[#090b10]/15 dark:bg-white/12" />
          </div>
        </div>
      </section>

      <section
        id="playground"
        className="scroll-mt-20 relative overflow-hidden bg-[#f7f6f3] py-16 text-[#090b10] dark:bg-[#090b10] dark:text-white sm:py-24 lg:py-32"
      >
        <SectionLines variant="playground" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-col justify-between gap-8 border-b border-[#090b10]/10 pb-10 dark:border-white/10 sm:pb-12 lg:flex-row lg:items-end">
            <div className="cs-reveal max-w-2xl space-y-4">
              <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8] dark:text-[#93c5fd]">
                {t.pgEyebrow}
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-5xl">
                {t.pgHeadline}
              </h2>
              <p className="text-base leading-relaxed text-[#4b5563] dark:text-white/75 sm:text-lg">
                {t.pgDesc}
              </p>
            </div>

            {/* Concrete Tabular Metrics */}
            <dl className="cs-reveal metric-grid grid grid-cols-2 gap-6 sm:grid-cols-4 lg:gap-9">
              <div>
                <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563] dark:text-white/60">
                  {t.metricBitvLabel}
                </dt>
                <dd
                  className="metric-count mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] dark:text-white tabular-nums sm:text-4xl"
                  data-target="100"
                  data-suffix={lang === 'de' ? ' %' : '%'}
                >
                  {t.metricBitvValue}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563] dark:text-white/60">
                  {t.metricRenderLabel}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] dark:text-white tabular-nums sm:text-4xl">
                  0 ms
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563] dark:text-white/60">
                  {t.metricExportLabel}
                </dt>
                <dd
                  className="metric-count mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] dark:text-white tabular-nums sm:text-4xl"
                  data-target="4"
                  data-suffix=""
                >
                  4
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563] dark:text-white/60">
                  {t.metricLangLabel}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] dark:text-white tabular-nums sm:text-4xl">
                  {t.metricLangValue}
                </dd>
              </div>
            </dl>
          </div>

          {/* Playground Controls */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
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
                    className={`min-h-[44px] flex-1 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap sm:flex-initial sm:px-5 ${
                      active
                        ? 'border-[#090b10] bg-[#090b10] text-white dark:border-white dark:bg-white dark:text-[#090b10]'
                        : 'border-[#090b10]/15 bg-white text-[#090b10] hover:border-[#090b10]/40 dark:border-white/15 dark:bg-[#121622] dark:text-white dark:hover:border-white/35'
                    }`}
                  >
                    {theme.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex w-full items-center rounded-full border border-[#090b10]/15 bg-white p-1 dark:border-white/15 dark:bg-[#121622] sm:w-auto">
                <button
                  type="button"
                  onClick={() => setPlaygroundDevice('desktop')}
                  aria-label={t.desktopPreviewAria}
                  className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors sm:min-h-[36px] sm:flex-initial ${
                    playgroundDevice === 'desktop'
                      ? 'bg-[#090b10] text-white dark:bg-white dark:text-[#090b10]'
                      : 'text-[#4b5563] hover:text-[#090b10] dark:text-white/70 dark:hover:text-white'
                  }`}
                >
                  <ComputerDesktopIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.desktopLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaygroundDevice('mobile')}
                  aria-label={t.mobilePreviewAria}
                  className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors sm:min-h-[36px] sm:flex-initial ${
                    playgroundDevice === 'mobile'
                      ? 'bg-[#090b10] text-white dark:bg-white dark:text-[#090b10]'
                      : 'text-[#4b5563] hover:text-[#090b10] dark:text-white/70 dark:hover:text-white'
                  }`}
                >
                  <DevicePhoneMobileIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.mobileLabel}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBannerDismissed(false);
                  setShowDetailedView((v) => !v);
                }}
                className="min-h-[44px] flex-1 rounded-full border border-[#090b10]/15 bg-white px-4 py-2 text-[13px] font-semibold text-[#090b10] hover:bg-[#f5f6f8] dark:border-white/15 dark:bg-[#121622] dark:text-white dark:hover:bg-[#1a2030] sm:flex-initial sm:px-5"
              >
                {showDetailedView ? t.compactViewBtn : t.preferencesViewBtn}
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed((d) => !d)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[#1d4ed8]/30 bg-[#eff6ff] px-4 py-2 text-[13px] font-semibold text-[#1d4ed8] hover:bg-[#dbeafe] dark:border-[#60a5fa]/35 dark:bg-[#1d4ed8]/20 dark:text-[#93c5fd] dark:hover:bg-[#1d4ed8]/30 sm:flex-initial sm:px-5"
              >
                <ShieldCheckIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{bannerDismissed ? t.showBannerBtn : t.showFloatBtn}</span>
              </button>
            </div>
          </div>

          {/* Live Banner Preview Frame */}
          <div className="mt-6">
            <div className="cs-reveal rounded-3xl border border-[#090b10]/12 bg-[#0b0d12] p-2.5 shadow-[0_28px_80px_-24px_rgba(9,11,16,0.45)] dark:border-white/12 sm:p-6">
              <BannerPreview
                settings={playgroundSettings}
                domain="nordwerk.studio"
                showDetailedView={showDetailedView}
                onToggleDetailedView={setShowDetailedView}
                previewDevice={playgroundDevice}
                previewLang={previewLang}
                onPreviewLangChange={setPreviewLang}
                bannerDismissed={bannerDismissed}
                onBannerDismissedChange={setBannerDismissed}
              />
            </div>
          </div>
        </div>
      </section>

      <ContactSection />
      </main>

      <footer className="relative overflow-hidden bg-[#090b10] pt-16 pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-white sm:py-24">
        {/* Subtle Stripe-style GPU-composited aurora backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="cs-stripe-orb-a absolute -bottom-32 left-[-8%] h-[420px] w-[520px] rounded-full blur-3xl will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(29, 78, 216, 0.24) 0%, rgba(56, 189, 248, 0.08) 48%, transparent 74%)',
            }}
          />
          <div
            className="cs-stripe-orb-b absolute -top-24 right-[-6%] h-[380px] w-[460px] rounded-full blur-3xl will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, rgba(37, 99, 235, 0.08) 50%, transparent 74%)',
            }}
          />
        </div>

        <SectionLines variant="footer" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-col justify-between gap-8 pb-12 sm:pb-16 lg:flex-row lg:items-end">
            <div className="cs-reveal max-w-2xl space-y-4">
              <p className="font-mono text-[13px] uppercase tracking-[0.16em] text-[#93c5fd]">
                {t.footerEyebrow}
              </p>
              <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl">
                {t.footerHeadline}
              </h2>
            </div>

            <div className="cs-reveal flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/studio"
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-white px-8 py-3.5 text-[15px] font-bold text-[#090b10] transition-transform hover:scale-[1.02]"
              >
                <span>{t.footerCtaPrimary}</span>
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-white/25 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:border-white/50"
              >
                {t.footerCtaSecondary}
              </Link>
            </div>
          </div>

          <div className="h-px w-full bg-white/12" />

          <div className="mt-8 flex flex-col items-start justify-between gap-5 text-sm text-white/65 sm:mt-10 sm:flex-row sm:items-center">
            <span>{common.copyrightLine}</span>
            <nav
              aria-label={common.footerNavLabel}
              className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:gap-6"
            >
              <Link href="/studio" className="hover:text-white">
                {common.studio}
              </Link>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('contact');
                }}
                className="hover:text-white"
              >
                {common.contact}
              </a>
              <Link href="/login" className="hover:text-white">
                {common.signIn}
              </Link>
              <Link href="/register" className="hover:text-white">
                {common.register}
              </Link>
              <Link href="/impressum" className="hover:text-white">
                {common.imprint}
              </Link>
              <Link href="/datenschutz" className="hover:text-white">
                {common.privacy}
              </Link>
            </nav>
          </div>
        </div>
      </footer>

      {/* Native Mobile Bottom Tab Bar */}
      <nav
        aria-label={common.mainNavLabel}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#090b10]/10 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-white/12 dark:bg-[#0b0e15]/90 lg:hidden"
      >
        <div className="grid h-[58px] grid-cols-5 items-center px-1">
          {[
            { id: 'hero', target: 'hero-main', label: 'Start', Icon: HomeIcon },
            { id: 'showreel', target: 'showreel', label: 'Reel', Icon: PlayCircleIcon },
            { id: 'playground', target: 'playground', label: 'Demo', Icon: SwatchIcon },
            { id: 'contact', target: 'contact', label: common.contact, Icon: ChatBubbleLeftRightIcon },
          ].map(({ id, target, label, Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(target)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-all active:scale-[0.94] ${
                  isActive
                    ? 'text-[#1d4ed8] dark:text-[#60a5fa]'
                    : 'text-[#4b5563] dark:text-white/60'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate px-0.5 text-[11px] font-semibold leading-none tracking-tight">
                  {label}
                </span>
              </button>
            );
          })}
          <Link
            href="/studio"
            className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[#090b10] transition-transform active:scale-[0.94] dark:text-white"
          >
            <ShieldCheckIcon className="h-5 w-5 shrink-0 text-[#1d4ed8] dark:text-[#60a5fa]" aria-hidden="true" />
            <span className="text-[11px] font-bold leading-none tracking-tight">
              {common.studio}
            </span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
