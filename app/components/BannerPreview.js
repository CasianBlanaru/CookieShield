'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ChevronDownIcon,
  XMarkIcon,
  LockClosedIcon,
  GlobeAltIcon,
  CheckIcon,
  ShieldCheckIcon,
  ArrowUpRightIcon,
} from '@heroicons/react/24/outline';

import { getTranslations } from '../lib/i18n';

const LANGUAGE_META = {
  en: { label: 'English', short: 'EN' },
  de: { label: 'Deutsch', short: 'DE' },
  fr: { label: 'Français', short: 'FR' },
};

const SPEED_MS = {
  fast: '180ms',
  normal: '320ms',
  gentle: '520ms',
};

export default function BannerPreview({
  settings,
  domain = 'your-domain.com',
  showDetailedView,
  onToggleDetailedView,
  previewDevice = 'desktop',
  previewLang,
  onPreviewLangChange,
  animationKey = 0,
  bannerDismissed: controlledDismissed,
  onBannerDismissedChange,
  previewVariant = 'A',
  onAuditDecision = undefined,
}) {
  const [activeTab, setActiveTab] = useState('settings');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [sectionMenuOpen, setSectionMenuOpen] = useState(false);
  const [dataRequested, setDataRequested] = useState(false);
  const [internalDismissed, setInternalDismissed] = useState(false);
  const [cookieChoices, setCookieChoices] = useState({
    necessary: true,
    performance: false,
    functional: false,
    advertising: false,
  });
  const langRef = useRef(null);
  const sectionRef = useRef(null);

  const isDismissed =
    typeof controlledDismissed === 'boolean' ? controlledDismissed : internalDismissed;

  const setDismissed = (next) => {
    if (typeof onBannerDismissedChange === 'function') {
      onBannerDismissedChange(next);
    } else {
      setInternalDismissed(next);
    }
  };

  const currentLang = previewLang || settings.forcedLang || 'en';
  const uiPreview = getTranslations(currentLang === 'de' ? 'de' : 'en').preview;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
      if (sectionRef.current && !sectionRef.current.contains(event.target)) {
        setSectionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const enabledCategories = Array.isArray(settings.categories)
    ? settings.categories
    : ['necessary', 'performance', 'functional', 'advertising'];

  const t = (key, fallback) => {
    if (currentLang === 'en' && settings[key]) return settings[key];
    return settings.translations?.[currentLang]?.[key] || settings[key] || fallback;
  };

  const tabLabels = {
    settings:
      currentLang === 'en'
        ? settings.settingsTabLabel || t('settings', 'Settings')
        : t('settings', currentLang === 'de' ? 'Einstellungen' : 'Paramètres'),
    cookies:
      currentLang === 'en'
        ? settings.cookiesTabLabel || t('cookies', 'Cookies')
        : t('cookies', 'Cookies'),
    policy:
      currentLang === 'en'
        ? settings.policyTabLabel || t('cookiePolicy', 'Policy')
        : t('cookiePolicy', currentLang === 'de' ? 'Richtlinie' : 'Politique'),
    mydata:
      currentLang === 'en'
        ? settings.myDataTabLabel || t('myData', 'Your Rights')
        : t('myData', currentLang === 'de' ? 'Ihre Rechte' : 'Vos droits'),
  };

  const bannerBg = settings.bannerBgColor || '#ffffff';
  const bannerText = settings.bannerTextColor || '#111827';
  const baseButtonBg = settings.buttonBgColor || '#0f1115';
  const baseButtonText = settings.buttonTextColor || '#ffffff';
  const isVariantB = Boolean(settings.abTestEnabled) && previewVariant === 'B';
  const buttonBg = isVariantB && settings.abVariantBButtonBg ? settings.abVariantBButtonBg : baseButtonBg;
  const buttonText = isVariantB && settings.abVariantBButtonText ? settings.abVariantBButtonText : baseButtonText;
  const linkColor = settings.linkColor || '#1d4ed8';
  const activeColor = settings.activeColor || '#1d4ed8';
  const radius = `${settings.buttonBorderRadius ?? 6}px`;
  const overlayBg = settings.overlayBgColor || 'rgba(15, 17, 21, 0.5)';
  const fontFamily = settings.fontFamily || 'DM Sans, sans-serif';
  const fontSize = `${settings.fontSize || 14}px`;
  const animationClass = `cs-anim-${settings.bannerAnimation || 'fade'}`;
  const animationDuration = SPEED_MS[settings.animationSpeed || 'normal'] || '320ms';
  const safeLogoUrl =
    typeof settings.bannerLogoUrl === 'string' &&
    (settings.bannerLogoUrl.startsWith('/') || /^https?:\/\//i.test(settings.bannerLogoUrl))
      ? settings.bannerLogoUrl
      : '';
  const sanitizedCustomCss =
    typeof settings.customCss === 'string'
      ? settings.customCss
          .replace(/<\/style/gi, '')
          .replace(/<script/gi, '')
          .replace(/expression\s*\(/gi, '')
          .replace(/javascript\s*:/gi, '')
      : '';

  const layout = settings.bannerLayout || (settings.bannerStyle === 'full' ? 'bar' : 'modal');

  const positionClass =
    previewDevice === 'mobile'
      ? 'items-end justify-center p-3'
      : layout === 'bar'
        ? settings.bannerPosition === 'top-bar'
          ? 'items-start justify-center p-4'
          : 'items-end justify-center p-4'
        : settings.bannerPosition === 'left' || settings.bannerPosition === 'bottom-left'
          ? 'items-end justify-start p-5'
          : settings.bannerPosition === 'right' || settings.bannerPosition === 'bottom-right'
            ? 'items-end justify-end p-5'
            : settings.bannerPosition === 'bottom-center'
              ? 'items-end justify-center p-5'
              : 'items-center justify-center p-6';

  const bannerWidthClass =
    previewDevice === 'mobile'
      ? 'w-full'
      : layout === 'bar'
        ? 'w-full max-w-[880px]'
        : layout === 'floating-card'
          ? 'w-full max-w-[390px]'
          : 'w-full max-w-[460px]';

  const resolvedBorderColor =
    settings.borderColor ||
    (settings.borderStyle === 'high-contrast' ? bannerText : 'rgba(15, 17, 21, 0.14)');
  const resolvedBorderWidth =
    settings.borderWidth !== undefined && Number.isFinite(Number(settings.borderWidth))
      ? Math.max(0, Math.min(8, Number(settings.borderWidth)))
      : settings.borderStyle === 'high-contrast'
        ? 2
        : 1;

  const borderStyleClass =
    settings.borderStyle === 'high-contrast'
      ? 'shadow-none'
      : settings.borderStyle === 'elevated'
        ? 'shadow-[0_30px_70px_-15px_rgba(0,0,0,0.45)]'
        : 'shadow-[0_22px_50px_-12px_rgba(0,0,0,0.34)]';

  const showFloatButton =
    settings.showFloatButton !== undefined ? Boolean(settings.showFloatButton) : true;
  const floatPos = settings.floatButtonPosition || 'bottom-left';
  const floatStyle = settings.floatButtonStyle || 'shield';
  const fallbackFloatLabel = uiPreview.defaultFloatLabel[currentLang] || uiPreview.defaultFloatLabel.en;
  const rawFloatLabel = settings.floatButtonLabel;
  const floatLabel =
    !rawFloatLabel || rawFloatLabel === 'Cookie Settings' || rawFloatLabel === 'Cookie-Einstellungen'
      ? fallbackFloatLabel
      : rawFloatLabel;
  const isFloatRight = floatPos === 'bottom-right';
  const isFloatMinimal = floatStyle === 'minimal';

  const toggleCategory = (cat) => {
    if (cat === 'necessary') return;
    setCookieChoices((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const categoryMeta = [
    {
      key: 'necessary',
      label: t('necessary', currentLang === 'de' ? 'Notwendig' : currentLang === 'fr' ? 'Nécessaire' : 'Necessary'),
      description: t(
        'necessaryDescription',
        currentLang === 'de'
          ? 'Für den technischen Betrieb der Website erforderlich und nicht deaktivierbar.'
          : currentLang === 'fr'
            ? 'Indispensable au fonctionnement technique du site et non désactivable.'
            : 'Required for core site functionality and cannot be disabled.'
      ),
    },
    {
      key: 'performance',
      label: t('performance', currentLang === 'de' ? 'Statistik' : currentLang === 'fr' ? 'Statistiques' : 'Analytics'),
      description: t(
        'performanceDescription',
        currentLang === 'de'
          ? 'Hilft uns zu verstehen, wie Besucher mit unserer Website interagieren.'
          : currentLang === 'fr'
            ? 'Nous aide à comprendre comment les visiteurs interagissent avec le site.'
            : 'Helps us understand how visitors interact with our website.'
      ),
    },
    {
      key: 'functional',
      label: t('functional', currentLang === 'de' ? 'Funktional' : currentLang === 'fr' ? 'Fonctionnel' : 'Functional'),
      description: t(
        'functionalDescription',
        currentLang === 'de'
          ? 'Ermöglicht erweiterte Funktionen und persönliche Einstellungen.'
          : currentLang === 'fr'
            ? 'Active des fonctionnalités avancées et la mémorisation de vos préférences.'
            : 'Enables enhanced functionality and personalization.'
      ),
    },
    {
      key: 'advertising',
      label: t('advertising', 'Marketing'),
      description: t(
        'advertisingDescription',
        currentLang === 'de'
          ? 'Wird genutzt, um relevante Inhalte und Kampagnen zu messen.'
          : currentLang === 'fr'
            ? 'Utilisé pour mesurer la portée des campagnes et proposer des contenus pertinents.'
            : 'Used to deliver relevant content and measure campaign effectiveness.'
      ),
    },
  ].filter((cat) => enabledCategories.includes(cat.key));

  const cookieInventory =
    Array.isArray(settings.cookies) && settings.cookies.length > 0
      ? settings.cookies
      : [
          {
            name: 'pixelcoda_shield_consent',
            provider: 'PixelCoda Shield',
            category: 'necessary',
            duration: currentLang === 'de' ? '1 Jahr' : currentLang === 'fr' ? '1 an' : '1 year',
            purpose:
              currentLang === 'de'
                ? 'Speichert den Einwilligungsstatus'
                : currentLang === 'fr'
                  ? 'Enregistre le statut du consentement'
                  : 'Stores current consent status',
          },
        ];

  const handleSimulatedDecision = (choices, action = 'update') => {
    if (choices) {
      setCookieChoices(choices);
    }
    onAuditDecision?.({
      action,
      preferences: choices || cookieChoices,
      abVariant: isVariantB ? 'B' : 'A',
    });
    setDismissed(true);
  };

  return (
    <div
      className={`mx-auto transition-all duration-300 ease-out ${
        previewDevice === 'mobile' ? 'w-full max-w-[390px]' : 'w-full max-w-[960px]'
      }`}
    >
      <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0d0f14] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)]">
        {/* Precision Studio Browser Frame */}
        <div className="flex h-11 items-center justify-between border-b border-white/10 bg-[#151821] px-4">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <div className="flex items-center gap-2 rounded-md border border-white/10 bg-[#0d0f14]/80 px-2.5 py-1 text-xs font-mono text-white/80 sm:px-3.5 min-w-0">
            <LockClosedIcon className="h-3.5 w-3.5 shrink-0 text-[#60a5fa]" aria-hidden="true" />
            <span className="max-w-[140px] truncate sm:max-w-[200px]">{domain || 'your-domain.com'}</span>
          </div>
          <div className="hidden w-14 text-right font-mono text-xs uppercase text-white/50 tabular-nums sm:block">
            {previewDevice === 'mobile' ? '390px' : '1280px'}
          </div>
        </div>

        {/* Simulated Realistic Client Website Viewport */}
        <div
          className={`relative overflow-hidden bg-[#f8f8f6] text-[#0f1115] transition-all duration-300 ${
            previewDevice === 'mobile' ? 'min-h-[590px] sm:min-h-[630px]' : 'min-h-[600px]'
          }`}
        >
          {/* Realistic Minimalist Editorial Host Website */}
          <div
            className={`pointer-events-none select-none transition-opacity duration-300 ${
              previewDevice === 'mobile' ? 'px-4 py-5' : 'px-6 py-6 sm:px-9'
            } ${
              isDismissed ? 'opacity-100' : 'opacity-90'
            }`}
            aria-hidden="true"
          >
            {/* Host Site Nav */}
            <div className="flex items-center justify-between gap-2 border-b border-[#0f1115]/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="inline-block h-3.5 w-3.5 rounded-xs bg-[#0f1115]" />
                <span className="font-display text-[13px] font-bold tracking-[0.14em] uppercase text-[#0f1115]">
                  NORDWERK
                </span>
              </div>
              {previewDevice === 'desktop' && (
                <div className="flex items-center gap-6 text-xs font-medium text-[#4b5563]">
                  <span>Architecture</span>
                  <span>Systems</span>
                  <span>Journal</span>
                  <span>Studio</span>
                </div>
              )}
              <span className="rounded-full border border-[#0f1115]/20 px-3 py-1 text-[11px] font-semibold text-[#0f1115] whitespace-nowrap">
                Start Project
              </span>
            </div>

            {/* Host Site Hero */}
            <div
              className={`mt-6 grid items-center gap-6 sm:mt-8 sm:gap-8 ${
                previewDevice === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'
              }`}
            >
              <div className={previewDevice === 'mobile' ? '' : 'col-span-7'}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1d4ed8]">
                  Editorial Systems · Berlin / Zürich
                </p>
                <h4
                  className={`mt-3 font-display font-bold leading-[1.1] tracking-tight text-[#0f1115] ${
                    previewDevice === 'mobile' ? 'text-xl' : 'text-2xl sm:text-[2.1rem]'
                  }`}
                >
                  Digital craftsmanship shaped by architectural clarity.
                </h4>
                <p className="mt-3 max-w-md text-[13px] leading-relaxed text-[#4b5563]">
                  We design high-contrast web platforms, interactive brand spaces, and accessible design systems built for longevity.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f1115] px-4 py-2 text-xs font-semibold text-white">
                    <span>Selected Works</span>
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#0f1115]/18 px-4 py-2 text-xs font-semibold text-[#0f1115]">
                    Manifesto
                  </span>
                </div>
              </div>

              {previewDevice === 'desktop' && (
                <div className="col-span-5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#0f1115]/10 bg-[#0d0f14] p-5 text-white">
                    <div
                      className="absolute inset-0 opacity-65"
                      style={{
                        background:
                          'radial-gradient(circle at 72% 28%, rgba(37, 99, 235, 0.55), transparent 60%), radial-gradient(circle at 20% 80%, rgba(255,255,255,0.12), transparent 55%)',
                      }}
                    />
                    <div className="relative flex h-full flex-col justify-between">
                      <div className="flex items-center justify-between font-mono text-[11px] text-white/60">
                        <span>INDEX 26</span>
                        <span>48°N 11°E</span>
                      </div>
                      <svg viewBox="0 0 180 70" className="w-full opacity-90">
                        <circle cx="54" cy="35" r="24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                        <circle cx="90" cy="35" r="24" fill="none" stroke="#60a5fa" strokeWidth="1.2" />
                        <circle cx="126" cy="35" r="24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                      </svg>
                      <div className="flex items-end justify-between">
                        <span className="font-display text-[13px] font-semibold tracking-tight text-white">
                          Monolith Design System
                        </span>
                        <span className="font-mono text-[11px] text-[#93c5fd]">01/04</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Host Site Index Strip */}
            <div
              className={`mt-9 grid gap-4 border-t border-[#0f1115]/10 pt-6 ${
                previewDevice === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'
              }`}
            >
              {[
                { num: '01', title: 'Spatial Typography', desc: 'Fluid editorial grid scales' },
                { num: '02', title: 'Motion Choreography', desc: 'Compositor-only 60fps reveals' },
                { num: '03', title: 'WCAG AA+ Standards', desc: 'Verified inclusive interfaces' },
              ].map((col) => (
                <div key={col.num} className="space-y-1">
                  <span className="font-mono text-[11px] text-[#1d4ed8]">{col.num}</span>
                  <p className="font-display text-[13px] font-bold text-[#0f1115]">{col.title}</p>
                  <p className="text-xs leading-snug text-[#4b5563]">{col.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Consent Saved & 2-Click Content Blocker Overlay when Banner Dismissed */}
          {isDismissed && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#090b10]/10 p-4 pb-20 text-center backdrop-blur-[1px] sm:gap-4 sm:p-6">
              <div className="pointer-events-auto max-w-sm rounded-2xl border border-[#0f1115]/12 bg-white/95 p-5 shadow-2xl backdrop-blur-md">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
                  {uiPreview.consentSavedEyebrow} · {String(settings.complianceFramework || 'gdpr').toUpperCase()} v{settings.consentVersion || 1}
                </p>
                <h4 className="mt-1.5 font-display text-base font-bold text-[#0f1115]">
                  {uiPreview.minimizedTitle[currentLang] || uiPreview.minimizedTitle.en}
                </h4>
                <p className="mt-1 text-[13px] leading-relaxed text-[#4b5563]">
                  {showFloatButton
                    ? uiPreview.minimizedFloatOn[currentLang] || uiPreview.minimizedFloatOn.en
                    : uiPreview.minimizedFloatOff[currentLang] || uiPreview.minimizedFloatOff.en}
                </p>
                <button
                  type="button"
                  onClick={() => setDismissed(false)}
                  className="mt-3 inline-flex min-h-[38px] items-center rounded-full bg-[#0f1115] px-5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1f2937]"
                >
                  {uiPreview.reopenBanner[currentLang] || uiPreview.reopenBanner.en}
                </button>
              </div>

              {settings.contentBlockerEnabled !== false && (
                <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-[#0f1115]/14 bg-white/95 p-4 text-center shadow-xl">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#4b5563]">
                    <span>2-Click Media Blocker</span>
                    <span className={cookieChoices.functional ? 'text-[#047857] font-semibold' : 'text-[#b45309] font-semibold'}>
                      {cookieChoices.functional ? 'UNBLOCKED (YouTube)' : 'BLOCKED (YouTube)'}
                    </span>
                  </div>
                  {!cookieChoices.functional ? (
                    <div className="mt-2">
                      <p className="text-xs font-bold text-[#0f1115]">
                        {settings.contentBlockerTitle || 'External media blocked for your privacy'}
                      </p>
                      <p className="mt-1 text-[11px] text-[#4b5563]">
                        {settings.contentBlockerText || 'Loading this embedded content transfers data to third-party servers.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...cookieChoices, functional: true };
                          setCookieChoices(next);
                          onAuditDecision?.({
                            action: 'update',
                            preferences: next,
                            abVariant: isVariantB ? 'B' : 'A',
                          });
                        }}
                        className="mt-2.5 inline-flex min-h-[34px] items-center rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                        style={{ backgroundColor: buttonBg, color: buttonText, borderRadius: radius }}
                      >
                        {settings.contentBlockerButtonLabel || 'Load Content & Consent'}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 rounded-lg bg-[#0f1115] px-3 py-3 text-xs text-white/90">
                      ▶ Embedded Player Active (Functional Consent Granted)
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Live Floating Reopen Button (when banner dismissed) */}
          {isDismissed && showFloatButton && (
            <button
              type="button"
              onClick={() => {
                setDismissed(false);
                onToggleDetailedView?.(true);
              }}
              aria-label={floatLabel}
              title={floatLabel}
              className={`absolute bottom-4 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 shadow-[0_14px_30px_-6px_rgba(15,17,21,0.38)] transition-transform duration-200 hover:-translate-y-0.5 ${
                isFloatRight ? 'right-4' : 'left-4'
              } ${
                floatStyle === 'shield'
                  ? 'h-12 w-12 rounded-full'
                  : floatStyle === 'pill'
                    ? 'rounded-full px-4 text-xs font-semibold'
                    : 'px-3.5 text-xs font-semibold'
              }`}
              style={{
                backgroundColor: isFloatMinimal ? bannerBg : buttonBg,
                color: isFloatMinimal ? bannerText : buttonText,
                border: isFloatMinimal
                  ? '1px solid rgba(15,17,21,0.2)'
                  : '1px solid rgba(255,255,255,0.16)',
                borderRadius: floatStyle === 'minimal' ? radius : undefined,
                fontFamily,
              }}
            >
              <ShieldCheckIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {floatStyle !== 'shield' && <span className="whitespace-nowrap">{floatLabel}</span>}
            </button>
          )}

          {/* Overlay Scrim + Active Cookie Banner */}
          {!isDismissed && (
            <div
              className={`absolute inset-0 flex transition-all duration-300 ${positionClass}`}
              style={{
                backgroundColor:
                  showDetailedView || layout === 'modal' ? overlayBg : 'rgba(15, 17, 21, 0.16)',
                backdropFilter:
                  (showDetailedView || layout === 'modal') && settings.overlayBlur
                    ? 'blur(5px)'
                    : 'none',
              }}
            >
              {/* Live Accessible Cookie Banner */}
              {sanitizedCustomCss && (
                <style dangerouslySetInnerHTML={{ __html: `.cs-preview-banner-scope { } ${sanitizedCustomCss}` }} />
              )}
              <div
                key={`${animationKey}-${showDetailedView ? 'detail' : 'compact'}-${settings.bannerAnimation}-${layout}-${isVariantB ? 'B' : 'A'}`}
                role="dialog"
                aria-modal={showDetailedView || layout === 'modal' ? 'true' : 'false'}
                aria-labelledby="preview-banner-title"
                className={`cs-preview-banner-scope cs-dialog ${bannerWidthClass} ${animationClass} ${borderStyleClass} overflow-hidden rounded-xl`}
                style={{
                  backgroundColor: bannerBg,
                  color: bannerText,
                  borderStyle: 'solid',
                  borderWidth: `${resolvedBorderWidth}px`,
                  borderColor: resolvedBorderColor,
                  fontFamily,
                  fontSize,
                  animationDuration,
                }}
              >
                {/* Banner Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 px-4 py-2.5 sm:px-5 sm:py-3">
                  <div className="relative shrink-0" ref={langRef}>
                    <button
                      type="button"
                      onClick={() => setLangMenuOpen((v) => !v)}
                      aria-haspopup="listbox"
                      aria-expanded={langMenuOpen}
                      aria-label={uiPreview.selectLangAria}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded px-1.5 text-xs font-semibold transition-opacity hover:opacity-80 whitespace-nowrap"
                      style={{ color: linkColor }}
                    >
                      <GlobeAltIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{LANGUAGE_META[currentLang]?.label || 'English'}</span>
                      <ChevronDownIcon className="h-3 w-3" aria-hidden="true" />
                    </button>

                    {langMenuOpen && (
                      <div
                        role="listbox"
                        className="absolute left-0 top-9 z-30 w-36 overflow-hidden rounded-lg border border-black/14 bg-white py-1 shadow-lg"
                      >
                        {Object.entries(LANGUAGE_META).map(([code, meta]) => (
                          <button
                            key={code}
                            type="button"
                            role="option"
                            aria-selected={currentLang === code}
                            onClick={() => {
                              onPreviewLangChange?.(code);
                              setLangMenuOpen(false);
                            }}
                            className={`flex min-h-[40px] sm:min-h-0 w-full items-center justify-between px-3 py-2 text-left text-xs text-[#0f1115] transition-colors hover:bg-[#f5f6f8] ${
                              currentLang === code ? 'font-semibold' : ''
                            }`}
                          >
                            <span>{meta.label}</span>
                            {currentLang === code && (
                              <CheckIcon className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    {safeLogoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={safeLogoUrl}
                        alt="Brand logo"
                        className="h-6 w-auto max-w-[110px] object-contain"
                      />
                    )}
                    <span className="truncate text-[11px] font-medium underline underline-offset-2" style={{ color: linkColor }}>
                      {t('privacyTerms', 'Privacy Policy · Imprint')}
                    </span>
                    {!settings.hideBranding && (
                      <span className="hidden sm:inline font-mono text-[10px] opacity-55">
                        Shield v{settings.consentVersion || 1}
                      </span>
                    )}
                    {showDetailedView && (
                      <button
                        type="button"
                        onClick={() => onToggleDetailedView?.(false)}
                        className="inline-flex h-10 w-10 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100"
                        style={{ color: bannerText }}
                        aria-label={uiPreview.closePrefsAria}
                      >
                        <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {!showDetailedView ? (
                  /* COMPACT BANNER VIEW */
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        id="preview-banner-title"
                        className="text-[1.05em] font-bold tracking-tight sm:text-[1.08em]"
                        style={{ color: bannerText }}
                      >
                        {t('weUseCookies', currentLang === 'de' ? 'Ihre Privatsphäre-Einstellungen' : 'Your Privacy Preferences')}
                      </h3>
                      {isVariantB && (
                        <span className="rounded-full bg-black/10 px-2 py-0.5 font-mono text-[10px] font-bold">
                          A/B: B
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-[0.9em] leading-relaxed opacity-90 sm:text-[0.92em]" style={{ color: bannerText }}>
                      {isVariantB && settings.abVariantBMessage
                        ? settings.abVariantBMessage
                        : t('bannerMessage', 'We use cookies to enhance your experience.')}
                    </p>

                    {/* Category Switches */}
                    <div
                      className={`mt-4 grid gap-x-5 gap-y-2 border-y border-black/10 py-3 ${
                        previewDevice === 'mobile'
                          ? 'grid-cols-1'
                          : layout === 'bar'
                            ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4'
                            : 'grid-cols-1 sm:grid-cols-2'
                      }`}
                    >
                      {categoryMeta.map((cat) => {
                        const isLocked = cat.key === 'necessary';
                        const isOn = isLocked || cookieChoices[cat.key];
                        return (
                          <button
                            key={cat.key}
                            type="button"
                            role="switch"
                            aria-checked={isOn}
                            aria-label={cat.label}
                            onClick={() => toggleCategory(cat.key)}
                            disabled={isLocked}
                            className={`flex min-h-[36px] items-center justify-between text-left text-[0.86em] font-medium ${
                              isLocked ? 'cursor-default opacity-85' : 'cursor-pointer'
                            }`}
                            style={{ color: bannerText }}
                          >
                            <span className="truncate pr-2">{cat.label}</span>
                            <span
                              className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200"
                              style={{
                                backgroundColor: isOn ? activeColor : 'rgba(15, 17, 21, 0.22)',
                              }}
                            >
                              <span
                                className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                  isOn ? 'translate-x-4.5' : 'translate-x-0.5'
                                }`}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* BITV / DSGVO Action Buttons */}
                    <div
                      className={`mt-4 flex flex-wrap gap-2 ${
                        previewDevice === 'mobile' ? 'flex-col' : 'flex-col sm:flex-row'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleDetailedView?.(true)}
                        className={`min-h-[42px] flex-1 border px-3 py-2 text-center text-xs font-semibold leading-tight transition-opacity hover:opacity-85 ${
                          previewDevice === 'mobile' ? '' : 'sm:whitespace-nowrap'
                        }`}
                        style={{
                          borderColor: activeColor,
                          color: activeColor,
                          borderRadius: radius,
                          backgroundColor: 'transparent',
                        }}
                      >
                        {t('settingsLabel', t('customize', 'Preferences'))}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSimulatedDecision(
                            {
                              necessary: true,
                              performance: false,
                              functional: false,
                              advertising: false,
                            },
                            'deny'
                          )
                        }
                        className={`min-h-[42px] flex-1 px-3 py-2 text-center text-xs font-semibold leading-tight transition-opacity hover:opacity-90 ${
                          previewDevice === 'mobile' ? '' : 'sm:whitespace-nowrap'
                        }`}
                        style={{
                          backgroundColor: settings.equalButtons ? buttonBg : '#18181b',
                          color: settings.equalButtons ? buttonText : '#ffffff',
                          borderRadius: radius,
                        }}
                      >
                        {isVariantB && settings.abVariantBDenyLabel
                          ? settings.abVariantBDenyLabel
                          : t('denyAllLabel', t('reject', 'Reject All'))}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSimulatedDecision(
                            {
                              necessary: true,
                              performance: true,
                              functional: true,
                              advertising: true,
                            },
                            'accept_all'
                          )
                        }
                        className={`min-h-[42px] flex-1 px-3 py-2 text-center text-xs font-semibold leading-tight transition-opacity hover:opacity-90 ${
                          previewDevice === 'mobile' ? '' : 'sm:whitespace-nowrap'
                        }`}
                        style={{
                          backgroundColor: buttonBg,
                          color: buttonText,
                          borderRadius: radius,
                        }}
                      >
                        {isVariantB && settings.abVariantBAcceptLabel
                          ? settings.abVariantBAcceptLabel
                          : t('acceptAllLabel', t('acceptAll', 'Accept All'))}
                      </button>
                    </div>
                  </div>
                ) : (
                  /* DETAILED PREFERENCES VIEW */
                  <div className="flex max-h-[430px] flex-col sm:max-h-[480px]">
                    <div className="border-b border-black/10 px-4 py-3 sm:px-5">
                      <div className="relative" ref={sectionRef}>
                        <button
                          type="button"
                          onClick={() => setSectionMenuOpen((open) => !open)}
                          aria-haspopup="listbox"
                          aria-expanded={sectionMenuOpen}
                          aria-label={
                            uiPreview.selectSectionAria[currentLang] || uiPreview.selectSectionAria.en
                          }
                          className="flex min-h-[40px] w-full items-center justify-between gap-2 border border-black/15 bg-black/[0.03] px-3.5 py-2 text-left text-[13px] font-semibold transition-colors hover:bg-black/[0.06]"
                          style={{ color: bannerText, borderRadius: radius }}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span
                              className="inline-block h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: activeColor }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{tabLabels[activeTab]}</span>
                          </span>
                          <ChevronDownIcon
                            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                              sectionMenuOpen ? 'rotate-180' : ''
                            }`}
                            style={{ color: bannerText }}
                            aria-hidden="true"
                          />
                        </button>

                        {sectionMenuOpen && (
                          <div
                            role="listbox"
                            aria-label="Cookie preference sections"
                            className="absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden border border-black/15 bg-white py-1 shadow-xl"
                            style={{ borderRadius: radius }}
                          >
                            {[
                              { id: 'settings', label: tabLabels.settings },
                              { id: 'cookies', label: tabLabels.cookies },
                              { id: 'policy', label: tabLabels.policy },
                              { id: 'mydata', label: tabLabels.mydata },
                            ].map((tab) => {
                              const isActive = activeTab === tab.id;
                              return (
                                <button
                                  key={tab.id}
                                  type="button"
                                  role="option"
                                  aria-selected={isActive}
                                  onClick={() => {
                                    setActiveTab(tab.id);
                                    setSectionMenuOpen(false);
                                  }}
                                  className="flex min-h-[38px] w-full items-center justify-between px-3.5 py-2 text-left text-[13px] text-[#0f1115] transition-colors hover:bg-[#f5f6f8]"
                                  style={{
                                    fontWeight: isActive ? 700 : 500,
                                    color: isActive ? activeColor : '#0f1115',
                                  }}
                                >
                                  <span>{tab.label}</span>
                                  {isActive && (
                                    <CheckIcon className="h-4 w-4 shrink-0" style={{ color: activeColor }} aria-hidden="true" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    <div role="tabpanel" className="studio-scroll flex-1 overflow-y-auto px-5 py-4">
                      {activeTab === 'settings' && (
                        <div className="divide-y divide-black/10">
                          {categoryMeta.map((cat) => {
                            const isLocked = cat.key === 'necessary';
                            const isOn = isLocked || cookieChoices[cat.key];
                            return (
                              <div key={cat.key} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-xs font-bold" style={{ color: bannerText }}>
                                      {cat.label}
                                    </h4>
                                      {isLocked && (
                                        <span className="text-[11px] opacity-75">
                                          · {uiPreview.alwaysActive[currentLang] || uiPreview.alwaysActive.en}
                                        </span>
                                      )}
                                    </div>
                                    <p className="mt-1 text-[12px] leading-relaxed opacity-85" style={{ color: bannerText }}>
                                      {cat.description}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    role="switch"
                                    aria-checked={isOn}
                                    onClick={() => toggleCategory(cat.key)}
                                    disabled={isLocked}
                                    className={`relative mt-0.5 inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                      isLocked ? 'cursor-default opacity-80' : 'cursor-pointer'
                                    }`}
                                    style={{
                                      backgroundColor: isOn ? activeColor : 'rgba(15, 17, 21, 0.22)',
                                    }}
                                    aria-label={`Toggle ${cat.label}`}
                                  >
                                    <span
                                      className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                        isOn ? 'translate-x-5' : 'translate-x-0.5'
                                      }`}
                                    />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {activeTab === 'cookies' && (
                          <div>
                            <p className="mb-3 text-[12px] leading-relaxed opacity-85" style={{ color: bannerText }}>
                              {t(
                                'cookieListDescription',
                                'Detailed overview of all cookies currently active on this website.'
                              )}
                            </p>
                            <div className="divide-y divide-black/10 border-y border-black/10">
                              {cookieInventory.map((cookie, idx) => (
                                <div
                                  key={`${cookie.name}-${idx}`}
                                  className={`py-2.5 text-[11px] ${
                                    previewDevice === 'mobile'
                                      ? 'flex flex-col gap-1'
                                      : 'flex flex-col gap-1 sm:grid sm:grid-cols-12 sm:items-center sm:gap-2'
                                  }`}
                                >
                                  <div className={previewDevice === 'mobile' ? 'flex items-center justify-between gap-2' : 'contents'}>
                                    <span className="truncate font-mono font-semibold sm:col-span-4" style={{ color: bannerText }}>
                                      {cookie.name}
                                    </span>
                                    {previewDevice === 'mobile' && (
                                      <span className="shrink-0 font-mono opacity-80 tabular-nums" style={{ color: bannerText }}>
                                        {cookie.duration}
                                      </span>
                                    )}
                                  </div>
                                  <span className="opacity-85 sm:col-span-5" style={{ color: bannerText }}>
                                    {cookie.purpose}
                                  </span>
                                  {previewDevice !== 'mobile' && (
                                    <span className="font-mono opacity-80 tabular-nums sm:col-span-3 sm:text-right" style={{ color: bannerText }}>
                                      {cookie.duration}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {activeTab === 'policy' && (
                          <div className="space-y-3 text-xs leading-relaxed opacity-90" style={{ color: bannerText }}>
                            <p>
                              {currentLang === 'en'
                                ? settings.cookiePolicyText || t('cookiePolicyDescription', '')
                                : settings.translations?.[currentLang]?.cookiePolicyDescription ||
                                  settings.cookiePolicyText ||
                                  ''}
                            </p>
                            <p>
                              {currentLang === 'en'
                                ? settings.cookieDescriptionText || t('cookieDescription', '')
                                : settings.translations?.[currentLang]?.cookieDescription ||
                                  settings.cookieDescriptionText ||
                                  ''}
                            </p>
                            <div className="flex gap-4 pt-2 text-[11px] font-semibold underline">
                              <Link href={settings.privacyUrl || '/datenschutz'} style={{ color: linkColor }}>
                                {uiPreview.privacyLinkLabel[currentLang] || uiPreview.privacyLinkLabel.en}
                              </Link>
                              <Link href={settings.imprintUrl || '/impressum'} style={{ color: linkColor }}>
                                {uiPreview.imprintLinkLabel[currentLang] || uiPreview.imprintLinkLabel.en}
                              </Link>
                            </div>
                          </div>
                        )}

                        {activeTab === 'mydata' && (
                          <div className="space-y-3">
                            <p className="text-xs leading-relaxed opacity-90" style={{ color: bannerText }}>
                              {t(
                                'gdprRights',
                                'Under GDPR, you have the right to access, rectify, and erase your personal data.'
                              )}
                            </p>
                            <button
                              type="button"
                              onClick={() => setDataRequested(true)}
                              className="min-h-[38px] border px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-80"
                              style={{
                                borderColor: activeColor,
                                color: activeColor,
                                borderRadius: radius,
                              }}
                            >
                              {dataRequested
                                ? uiPreview.proofLogged[currentLang] || uiPreview.proofLogged.en
                                : t('requestData', 'View Consent Proof')}
                            </button>
                          </div>
                        )}
                    </div>

                    {/* Detailed Footer */}
                    <div
                      className={`flex gap-2 border-t border-black/10 px-4 py-3 sm:px-5 sm:py-3.5 ${
                        previewDevice === 'mobile'
                          ? 'flex-col-reverse items-stretch'
                          : 'flex-col-reverse items-stretch sm:flex-row sm:flex-wrap sm:items-center sm:justify-end'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSimulatedDecision(cookieChoices, 'update')}
                        className="min-h-[42px] border border-black/20 px-4 py-2 text-center text-xs font-semibold leading-tight transition-opacity hover:opacity-80 sm:min-h-[40px]"
                        style={{ color: bannerText, borderRadius: radius }}
                      >
                        {t('saveLabel', 'Save Settings')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSimulatedDecision(
                            {
                              necessary: true,
                              performance: true,
                              functional: true,
                              advertising: true,
                            },
                            'accept_all'
                          )
                        }
                        className="min-h-[42px] px-4 py-2 text-center text-xs font-semibold leading-tight transition-opacity hover:opacity-90 sm:min-h-[40px]"
                        style={{
                          backgroundColor: buttonBg,
                          color: buttonText,
                          borderRadius: radius,
                        }}
                      >
                        {isVariantB && settings.abVariantBAcceptLabel
                          ? settings.abVariantBAcceptLabel
                          : t('acceptAllLabel', 'Accept All')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}