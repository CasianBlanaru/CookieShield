'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BannerPreview from './BannerPreview';
import ShowreelStage from './ShowreelStage';
import ContactSection from './ContactSection';
import BrandLogo from './BrandLogo';
import { LanguageToggle, useLanguage } from './LanguageProvider';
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

export default function LandingPage() {
  const { lang } = useLanguage();
  const tr = getTranslations(lang);
  const t = tr.landing;
  const common = tr.common;

  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const sculptureRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const archSectionRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [activeSection, setActiveSection] = useState<'hero' | 'showreel' | 'architektur' | 'playground' | 'contact'>('hero');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(PLAYGROUND_THEMES[0]);
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [previewLang, setPreviewLang] = useState('en');
  const [playgroundDevice, setPlaygroundDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const tiltRxRef = useRef<gsap.QuickToFunc | null>(null);
  const tiltRyRef = useRef<gsap.QuickToFunc | null>(null);
  const calloutXRef = useRef<gsap.QuickToFunc | null>(null);
  const calloutYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    setPreviewLang(lang);
  }, [lang]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setPlaygroundDevice('mobile');
    }
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileNavOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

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
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        // Floating navigation capsules entrance
        gsap.fromTo(
          '.nav-capsule',
          { y: -18, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );

        // Hero timeline choreography
        const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });

        heroTl
          .fromTo(
            '.hero-ambient-glow',
            { scale: 0.85, opacity: 0 },
            { scale: 1, opacity: 0.75, duration: 1.1, ease: 'power2.out' }
          )
          .fromTo(
            '.hero-eyebrow',
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, clearProps: 'transform,opacity' },
            '-=0.85'
          )
          .fromTo(
            '.hero-line-inner',
            { yPercent: 112, rotateZ: 1.2, opacity: 0 },
            {
              yPercent: 0,
              rotateZ: 0,
              opacity: 1,
              duration: 0.95,
              stagger: 0.09,
              clearProps: 'transform,opacity',
            },
            '-=0.52'
          )
          .fromTo(
            '.hero-follow',
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.82,
              stagger: 0.09,
              clearProps: 'transform,opacity',
            },
            '-=0.62'
          )
          .fromTo(
            '.hero-sculpture-enter',
            { scale: 0.88, y: 28, opacity: 0 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 1.05,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.88'
          )
          .fromTo(
            '.shield-outer-contour',
            { strokeDasharray: 680, strokeDashoffset: 680 },
            {
              strokeDashoffset: 0,
              duration: 1.15,
              ease: 'power3.out',
            },
            '-=0.85'
          )
          .fromTo(
            '.shield-inner-contour',
            { strokeDasharray: 540, strokeDashoffset: 540 },
            {
              strokeDashoffset: 0,
              duration: 1.0,
              ease: 'power3.out',
            },
            '-=0.92'
          )
          .fromTo(
            '.shield-check-path',
            { strokeDasharray: 140, strokeDashoffset: 140 },
            {
              strokeDashoffset: 0,
              duration: 0.85,
              ease: 'power3.out',
            },
            '-=0.68'
          )
          .fromTo(
            '.hero-callout-left',
            { x: -24, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.72'
          )
          .fromTo(
            '.hero-callout-right',
            { x: 24, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '<'
          )
          .fromTo(
            '.hero-callout-line-left',
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.55,
              ease: 'power3.out',
              transformOrigin: 'left center',
              stagger: 0.1,
            },
            '-=0.52'
          )
          .fromTo(
            '.hero-callout-line-right',
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.55,
              ease: 'power3.out',
              transformOrigin: 'right center',
              stagger: 0.1,
            },
            '<'
          );

        if (sculptureRef.current) {
          tiltRxRef.current = gsap.quickTo(sculptureRef.current, 'rotateX', {
            duration: 0.55,
            ease: 'power3.out',
          });
          tiltRyRef.current = gsap.quickTo(sculptureRef.current, 'rotateY', {
            duration: 0.55,
            ease: 'power3.out',
          });
        }
        calloutXRef.current = gsap.quickTo('.hero-callout-layer', 'x', {
          duration: 0.65,
          ease: 'power3.out',
        });
        calloutYRef.current = gsap.quickTo('.hero-callout-layer', 'y', {
          duration: 0.65,
          ease: 'power3.out',
        });

        // Ambient shield levitation & orbital rotation
        gsap.to('.shield-float', {
          y: -9,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        gsap.to('.hero-ambient-glow', {
          scale: 1.08,
          opacity: 0.85,
          duration: 4.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        gsap.to('.orbital-ring-slow', {
          rotation: 360,
          duration: 34,
          repeat: -1,
          ease: 'none',
          transformOrigin: '50% 50%',
        });

        gsap.to('.orbital-ring-reverse', {
          rotation: -360,
          duration: 48,
          repeat: -1,
          ease: 'none',
          transformOrigin: '50% 50%',
        });

        // Hero Scroll-Driven Depth Exit
        if (heroSectionRef.current) {
          gsap.to('.hero-copy-parallax', {
            y: -36,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });

          gsap.to('.hero-sculpture-parallax', {
            y: -74,
            scale: 0.92,
            rotateZ: -5,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }

        // Architecture & compliance section choreography
        if (archSectionRef.current) {
          gsap.fromTo(
            '.arch-sticky-stagger',
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.78,
              stagger: 0.09,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: archSectionRef.current,
                start: 'top 80%',
                toggleActions: 'play none none none',
              },
            }
          );
        }

        gsap.utils.toArray<HTMLElement>('.reveal-row').forEach((row) => {
          const numWrapEl = row.querySelector('.reveal-num-wrap');
          const numEl = row.querySelector('.reveal-num');
          const contentItems = row.querySelectorAll('.reveal-content-item');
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
              { scaleX: 1, duration: 0.7, ease: 'power3.out', transformOrigin: 'left center' }
            );
          }
          if (numEl) {
            rowTl.fromTo(
              numEl,
              { x: -36, opacity: 0, scale: 0.84 },
              {
                x: 0,
                opacity: 1,
                scale: 1,
                duration: 0.72,
                ease: 'back.out(1.4)',
                clearProps: 'transform,opacity',
              },
              '-=0.5'
            );
          }
          if (contentItems.length > 0) {
            rowTl.fromTo(
              contentItems,
              { y: 22, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.68,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              '-=0.5'
            );
          }

          if (numWrapEl) {
            gsap.fromTo(
              numWrapEl,
              { y: 14 },
              {
                y: -14,
                ease: 'none',
                scrollTrigger: {
                  trigger: row,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 1.1,
                },
              }
            );
          }
        });

        gsap.fromTo(
          '.arch-bottom-line',
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.8,
            ease: 'power3.out',
            transformOrigin: 'left center',
            scrollTrigger: {
              trigger: '.arch-bottom-line',
              start: 'top 92%',
              toggleActions: 'play none none none',
            },
          }
        );

        // Live playground reveal
        gsap.fromTo(
          '.pg-header-stagger',
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.76,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '#playground',
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          }
        );

        gsap.fromTo(
          '.metric-item',
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.metric-grid',
              start: 'top 86%',
              toggleActions: 'play none none none',
            },
          }
        );

        gsap.utils.toArray<HTMLElement>('.metric-count').forEach((el) => {
          const targetVal = Number(el.dataset.target || '0');
          const suffix = el.dataset.suffix || '';
          const counter = { value: 0 };
          gsap.to(counter, {
            value: targetVal,
            duration: 1.35,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
            onUpdate: () => {
              el.textContent = `${Math.round(counter.value)}${suffix}`;
            },
          });
        });

        gsap.fromTo(
          '.pg-controls-stagger',
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.pg-controls-bar',
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          }
        );

        gsap.fromTo(
          '.pg-preview-frame',
          { y: 44, scale: 0.95, rotateX: 5, opacity: 0 },
          {
            y: 0,
            scale: 1,
            rotateX: 0,
            opacity: 1,
            duration: 0.95,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.pg-preview-frame',
              start: 'top 86%',
              toggleActions: 'play none none none',
            },
          }
        );

        // Contact section entrance
        gsap.fromTo(
          '.contact-stagger',
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '#contact',
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          }
        );

        gsap.fromTo(
          '.contact-card',
          { y: 32, scale: 0.97, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.82,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '#contact',
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          }
        );

        // Footer reveal
        gsap.fromTo(
          '.footer-stagger',
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.76,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: 'footer',
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          }
        );

        gsap.fromTo(
          '.footer-divider',
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            ease: 'power3.out',
            transformOrigin: 'left center',
            scrollTrigger: {
              trigger: '.footer-divider',
              start: 'top 92%',
              toggleActions: 'play none none none',
            },
          }
        );

        gsap.fromTo(
          '.footer-bottom-stagger',
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.footer-bottom-row',
              start: 'top 94%',
              toggleActions: 'play none none none',
            },
          }
        );
      }

      // Sticky scroll-docked navigation animation
      ScrollTrigger.create({
        start: 'top -40',
        onEnter: () => {
          setIsScrolled(true);
          if (!prefersReduced) {
            gsap.to('.nav-capsule-left', {
              x: 8,
              scale: 0.965,
              duration: 0.45,
              ease: 'power3.out',
              overwrite: 'auto',
            });
            gsap.to('.nav-capsule-center', {
              scale: 0.985,
              duration: 0.45,
              ease: 'power3.out',
              overwrite: 'auto',
            });
            gsap.to('.nav-capsule-right', {
              x: -8,
              scale: 0.965,
              duration: 0.45,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          }
        },
        onLeaveBack: () => {
          setIsScrolled(false);
          if (!prefersReduced) {
            gsap.to(['.nav-capsule-left', '.nav-capsule-center', '.nav-capsule-right'], {
              x: 0,
              scale: 1,
              duration: 0.45,
              ease: 'power3.out',
              overwrite: 'auto',
              clearProps: 'transform',
            });
          }
        },
      });

      // Animate header out with GSAP when Architecture & Compliance section is reached
      if (archSectionRef.current) {
        ScrollTrigger.create({
          trigger: archSectionRef.current,
          start: 'top 14%',
          end: 'bottom 18%',
          onEnter: () => {
            setIsHeaderHidden(true);
            setMobileNavOpen(false);
            if (!prefersReduced && headerRef.current) {
              gsap.to(headerRef.current, {
                y: -44,
                scale: 0.96,
                opacity: 0,
                duration: 0.42,
                ease: 'power3.inOut',
                overwrite: 'auto',
              });
            }
          },
          onEnterBack: () => {
            setIsHeaderHidden(true);
            setMobileNavOpen(false);
            if (!prefersReduced && headerRef.current) {
              gsap.to(headerRef.current, {
                y: -44,
                scale: 0.96,
                opacity: 0,
                duration: 0.42,
                ease: 'power3.inOut',
                overwrite: 'auto',
              });
            }
          },
          onLeave: () => {
            setIsHeaderHidden(false);
            if (!prefersReduced && headerRef.current) {
              gsap.to(headerRef.current, {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.45,
                ease: 'power3.out',
                overwrite: 'auto',
              });
            }
          },
          onLeaveBack: () => {
            setIsHeaderHidden(false);
            if (!prefersReduced && headerRef.current) {
              gsap.to(headerRef.current, {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.45,
                ease: 'power3.out',
                overwrite: 'auto',
              });
            }
          },
        });
      }

      if (!prefersReduced) {
        gsap.fromTo(
          '.nav-scroll-progress',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            transformOrigin: 'left center',
            scrollTrigger: {
              trigger: rootRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.25,
            },
          }
        );
      }

      const sectionMap: Array<{ id: 'hero' | 'showreel' | 'architektur' | 'playground' | 'contact'; selector: string }> = [
        { id: 'hero', selector: '#hero-main' },
        { id: 'showreel', selector: '#showreel' },
        { id: 'architektur', selector: '#architektur' },
        { id: 'playground', selector: '#playground' },
        { id: 'contact', selector: '#contact' },
      ];

      sectionMap.forEach(({ id, selector }) => {
        const el = document.querySelector(selector);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!sculptureRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltRxRef.current?.(ny * -11);
    tiltRyRef.current?.(nx * 13);
    calloutXRef.current?.(nx * 10);
    calloutYRef.current?.(ny * 8);
  };

  const handleHeroPointerLeave = () => {
    tiltRxRef.current?.(0);
    tiltRyRef.current?.(0);
    calloutXRef.current?.(0);
    calloutYRef.current?.(0);
  };

  return (
    <div ref={rootRef} className="min-h-screen overflow-x-clip bg-[#090b10] text-[#090b10]">
      <a href="#hero-main" className="skip-link">
        {common.skipToMain}
      </a>

      <div
        aria-hidden="true"
        className="nav-scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#60a5fa] via-[#93c5fd] to-white"
      />

      <header
        ref={headerRef}
        aria-hidden={isHeaderHidden}
        className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-8 will-change-transform"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3">
          <Link
            href="/"
            tabIndex={isHeaderHidden ? -1 : undefined}
            className={`nav-capsule nav-capsule-left inline-flex h-11 items-center rounded-full border px-3.5 text-white backdrop-blur-xl transition-colors duration-300 hover:border-white/35 whitespace-nowrap shrink-0 sm:h-12 sm:px-5 ${
              isHeaderHidden ? 'pointer-events-none' : 'pointer-events-auto'
            } ${
              isScrolled
                ? 'border-white/25 bg-[#090b10]/92 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)]'
                : 'border-white/14 bg-[#11141d]/85 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)]'
            }`}
          >
            <BrandLogo size={22} variant="dark" />
          </Link>

          <nav
            aria-label={common.mainNavLabel}
            className={`nav-capsule nav-capsule-center hidden lg:inline-flex h-12 items-center gap-1 rounded-full border p-1.5 text-[13px] font-medium text-white/80 backdrop-blur-xl transition-colors duration-300 ${
              isHeaderHidden ? 'pointer-events-none' : 'pointer-events-auto'
            } ${
              isScrolled
                ? 'border-white/25 bg-[#090b10]/92 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)]'
                : 'border-white/14 bg-[#11141d]/85 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)]'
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
                  ? 'bg-white/14 text-white'
                  : 'hover:bg-white/[0.08] hover:text-white'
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
                  ? 'bg-white/14 text-white'
                  : 'hover:bg-white/[0.08] hover:text-white'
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
                  ? 'bg-white/14 text-white'
                  : 'hover:bg-white/[0.08] hover:text-white'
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
                  ? 'bg-white/14 text-white'
                  : 'hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {common.contact}
            </a>
            <Link
              href="/impressum"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              {common.imprint}
            </Link>
            <Link
              href="/datenschutz"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="rounded-full px-4 py-2 whitespace-nowrap transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              {common.privacy}
            </Link>
          </nav>

          <div
            ref={mobileMenuRef}
            className={`relative nav-capsule nav-capsule-right inline-flex h-11 items-center gap-1 rounded-full border p-1 backdrop-blur-xl transition-colors duration-300 shrink-0 sm:h-12 sm:gap-1.5 sm:p-1.5 ${
              isHeaderHidden ? 'pointer-events-none' : 'pointer-events-auto'
            } ${
              isScrolled
                ? 'border-white/25 bg-[#090b10]/92 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)]'
                : 'border-white/14 bg-[#11141d]/85 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.55)]'
            }`}
          >
            <LanguageToggle variant="dark" compact className="hidden sm:inline-flex" />
            <Link
              href="/login"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="hidden sm:inline-flex h-9 items-center rounded-full px-3 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
            >
              {common.signIn}
            </Link>
            <Link
              href="/register"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="hidden xl:inline-flex h-9 items-center rounded-full px-3 text-[13px] font-medium text-[#93c5fd] transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
            >
              {common.register}
            </Link>
            <Link
              href="/studio"
              tabIndex={isHeaderHidden ? -1 : undefined}
              className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-[#090b10] transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap sm:gap-2 sm:px-5 sm:text-[13px]"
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
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            >
              {mobileNavOpen ? (
                <XMarkIcon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Bars3Icon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {mobileNavOpen && !isHeaderHidden && (
              <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-56 overflow-hidden rounded-2xl border border-white/15 bg-[#11141d]/95 p-1.5 text-sm font-medium text-white shadow-2xl backdrop-blur-xl lg:hidden">
                <div className="flex items-center justify-between px-3 py-2 sm:hidden">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
                    {lang === 'de' ? 'Sprache' : 'Language'}
                  </span>
                  <LanguageToggle variant="dark" compact />
                </div>
                <a
                  href="#showreel"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('showreel');
                  }}
                  className="flex min-h-[40px] items-center rounded-xl px-3.5 py-2 hover:bg-white/10"
                >
                  Showreel
                </a>
                <a
                  href="#architektur"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('architektur');
                  }}
                  className="flex min-h-[40px] items-center rounded-xl px-3.5 py-2 hover:bg-white/10"
                >
                  {lang === 'de' ? 'Architektur' : 'Architecture'}
                </a>
                <a
                  href="#playground"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('playground');
                  }}
                  className="flex min-h-[40px] items-center rounded-xl px-3.5 py-2 hover:bg-white/10"
                >
                  Playground
                </a>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('contact');
                  }}
                  className="flex min-h-[40px] items-center rounded-xl px-3.5 py-2 hover:bg-white/10"
                >
                  {common.contact}
                </a>
                <div className="my-1 h-px bg-white/10" />
                <Link
                  href="/login"
                  className="flex min-h-[40px] items-center rounded-xl px-3.5 py-2 text-[#93c5fd] hover:bg-white/10"
                >
                  {common.signIn}
                </Link>
                <Link
                  href="/register"
                  className="flex min-h-[40px] items-center rounded-xl px-3.5 py-2 text-white hover:bg-white/10"
                >
                  {common.register}
                </Link>
                <Link
                  href="/impressum"
                  className="flex min-h-[40px] items-center rounded-xl px-3.5 py-2 text-white/75 hover:bg-white/10 hover:text-white"
                >
                  {common.imprint}
                </Link>
                <Link
                  href="/datenschutz"
                  className="flex min-h-[40px] items-center rounded-xl px-3.5 py-2 text-white/75 hover:bg-white/10 hover:text-white"
                >
                  {common.privacy}
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main id="main-content">
      <section
        ref={heroSectionRef}
        id="hero-main"
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={handleHeroPointerLeave}
        className="relative overflow-hidden bg-[#090b10] pt-16 text-white sm:pt-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <div
          aria-hidden="true"
          className="hero-ambient-glow pointer-events-none absolute right-[6%] top-[14%] h-[340px] w-[340px] rounded-full opacity-70 sm:h-[480px] sm:w-[480px]"
          style={{
            background: 'radial-gradient(circle, rgba(37, 99, 235, 0.24) 0%, transparent 70%)',
          }}
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:gap-12 sm:px-8 sm:py-16 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="hero-copy-parallax min-w-0 lg:col-span-7 space-y-6 sm:space-y-8 will-change-transform">
            <p className="hero-eyebrow font-mono text-[11px] uppercase tracking-[0.16em] text-[#93c5fd] sm:text-[13px] sm:tracking-[0.18em]">
              {t.eyebrow}
            </p>

            <h1 className="font-display text-[clamp(1.75rem,6.4vw,3.15rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-[clamp(2.35rem,5.4vw,3.65rem)] lg:text-[clamp(2.55rem,3.6vw,4.15rem)]">
              <span className="block overflow-y-hidden pr-2 py-0.5">
                <span className="hero-line-inner block will-change-transform">{t.heroLine1}</span>
              </span>
              <span className="block overflow-y-hidden pr-2 py-0.5">
                <span className="hero-line-inner block will-change-transform">{t.heroLine2}</span>
              </span>
              <span className="block overflow-y-hidden pr-2 py-0.5">
                <span className="hero-line-inner block text-white/55 will-change-transform">
                  {t.heroLine3}
                </span>
              </span>
            </h1>

            <p className="hero-follow max-w-xl text-base leading-relaxed text-white/80 sm:text-xl">
              {t.heroDesc}
            </p>

            <div className="hero-follow flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                href="/studio"
                className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[15px] font-bold text-[#090b10] transition-transform hover:scale-[1.02] active:scale-[0.98] sm:min-h-[52px] sm:px-8"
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
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/[0.06] sm:min-h-[52px]"
              >
                <span>{t.heroCtaSecondary}</span>
              </a>
            </div>
          </div>

          <div className="hero-sculpture-parallax lg:col-span-5 flex items-center justify-center [perspective:1100px] will-change-transform">
            <div className="hero-sculpture-enter w-full max-w-[480px] will-change-transform">
              <div
                ref={sculptureRef}
                className="relative flex w-full items-center justify-center py-6 will-change-transform"
              >
                <div className="hero-callout-layer pointer-events-none absolute inset-0 hidden sm:block">
                  <div className="hero-callout-left absolute left-0 top-6">
                    <span className="block font-mono text-xs text-[#93c5fd]">{t.callout1Code}</span>
                    <span className="block text-[13px] font-semibold text-white/85">{t.callout1Text}</span>
                    <div className="hero-callout-line-left mt-1.5 h-px w-20 bg-gradient-to-r from-white/45 to-transparent" />
                  </div>

                  <div className="hero-callout-right absolute right-0 top-12 text-right">
                    <span className="block font-mono text-xs text-[#93c5fd]">{t.callout2Code}</span>
                    <span className="block text-[13px] font-semibold text-white/85">{t.callout2Text}</span>
                    <div className="hero-callout-line-right ml-auto mt-1.5 h-px w-20 bg-gradient-to-l from-white/45 to-transparent" />
                  </div>

                  <div className="hero-callout-left absolute bottom-10 left-0">
                    <div className="hero-callout-line-left mb-1.5 h-px w-20 bg-gradient-to-r from-white/45 to-transparent" />
                    <span className="block font-mono text-xs text-[#93c5fd]">{t.callout3Code}</span>
                    <span className="block text-[13px] font-semibold text-white/85">{t.callout3Text}</span>
                  </div>

                  <div className="hero-callout-right absolute bottom-6 right-0 text-right">
                    <div className="hero-callout-line-right ml-auto mb-1.5 h-px w-20 bg-gradient-to-l from-white/45 to-transparent" />
                    <span className="block font-mono text-xs text-[#93c5fd]">{t.callout4Code}</span>
                    <span className="block text-[13px] font-semibold text-white/85">{t.callout4Text}</span>
                  </div>
                </div>

                <svg
                  viewBox="0 0 360 360"
                  className="shield-float h-[245px] w-[245px] sm:h-[370px] sm:w-[370px] will-change-transform"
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
                    className="shield-outer-contour"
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
                    className="shield-inner-contour"
                    d="M180 82L108 114V170C108 222 138 265 180 280C222 265 252 222 252 170V114L180 82Z"
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="1"
                  />
                  <path
                    className="shield-check-path"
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
      </section>

      <ShowreelStage />

      <section
        ref={archSectionRef}
        id="architektur"
        className="scroll-mt-20 bg-[#f7f6f3] py-24 text-[#090b10] sm:py-32"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-20 space-y-6">
              <p className="arch-sticky-stagger font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8]">
                {t.archEyebrow}
              </p>
              <h2 className="arch-sticky-stagger font-display text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl">
                {t.archHeadline}
              </h2>
              <p className="arch-sticky-stagger text-base leading-relaxed text-[#374151] sm:text-lg">
                {t.archDesc}
              </p>
              <div className="arch-sticky-stagger pt-2">
                <Link
                  href="/studio"
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#090b10] px-6 py-3 text-[15px] font-bold text-white transition-transform hover:scale-[1.02]"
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
                className="reveal-row relative grid grid-cols-1 gap-5 py-10 sm:grid-cols-12 sm:items-start sm:gap-6"
              >
                <div className="reveal-line absolute inset-x-0 top-0 h-px bg-[#090b10]/15" />
                <div className="reveal-num-wrap sm:col-span-3 will-change-transform">
                  <div className="reveal-num font-display text-5xl font-bold leading-none tracking-tighter text-[#1d4ed8] tabular-nums sm:text-7xl">
                    {item.num}
                  </div>
                </div>
                <div className="sm:col-span-9 space-y-3">
                  <h3 className="reveal-content-item font-display text-2xl font-bold tracking-tight text-[#090b10] sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="reveal-content-item text-base leading-relaxed text-[#374151] sm:text-lg">
                    {item.detail}
                  </p>
                  <p className="reveal-content-item font-mono text-[13px] font-medium text-[#4b5563]">
                    {item.meta}
                  </p>
                </div>
              </article>
            ))}
            <div className="arch-bottom-line h-px w-full bg-[#090b10]/15" />
          </div>
        </div>
      </section>

      <section id="playground" className="scroll-mt-20 bg-white py-24 text-[#090b10] sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-8 border-b border-[#090b10]/10 pb-12 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-4">
              <p className="pg-header-stagger font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8]">
                {t.pgEyebrow}
              </p>
              <h2 className="pg-header-stagger font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                {t.pgHeadline}
              </h2>
              <p className="pg-header-stagger text-base leading-relaxed text-[#4b5563] sm:text-lg">
                {t.pgDesc}
              </p>
            </div>

            {/* Concrete Tabular Metrics */}
            <dl className="metric-grid grid grid-cols-2 gap-6 sm:grid-cols-4 lg:gap-9">
              <div className="metric-item">
                <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563]">
                  {t.metricBitvLabel}
                </dt>
                <dd
                  className="metric-count mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] tabular-nums sm:text-4xl"
                  data-target="100"
                  data-suffix={lang === 'de' ? ' %' : '%'}
                >
                  {t.metricBitvValue}
                </dd>
              </div>
              <div className="metric-item">
                <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563]">
                  {t.metricRenderLabel}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] tabular-nums sm:text-4xl">
                  0 ms
                </dd>
              </div>
              <div className="metric-item">
                <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563]">
                  {t.metricExportLabel}
                </dt>
                <dd
                  className="metric-count mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] tabular-nums sm:text-4xl"
                  data-target="4"
                  data-suffix=""
                >
                  4
                </dd>
              </div>
              <div className="metric-item">
                <dt className="font-mono text-xs uppercase tracking-wider text-[#4b5563]">
                  {t.metricLangLabel}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#090b10] tabular-nums sm:text-4xl">
                  {t.metricLangValue}
                </dd>
              </div>
            </dl>
          </div>

          {/* Playground Controls */}
          <div className="pg-controls-bar mt-8 flex flex-wrap items-center justify-between gap-3">
            <div className="pg-controls-stagger flex flex-wrap items-center gap-2">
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

            <div className="pg-controls-stagger flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-full border border-[#090b10]/15 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setPlaygroundDevice('desktop')}
                  aria-label={t.desktopPreviewAria}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                    playgroundDevice === 'desktop'
                      ? 'bg-[#090b10] text-white'
                      : 'text-[#4b5563] hover:text-[#090b10]'
                  }`}
                >
                  <ComputerDesktopIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.desktopLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaygroundDevice('mobile')}
                  aria-label={t.mobilePreviewAria}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                    playgroundDevice === 'mobile'
                      ? 'bg-[#090b10] text-white'
                      : 'text-[#4b5563] hover:text-[#090b10]'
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
                className="min-h-[44px] rounded-full border border-[#090b10]/15 bg-white px-4 py-2 text-[13px] font-semibold text-[#090b10] hover:bg-[#f5f6f8] sm:px-5"
              >
                {showDetailedView ? t.compactViewBtn : t.preferencesViewBtn}
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed((d) => !d)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1d4ed8]/30 bg-[#eff6ff] px-4 py-2 text-[13px] font-semibold text-[#1d4ed8] hover:bg-[#dbeafe] sm:px-5"
              >
                <ShieldCheckIcon className="h-4 w-4" aria-hidden="true" />
                <span>{bannerDismissed ? t.showBannerBtn : t.showFloatBtn}</span>
              </button>
            </div>
          </div>

          {/* Live Banner Preview Frame */}
          <div className="mt-6 [perspective:1200px]">
            <div className="pg-preview-frame rounded-3xl border border-[#090b10]/12 bg-[#0b0d12] p-2.5 shadow-[0_28px_80px_-24px_rgba(9,11,16,0.45)] sm:p-6 will-change-transform">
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

      <footer className="bg-[#090b10] py-24 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-8 pb-16 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-4">
              <p className="footer-stagger font-mono text-[13px] uppercase tracking-[0.16em] text-[#93c5fd]">
                {t.footerEyebrow}
              </p>
              <h2 className="footer-stagger font-display text-3xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl">
                {t.footerHeadline}
              </h2>
            </div>

            <div className="footer-stagger flex flex-wrap items-center gap-3">
              <Link
                href="/studio"
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-white px-8 py-3.5 text-[15px] font-bold text-[#090b10] transition-transform hover:scale-[1.02]"
              >
                <span>{t.footerCtaPrimary}</span>
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[52px] items-center rounded-full border border-white/25 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:border-white/50"
              >
                {t.footerCtaSecondary}
              </Link>
            </div>
          </div>

          <div className="footer-divider h-px w-full bg-white/12" />

          <div className="footer-bottom-row mt-10 flex flex-col items-start justify-between gap-4 text-sm text-white/65 sm:flex-row sm:items-center">
            <span className="footer-bottom-stagger">{common.copyrightLine}</span>
            <nav
              aria-label={common.footerNavLabel}
              className="footer-bottom-stagger flex flex-wrap items-center gap-6"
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
    </div>
  );
}
