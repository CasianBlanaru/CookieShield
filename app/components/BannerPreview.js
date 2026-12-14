'use client';

import { useState, useEffect, useRef } from 'react';
import {
  ChevronDownIcon,
  XMarkIcon,
  LockClosedIcon,
  GlobeAltIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';

const LANGUAGE_META = {
  de: { label: 'Deutsch', short: 'DE' },
  en: { label: 'English', short: 'EN' },
  fr: { label: 'Français', short: 'FR' },
};

const COOKIE_ROWS = [
  { name: 'cookie_consent', provider: 'CookieShield', duration: '1 year', purpose: 'Stores consent preferences' },
  { name: 'session_id', provider: 'First-party', duration: 'Session', purpose: 'Maintains active session state' },
];

export default function BannerPreview({
  settings,
  showDetailedView,
  onToggleDetailedView,
  previewDevice = 'desktop',
  previewLang,
  onPreviewLangChange,
  animationKey = 0,
}) {
  const [activeTab, setActiveTab] = useState('settings');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [dataRequested, setDataRequested] = useState(false);
  const [cookieChoices, setCookieChoices] = useState({
    necessary: true,
    performance: false,
    functional: false,
    advertising: false,
  });
  const langRef = useRef(null);

  const currentLang = previewLang || settings.forcedLang || 'de';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangMenuOpen(false);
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
      currentLang === 'de'
        ? settings.settingsTabLabel || t('settings', 'Einstellungen')
        : t('settings', settings.settingsTabLabel || 'Settings'),
    cookies:
      currentLang === 'de'
        ? settings.cookiesTabLabel || t('cookies', 'Cookies')
        : t('cookies', settings.cookiesTabLabel || 'Cookies'),
    policy:
      currentLang === 'de'
        ? settings.policyTabLabel || t('cookiePolicy', 'Cookie-Richtlinie')
        : t('cookiePolicy', settings.policyTabLabel || 'Cookie Policy'),
    mydata:
      currentLang === 'de'
        ? settings.myDataTabLabel || t('myData', 'Meine Daten')
        : t('myData', settings.myDataTabLabel || 'My Data'),
  };

  const bannerBg = settings.bannerBgColor || '#ffffff';
  const bannerText = settings.bannerTextColor || '#18181b';
  const buttonBg = settings.buttonBgColor || '#2563eb';
  const buttonText = settings.buttonTextColor || '#ffffff';
  const linkColor = settings.linkColor || '#2563eb';
  const activeColor = settings.activeColor || '#2563eb';
  const radius = `${settings.buttonBorderRadius ?? 6}px`;
  const overlayBg = settings.overlayBgColor || 'rgba(15, 17, 21, 0.45)';
  const fontFamily = settings.fontFamily || 'DM Sans, sans-serif';
  const animationClass = `cs-anim-${settings.bannerAnimation || 'fade'}`;

  const positionClass =
    previewDevice === 'mobile' || settings.bannerStyle === 'full'
      ? 'items-end justify-center p-3'
      : settings.bannerPosition === 'left'
        ? 'items-center justify-start p-8'
        : settings.bannerPosition === 'right'
          ? 'items-center justify-end p-8'
          : 'items-center justify-center p-6';

  const bannerWidthClass =
    previewDevice === 'mobile'
      ? 'w-full'
      : settings.bannerStyle === 'full'
        ? 'w-full max-w-[780px]'
        : 'w-full max-w-[440px]';

  const toggleCategory = (cat) => {
    if (cat === 'necessary') return;
    setCookieChoices((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const categoryMeta = [
    {
      key: 'necessary',
      label: t('necessary', currentLang === 'de' ? 'Notwendig' : 'Necessary'),
      description: t(
        'necessaryDescription',
        currentLang === 'de'
          ? 'Für den technischen Betrieb der Website erforderlich und nicht deaktivierbar.'
          : 'Required for core site functionality and cannot be disabled.'
      ),
    },
    {
      key: 'performance',
      label: t('performance', 'Performance'),
      description: t(
        'performanceDescription',
        currentLang === 'de'
          ? 'Hilft uns zu verstehen, wie Besucher mit unserer Website interagieren.'
          : 'Helps us understand how visitors interact with our website.'
      ),
    },
    {
      key: 'functional',
      label: t('functional', currentLang === 'de' ? 'Funktional' : 'Functional'),
      description: t(
        'functionalDescription',
        currentLang === 'de'
          ? 'Ermöglicht erweiterte Funktionen und persönliche Einstellungen.'
          : 'Enables enhanced functionality and personalization.'
      ),
    },
    {
      key: 'advertising',
      label: t('advertising', currentLang === 'de' ? 'Werbung' : 'Advertising'),
      description: t(
        'advertisingDescription',
        currentLang === 'de'
          ? 'Wird genutzt, um relevante Inhalte und Kampagnen zu messen.'
          : 'Used to deliver relevant content and measure campaign effectiveness.'
      ),
    },
  ].filter((cat) => enabledCategories.includes(cat.key));

  return (
    <div
      className={`mx-auto transition-all duration-300 ease-out ${
        previewDevice === 'mobile' ? 'w-full max-w-[390px]' : 'w-full max-w-[920px]'
      }`}
    >
      {/* Clean Architectural Browser Frame */}
      <div className="overflow-hidden rounded-xl border border-[#0f1115]/10 bg-white shadow-[0_24px_60px_-20px_rgba(15,17,21,0.16)]">
        {/* Browser Chrome */}
        <div className="flex h-10 items-center justify-between border-b border-[#0f1115]/8 bg-[#fafbfc] px-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0f1115]/12" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#0f1115]/12" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#0f1115]/12" />
          </div>
          <div className="flex items-center gap-1.5 rounded-md bg-white px-3 py-1 text-[11px] font-mono text-[#525866] border border-[#0f1115]/8">
            <LockClosedIcon className="h-3 w-3 text-[#7b8291]" />
            <span>your-domain.com</span>
          </div>
          <div className="w-10 text-right text-[10px] font-mono uppercase text-[#7b8291]">
            {previewDevice === 'mobile' ? '390' : '1280'}
          </div>
        </div>

        {/* Simulated Host Website Viewport */}
        <div
          className={`relative overflow-hidden bg-white transition-all duration-300 ${
            previewDevice === 'mobile' ? 'min-h-[640px]' : 'min-h-[600px]'
          }`}
        >
          {/* Minimal Editorial Website Mockup behind the Banner */}
          <div className="pointer-events-none select-none px-8 py-6 opacity-80">
            <div className="flex items-center justify-between border-b border-[#0f1115]/6 pb-4">
              <div className="h-4 w-24 rounded bg-[#0f1115]/12" />
              {previewDevice === 'desktop' && (
                <div className="flex gap-6">
                  <div className="h-2.5 w-12 rounded bg-[#0f1115]/8" />
                  <div className="h-2.5 w-14 rounded bg-[#0f1115]/8" />
                  <div className="h-2.5 w-10 rounded bg-[#0f1115]/8" />
                  <div className="h-2.5 w-12 rounded bg-[#0f1115]/8" />
                </div>
              )}
              <div className="h-7 w-20 rounded-md bg-[#0f1115]/10" />
            </div>

            <div className={`mt-10 grid gap-8 ${previewDevice === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
              <div className={previewDevice === 'mobile' ? '' : 'col-span-7'}>
                <div className="h-3 w-28 rounded bg-[#0f1115]/10 mb-5" />
                <div className="h-8 w-5/6 rounded bg-[#0f1115]/14 mb-3" />
                <div className="h-8 w-3/5 rounded bg-[#0f1115]/12 mb-6" />
                <div className="space-y-2.5">
                  <div className="h-2.5 w-full rounded bg-[#0f1115]/7" />
                  <div className="h-2.5 w-11/12 rounded bg-[#0f1115]/7" />
                  <div className="h-2.5 w-4/5 rounded bg-[#0f1115]/7" />
                </div>
                <div className="mt-8 flex gap-3">
                  <div className="h-9 w-28 rounded-md bg-[#0f1115]/12" />
                  <div className="h-9 w-24 rounded-md border border-[#0f1115]/10" />
                </div>
              </div>
              {previewDevice === 'desktop' && (
                <div className="col-span-5">
                  <div className="aspect-[4/3] w-full rounded-xl bg-gradient-to-br from-[#eef0f3] to-[#e4e7ec]" />
                </div>
              )}
            </div>

            <div className="mt-12 grid grid-cols-3 gap-5 border-t border-[#0f1115]/6 pt-8">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2.5">
                  <div className="h-20 rounded-lg bg-[#f3f4f6]" />
                  <div className="h-2.5 w-2/3 rounded bg-[#0f1115]/10" />
                  <div className="h-2 w-full rounded bg-[#0f1115]/6" />
                </div>
              ))}
            </div>
          </div>

          {/* Overlay Scrim */}
          <div
            className={`absolute inset-0 flex transition-all duration-300 ${positionClass}`}
            style={{
              backgroundColor: showDetailedView ? overlayBg : 'rgba(15, 17, 21, 0.18)',
              backdropFilter: showDetailedView && settings.overlayBlur ? 'blur(5px)' : 'none',
            }}
          >
            {/* Actual Live Cookie Banner */}
            <div
              key={`${animationKey}-${showDetailedView ? 'detail' : 'compact'}-${settings.bannerAnimation}`}
              className={`${bannerWidthClass} ${animationClass} overflow-hidden rounded-xl shadow-[0_24px_50px_-12px_rgba(0,0,0,0.28)] border border-black/8`}
              style={{
                backgroundColor: bannerBg,
                color: bannerText,
                fontFamily,
              }}
            >
              {/* Banner Top Row */}
              <div className="flex items-center justify-between border-b border-black/6 px-5 py-3">
                <div className="relative" ref={langRef}>
                  <button
                    type="button"
                    onClick={() => setLangMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80 whitespace-nowrap"
                    style={{ color: linkColor }}
                  >
                    <GlobeAltIcon className="h-3.5 w-3.5" />
                    <span>{LANGUAGE_META[currentLang]?.label || 'Deutsch'}</span>
                    <ChevronDownIcon className="h-3 w-3" />
                  </button>

                  {langMenuOpen && (
                    <div className="absolute left-0 top-7 z-30 w-32 overflow-hidden rounded-lg border border-black/10 bg-white py-1 shadow-lg">
                      {Object.entries(LANGUAGE_META).map(([code, meta]) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            onPreviewLangChange?.(code);
                            setLangMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs text-[#0f1115] transition-colors hover:bg-[#f5f6f8] ${
                            currentLang === code ? 'font-semibold' : ''
                          }`}
                        >
                          <span>{meta.label}</span>
                          {currentLang === code && <CheckIcon className="h-3.5 w-3.5 text-[#2563eb]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="truncate text-[11px]" style={{ color: linkColor }}>
                    {t('privacyTerms', 'Privacy Policy · Imprint')}
                  </span>
                  {showDetailedView && (
                    <button
                      type="button"
                      onClick={() => onToggleDetailedView?.(false)}
                      className="rounded p-0.5 opacity-50 transition-opacity hover:opacity-100"
                      style={{ color: bannerText }}
                      aria-label="Close preferences"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {!showDetailedView ? (
                /* COMPACT BANNER VIEW */
                <div className="p-5">
                  <h3 className="text-[15px] font-semibold tracking-tight" style={{ color: bannerText }}>
                    {t('weUseCookies', currentLang === 'de' ? 'Wir verwenden Cookies' : 'We use cookies')}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed opacity-80" style={{ color: bannerText }}>
                    {t(
                      'bannerMessage',
                      'We use cookies to enhance your experience. By continuing, you agree to our use of cookies.'
                    )}
                  </p>

                  {/* Category Quick Toggles */}
                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-y border-black/6 py-3.5">
                    {categoryMeta.map((cat) => {
                      const isLocked = cat.key === 'necessary';
                      const isOn = isLocked || cookieChoices[cat.key];
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => toggleCategory(cat.key)}
                          disabled={isLocked}
                          className={`flex items-center justify-between text-left text-xs font-medium ${
                            isLocked ? 'cursor-default opacity-85' : 'cursor-pointer'
                          }`}
                          style={{ color: bannerText }}
                        >
                          <span className="truncate pr-2">{cat.label}</span>
                          <span
                            className="relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition-colors duration-200"
                            style={{
                              backgroundColor: isOn ? activeColor : 'rgba(15, 17, 21, 0.16)',
                            }}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                isOn ? 'translate-x-4' : 'translate-x-0.5'
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Banner Actions */}
                  <div className={`mt-4 flex gap-2 ${previewDevice === 'mobile' ? 'flex-col' : 'flex-row'}`}>
                    <button
                      type="button"
                      onClick={() => onToggleDetailedView?.(true)}
                      className="flex-1 border px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-85 whitespace-nowrap"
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
                      className="flex-1 bg-[#18181b] px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap"
                      style={{ borderRadius: radius }}
                    >
                      {t('denyAllLabel', t('reject', 'Reject All'))}
                    </button>
                    <button
                      type="button"
                      className="flex-1 px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                      style={{
                        backgroundColor: buttonBg,
                        color: buttonText,
                        borderRadius: radius,
                      }}
                    >
                      {t('acceptAllLabel', t('acceptAll', 'Accept All'))}
                    </button>
                  </div>
                </div>
              ) : (
                /* DETAILED PREFERENCES VIEW */
                <div className="flex max-h-[470px] flex-col">
                  {/* Tab Bar */}
                  <div className="flex items-center gap-1 overflow-x-auto border-b border-black/6 px-5">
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
                          onClick={() => setActiveTab(tab.id)}
                          className="relative shrink-0 px-2.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap"
                          style={{
                            color: isActive ? activeColor : `${bannerText}99`,
                          }}
                        >
                          {tab.label}
                          {isActive && (
                            <span
                              className="absolute inset-x-0 bottom-0 h-[2px]"
                              style={{ backgroundColor: activeColor }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab Content */}
                  <div className="studio-scroll flex-1 overflow-y-auto px-5 py-4">
                    {activeTab === 'settings' && (
                      <div className="divide-y divide-black/6">
                        {categoryMeta.map((cat) => {
                          const isLocked = cat.key === 'necessary';
                          const isOn = isLocked || cookieChoices[cat.key];
                          return (
                            <div key={cat.key} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-xs font-semibold" style={{ color: bannerText }}>
                                    {cat.label}
                                  </h4>
                                  {isLocked && (
                                    <span className="text-[10px] opacity-55">
                                      · {currentLang === 'de' ? 'Immer aktiv' : 'Always active'}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-[11px] leading-relaxed opacity-70" style={{ color: bannerText }}>
                                  {cat.description}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleCategory(cat.key)}
                                disabled={isLocked}
                                className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                  isLocked ? 'cursor-default opacity-80' : 'cursor-pointer'
                                }`}
                                style={{
                                  backgroundColor: isOn ? activeColor : 'rgba(15, 17, 21, 0.16)',
                                }}
                                aria-label={`Toggle ${cat.label}`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                    isOn ? 'translate-x-4.5' : 'translate-x-0.5'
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
                        <p className="mb-3 text-[11px] leading-relaxed opacity-70" style={{ color: bannerText }}>
                          {t(
                            'cookieListDescription',
                            'Detailed overview of all cookies currently active on this website.'
                          )}
                        </p>
                        <div className="divide-y divide-black/6 border-y border-black/6">
                          {COOKIE_ROWS.map((cookie) => (
                            <div key={cookie.name} className="grid grid-cols-12 items-center gap-2 py-2.5 text-[11px]">
                              <span className="col-span-4 font-mono font-medium" style={{ color: bannerText }}>
                                {cookie.name}
                              </span>
                              <span className="col-span-5 opacity-70" style={{ color: bannerText }}>
                                {cookie.purpose}
                              </span>
                              <span className="col-span-3 text-right font-mono opacity-60 tabular-nums" style={{ color: bannerText }}>
                                {cookie.duration}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeTab === 'policy' && (
                      <div className="space-y-3 text-xs leading-relaxed opacity-80" style={{ color: bannerText }}>
                        <p>{settings.cookiePolicyText || t('cookiePolicyDescription', '')}</p>
                        <p>{settings.cookieDescriptionText || t('cookieDescription', '')}</p>
                      </div>
                    )}

                    {activeTab === 'mydata' && (
                      <div className="space-y-3">
                        <p className="text-xs leading-relaxed opacity-80" style={{ color: bannerText }}>
                          {t(
                            'gdprRights',
                            'Under GDPR, you have the right to access, rectify, and erase your personal data.'
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() => setDataRequested(true)}
                          className="border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                          style={{
                            borderColor: activeColor,
                            color: activeColor,
                            borderRadius: radius,
                          }}
                        >
                          {dataRequested
                            ? currentLang === 'de'
                              ? 'Anfrage simuliert'
                              : 'Request simulated'
                            : t('requestData', 'Request my data')}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Detailed Footer */}
                  <div className="flex items-center justify-end gap-2 border-t border-black/6 px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleDetailedView?.(false)}
                      className="border border-black/14 px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-80 whitespace-nowrap"
                      style={{ color: bannerText, borderRadius: radius }}
                    >
                      {t('saveLabel', 'Save Settings')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleDetailedView?.(false)}
                      className="px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                      style={{
                        backgroundColor: buttonBg,
                        color: buttonText,
                        borderRadius: radius,
                      }}
                    >
                      {t('acceptAllLabel', 'Accept All')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}