'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import BannerPreview from './BannerPreview';
import { fetchSettings, saveSettings } from '../lib/api';
import {
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  ArrowPathIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  ArrowRightOnRectangleIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';

const defaultSettings = {
  bannerMessage:
    'We use cookies to enhance your experience. By continuing, you agree to our use of cookies.',
  acceptAllLabel: 'Accept All',
  denyAllLabel: 'Deny All',
  settingsLabel: 'Cookie Settings',
  saveLabel: 'Save Settings',
  consentLifetime: 31536000,
  categories: ['necessary', 'performance', 'functional', 'advertising'],
  bannerPosition: 'center',
  bannerStyle: 'side',
  bannerBgColor: '#ffffff',
  bannerTextColor: '#18181b',
  buttonBgColor: '#0f1115',
  buttonTextColor: '#ffffff',
  linkColor: '#2563eb',
  activeColor: '#2563eb',
  overlayBgColor: 'rgba(15, 17, 21, 0.45)',
  overlayBlur: true,
  settingsTabLabel: 'Einstellungen',
  cookiesTabLabel: 'Cookies',
  policyTabLabel: 'Cookie-Richtlinie',
  myDataTabLabel: 'Meine Daten',
  forcedLang: '',
  cookiePolicyText:
    'Diese Cookie-Richtlinie erläutert, wie wir Cookies und ähnliche Technologien auf unserer Website verwenden.',
  cookieDescriptionText:
    'Cookies sind kleine Textdateien, die auf Ihrem Gerät gespeichert werden, wenn Sie unsere Website besuchen. Wir verwenden Cookies für eine Vielzahl von Zwecken, einschließlich der Verbesserung Ihrer Erfahrung, der Analyse der Websitenutzung und der Bereitstellung personalisierter Inhalte.',
  translations: {
    de: {
      language: 'Deutsch',
      bannerMessage:
        'Wir verwenden Cookies, um Ihre Erfahrung zu verbessern. Wenn Sie fortfahren, stimmen Sie der Verwendung von Cookies zu.',
      acceptAllLabel: 'Alle akzeptieren',
      denyAllLabel: 'Alle ablehnen',
      settingsLabel: 'Anpassen',
      saveLabel: 'Speichern',
      weUseCookies: 'Wir verwenden Cookies',
      customize: 'Anpassen',
      reject: 'Ablehnen',
      acceptAll: 'Alle akzeptieren',
      necessary: 'Notwendig',
      performance: 'Performance',
      functional: 'Funktional',
      advertising: 'Werbung',
      privacyTerms: 'Datenschutz · Impressum',
      settings: 'Einstellungen',
      cookies: 'Cookies',
      cookiePolicy: 'Richtlinie',
      myData: 'Meine Daten',
      cookieListDescription:
        'Hier finden Sie eine detaillierte Liste aller Cookies, die wir auf unserer Website verwenden.',
      gdprRights:
        'Nach der DSGVO haben Sie ein Recht auf Auskunft, Berichtigung und Löschung Ihrer Daten.',
      requestData: 'Meine Daten anfordern',
      cookiePolicyDescription:
        'Diese Cookie-Richtlinie erläutert, wie wir Cookies und ähnliche Technologien auf unserer Website verwenden.',
      cookieDescription:
        'Cookies sind kleine Textdateien, die auf Ihrem Gerät gespeichert werden, wenn Sie unsere Website besuchen.',
      performanceDescription:
        'Wir verwenden diese Cookies, um statistische Informationen über unsere Webseite bereitzustellen.',
      functionalDescription:
        'Wir verwenden diese Cookies, um die Funktionalität zu verbessern und die Personalisierung zu ermöglichen.',
      advertisingDescription:
        'Diese Cookies werden von unseren Werbepartnern auf unserer Website gesetzt.',
    },
    en: {
      language: 'English',
      bannerMessage:
        'We use cookies to enhance your experience. By continuing, you agree to our use of cookies.',
      acceptAllLabel: 'Accept All',
      denyAllLabel: 'Reject All',
      settingsLabel: 'Preferences',
      saveLabel: 'Save Settings',
      weUseCookies: 'We use cookies',
      customize: 'Preferences',
      reject: 'Reject',
      acceptAll: 'Accept All',
      necessary: 'Necessary',
      performance: 'Performance',
      functional: 'Functional',
      advertising: 'Advertising',
      privacyTerms: 'Privacy · Imprint',
      settings: 'Settings',
      cookies: 'Cookies',
      cookiePolicy: 'Policy',
      myData: 'My Data',
      cookieListDescription:
        'Here you can find a detailed overview of all cookies used on this website.',
      gdprRights:
        'Under GDPR, you have the right to access, rectify, and erase your personal data.',
      requestData: 'Request my data',
      cookiePolicyDescription:
        'This Cookie Policy explains how we use cookies and similar technologies on our website.',
      cookieDescription:
        'Cookies are small text files stored on your device when you visit our website.',
      performanceDescription:
        'We use these cookies to understand site performance and visitor analytics.',
      functionalDescription:
        'We use these cookies to improve functionality and remember your preferences.',
      advertisingDescription:
        'These cookies are set by our advertising partners to measure campaign relevance.',
    },
    fr: {
      language: 'Français',
      bannerMessage:
        'Nous utilisons des cookies pour améliorer votre expérience. En continuant, vous acceptez notre utilisation des cookies.',
      acceptAllLabel: 'Tout accepter',
      denyAllLabel: 'Tout refuser',
      settingsLabel: 'Personnaliser',
      saveLabel: 'Enregistrer',
      weUseCookies: 'Nous utilisons des cookies',
      customize: 'Personnaliser',
      reject: 'Refuser',
      acceptAll: 'Tout accepter',
      necessary: 'Nécessaire',
      performance: 'Performance',
      functional: 'Fonctionnel',
      advertising: 'Publicité',
      privacyTerms: 'Confidentialité · Mentions',
      settings: 'Paramètres',
      cookies: 'Cookies',
      cookiePolicy: 'Politique',
      myData: 'Mes données',
      cookieListDescription:
        'Voici une liste détaillée de tous les cookies que nous utilisons sur notre site web.',
      gdprRights:
        'Selon le RGPD, vous avez le droit d’accéder, de rectifier et de supprimer vos données.',
      requestData: 'Demander mes données',
      cookiePolicyDescription:
        'Cette politique de cookies explique comment nous utilisons les cookies sur notre site.',
      cookieDescription:
        'Les cookies sont de petits fichiers texte enregistrés sur votre appareil.',
      performanceDescription:
        'Nous utilisons ces cookies pour fournir des informations statistiques.',
      functionalDescription:
        'Nous utilisons ces cookies pour améliorer les fonctionnalités du site.',
      advertisingDescription:
        'Ces cookies sont définis par nos partenaires publicitaires.',
    },
  },
  fontFamily: 'DM Sans, sans-serif',
  buttonBorderRadius: 6,
  bannerAnimation: 'fade',
};

const THEME_PRESETS = [
  {
    name: 'Studio Light',
    bannerBgColor: '#ffffff',
    bannerTextColor: '#18181b',
    buttonBgColor: '#0f1115',
    buttonTextColor: '#ffffff',
    linkColor: '#2563eb',
    activeColor: '#2563eb',
  },
  {
    name: 'Obsidian',
    bannerBgColor: '#0f1115',
    bannerTextColor: '#f4f4f5',
    buttonBgColor: '#ffffff',
    buttonTextColor: '#0f1115',
    linkColor: '#93c5fd',
    activeColor: '#60a5fa',
  },
  {
    name: 'Swiss Cobalt',
    bannerBgColor: '#ffffff',
    bannerTextColor: '#0f172a',
    buttonBgColor: '#2563eb',
    buttonTextColor: '#ffffff',
    linkColor: '#1d4ed8',
    activeColor: '#2563eb',
  },
  {
    name: 'Slate Editorial',
    bannerBgColor: '#fafaf9',
    bannerTextColor: '#1c1917',
    buttonBgColor: '#1c1917',
    buttonTextColor: '#fafaf9',
    linkColor: '#57534e',
    activeColor: '#44403c',
  },
];

const NAV_TABS = [
  { id: 'text', label: 'Content' },
  { id: 'language', label: 'Languages' },
  { id: 'cookie', label: 'Compliance' },
  { id: 'design', label: 'Appearance' },
  { id: 'embed', label: 'Embed' },
];

const INPUT_CLASS =
  'w-full rounded-lg border border-[#0f1115]/12 bg-white px-3 py-2 text-[13px] text-[#0f1115] placeholder:text-[#7b8291] transition-colors focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/12';

const LABEL_CLASS = 'block text-xs font-medium text-[#525866] mb-1.5';

function ColorField({ id, label, value, onChange }) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000';
  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-lg border border-[#0f1115]/12 bg-white px-2 py-1.5 transition-colors focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/12">
        <label
          htmlFor={id}
          className="h-6 w-6 shrink-0 cursor-pointer rounded border border-[#0f1115]/12"
          style={{ backgroundColor: value }}
        >
          <span className="sr-only">Pick {label}</span>
        </label>
        <input
          id={id}
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          className="sr-only"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent font-mono text-xs text-[#0f1115] focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function CookieDashboard() {
  const [settings, setSettings] = useState(defaultSettings);
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [token, setToken] = useState(null);
  const [activeTab, setActiveTab] = useState('design');
  const [editLang, setEditLang] = useState('de');
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [previewLang, setPreviewLang] = useState('de');
  const [animationKey, setAnimationKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const displayToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    const storedSettings = localStorage.getItem('banner_settings');
    let localSettings = {};

    if (storedSettings) {
      try {
        localSettings = JSON.parse(storedSettings);
      } catch {
        localSettings = {};
      }
    }

    const merged = {
      ...defaultSettings,
      ...localSettings,
      translations: {
        ...defaultSettings.translations,
        ...(localSettings.translations || {}),
        de: { ...defaultSettings.translations.de, ...(localSettings.translations?.de || {}) },
        en: { ...defaultSettings.translations.en, ...(localSettings.translations?.en || {}) },
        fr: { ...defaultSettings.translations.fr, ...(localSettings.translations?.fr || {}) },
      },
    };

    if (storedToken) {
      setToken(storedToken);
      fetchSettings(storedToken)
        .then((remote) => {
          setSettings({
            ...merged,
            ...remote,
            ...localSettings,
          });
        })
        .catch(() => {
          setSettings(merged);
        })
        .finally(() => setHydrated(true));
    } else {
      setSettings(merged);
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (settings.forcedLang) {
      setPreviewLang(settings.forcedLang);
    }
  }, [settings.forcedLang]);

  const updateField = (name, value) => {
    setSettings((prev) => {
      const next = { ...prev, [name]: value };
      try {
        localStorage.setItem('banner_settings', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setHasUnsavedChanges(true);
  };

  const updateTranslation = (lang, field, value) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        translations: {
          ...prev.translations,
          [lang]: {
            ...(prev.translations?.[lang] || {}),
            [field]: value,
          },
        },
      };
      try {
        localStorage.setItem('banner_settings', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setHasUnsavedChanges(true);
  };

  const applyPreset = (preset) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        bannerBgColor: preset.bannerBgColor,
        bannerTextColor: preset.bannerTextColor,
        buttonBgColor: preset.buttonBgColor,
        buttonTextColor: preset.buttonTextColor,
        linkColor: preset.linkColor,
        activeColor: preset.activeColor,
      };
      try {
        localStorage.setItem('banner_settings', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setHasUnsavedChanges(true);
  };

  const toggleCategory = (category) => {
    if (category === 'necessary') return;
    setSettings((prev) => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category];
      const next = { ...prev, categories };
      try {
        localStorage.setItem('banner_settings', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setHasUnsavedChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      localStorage.setItem('banner_settings', JSON.stringify(settings));
      if (token) {
        await saveSettings(settings, token);
        displayToast('Saved and synced to your account');
      } else {
        displayToast('Saved locally in browser');
      }
      setHasUnsavedChanges(false);
    } catch {
      displayToast('Saved locally · cloud sync unavailable', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('token');
    setToken(null);
    displayToast('Signed out');
  };

  const embedCode = useMemo(() => {
    const snippetConfig = {
      position: settings.bannerPosition,
      style: settings.bannerStyle,
      lang: settings.forcedLang || 'auto',
      lifetime: settings.consentLifetime,
      categories: settings.categories,
      theme: {
        bg: settings.bannerBgColor,
        text: settings.bannerTextColor,
        buttonBg: settings.buttonBgColor,
        buttonText: settings.buttonTextColor,
        link: settings.linkColor,
        accent: settings.activeColor,
        radius: Number(settings.buttonBorderRadius),
        font: settings.fontFamily,
        animation: settings.bannerAnimation,
      },
    };
    return `<script>\n  window.CookieShieldConfig = ${JSON.stringify(snippetConfig, null, 2)};\n</script>\n<script src="https://cdn.cookieshield.io/v1/shield.js" async></script>`;
  }, [settings]);

  const copyEmbedCode = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      displayToast('Embed snippet copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      displayToast('Could not copy snippet', 'error');
    }
  };

  const lifetimeDays = Math.floor((Number(settings.consentLifetime) || 0) / 86400);
  const lifetimeHours = Math.floor(((Number(settings.consentLifetime) || 0) % 86400) / 3600);

  if (!hydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f5f6f8]">
        <div className="text-xs font-medium tracking-wide text-[#525866]">
          Loading CookieShield Studio...
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f6f8] lg:h-screen lg:overflow-hidden">
      {/* Slim Architectural Top Bar (Exact 3-Zone Contract) */}
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-8 border-b border-[#0f1115]/8 bg-white px-5">
        {/* Zone 1: Clean Brand Wordmark */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="text-[#0f1115]"
            aria-hidden="true"
          >
            <path
              d="M12 2.5L4.5 5.8V11.4C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.4V5.8L12 2.5Z"
              fill="currentColor"
            />
            <path
              d="M9.5 12L11.2 13.7L14.8 10.1"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display text-[15px] font-bold tracking-tight text-[#0f1115]">
            CookieShield
          </span>
        </div>

        {/* Zone 2: Single-Line Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Studio sections">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 rounded-md ${
                  isActive
                    ? 'bg-[#0f1115]/6 text-[#0f1115]'
                    : 'text-[#525866] hover:text-[#0f1115] hover:bg-[#0f1115]/3'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {token ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525866] transition-colors hover:text-[#0f1115] whitespace-nowrap shrink-0"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525866] transition-colors hover:text-[#0f1115] whitespace-nowrap shrink-0"
            >
              <UserCircleIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f1115] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[#232730] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {saving ? 'Saving...' : hasUnsavedChanges ? 'Save Changes' : 'Saved'}
          </button>
        </div>
      </header>

      {/* Mobile Tab Bar */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#0f1115]/8 bg-white px-4 py-2 md:hidden">
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                isActive ? 'bg-[#0f1115] text-white' : 'text-[#525866]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Split Studio Workspace */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[410px_1fr] lg:overflow-hidden">
        {/* LEFT: Precision Inspector Rail */}
        <aside className="studio-scroll border-b border-[#0f1115]/8 bg-white lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <div className="p-6">
            {/* APPEARANCE TAB */}
            {activeTab === 'design' && (
              <div className="space-y-7">
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-[#0f1115]">
                    Appearance
                  </h2>
                  <p className="mt-1 text-xs text-[#7b8291]">
                    Configure presets, geometry, typography, and surface colors.
                  </p>
                </div>

                {/* Theme Presets */}
                <div className="border-t border-[#0f1115]/6 pt-5">
                  <span className={LABEL_CLASS}>Theme Presets</span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {THEME_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className="flex items-center gap-2.5 rounded-lg border border-[#0f1115]/10 bg-white px-3 py-2 text-left text-xs font-medium text-[#0f1115] transition-colors hover:border-[#0f1115]/25 hover:bg-[#fafbfc]"
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                          style={{
                            background: `linear-gradient(135deg, ${preset.bannerBgColor} 50%, ${preset.buttonBgColor} 50%)`,
                          }}
                        />
                        <span className="truncate">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Layout & Geometry */}
                <div className="space-y-4 border-t border-[#0f1115]/6 pt-5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="bannerPosition" className={LABEL_CLASS}>
                        Position
                      </label>
                      <select
                        id="bannerPosition"
                        value={settings.bannerPosition}
                        onChange={(e) => updateField('bannerPosition', e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="center">Center</option>
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="bannerStyle" className={LABEL_CLASS}>
                        Layout Style
                      </label>
                      <select
                        id="bannerStyle"
                        value={settings.bannerStyle}
                        onChange={(e) => updateField('bannerStyle', e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="side">Floating Card</option>
                        <option value="full">Wide Bar</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="fontFamily" className={LABEL_CLASS}>
                        Font Family
                      </label>
                      <select
                        id="fontFamily"
                        value={settings.fontFamily}
                        onChange={(e) => updateField('fontFamily', e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="DM Sans, sans-serif">DM Sans</option>
                        <option value="Plus Jakarta Sans, sans-serif">Plus Jakarta Sans</option>
                        <option value="Arial, sans-serif">Arial</option>
                        <option value="Georgia, serif">Georgia</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="bannerAnimation" className={LABEL_CLASS}>
                        Entrance
                      </label>
                      <select
                        id="bannerAnimation"
                        value={settings.bannerAnimation}
                        onChange={(e) => {
                          updateField('bannerAnimation', e.target.value);
                          setAnimationKey((k) => k + 1);
                        }}
                        className={INPUT_CLASS}
                      >
                        <option value="fade">Fade</option>
                        <option value="slide">Slide Up</option>
                        <option value="bounce">Soft Pop</option>
                        <option value="none">None</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="buttonBorderRadius" className="text-xs font-medium text-[#525866]">
                        Button Corner Radius
                      </label>
                      <span className="font-mono text-xs text-[#0f1115] tabular-nums">
                        {settings.buttonBorderRadius}px
                      </span>
                    </div>
                    <input
                      id="buttonBorderRadius"
                      type="range"
                      min="0"
                      max="24"
                      value={settings.buttonBorderRadius}
                      onChange={(e) => updateField('buttonBorderRadius', Number(e.target.value))}
                      className="studio-slider w-full"
                    />
                  </div>
                </div>

                {/* Colors */}
                <div className="space-y-4 border-t border-[#0f1115]/6 pt-5">
                  <span className={LABEL_CLASS}>Surface & Brand Colors</span>
                  <div className="grid grid-cols-2 gap-3">
                    <ColorField
                      id="bannerBgColor"
                      label="Banner Surface"
                      value={settings.bannerBgColor}
                      onChange={(v) => updateField('bannerBgColor', v)}
                    />
                    <ColorField
                      id="bannerTextColor"
                      label="Body Text"
                      value={settings.bannerTextColor}
                      onChange={(v) => updateField('bannerTextColor', v)}
                    />
                    <ColorField
                      id="buttonBgColor"
                      label="Primary Button"
                      value={settings.buttonBgColor}
                      onChange={(v) => updateField('buttonBgColor', v)}
                    />
                    <ColorField
                      id="buttonTextColor"
                      label="Button Label"
                      value={settings.buttonTextColor}
                      onChange={(v) => updateField('buttonTextColor', v)}
                    />
                    <ColorField
                      id="linkColor"
                      label="Links"
                      value={settings.linkColor}
                      onChange={(v) => updateField('linkColor', v)}
                    />
                    <ColorField
                      id="activeColor"
                      label="Active State"
                      value={settings.activeColor}
                      onChange={(v) => updateField('activeColor', v)}
                    />
                  </div>
                </div>

                {/* Overlay Backdrop */}
                <div className="space-y-3 border-t border-[#0f1115]/6 pt-5">
                  <ColorField
                    id="overlayBgColor"
                    label="Backdrop Overlay (RGBA or Hex)"
                    value={settings.overlayBgColor}
                    onChange={(v) => updateField('overlayBgColor', v)}
                  />
                  <label className="flex cursor-pointer items-center justify-between py-1">
                    <span className="text-xs font-medium text-[#525866]">Backdrop Blur in Preferences</span>
                    <button
                      type="button"
                      onClick={() => updateField('overlayBlur', !settings.overlayBlur)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                        settings.overlayBlur ? 'bg-[#0f1115]' : 'bg-[#0f1115]/16'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                          settings.overlayBlur ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </label>
                </div>
              </div>
            )}

            {/* CONTENT TAB */}
            {activeTab === 'text' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-[#0f1115]">
                    Content
                  </h2>
                  <p className="mt-1 text-xs text-[#7b8291]">
                    Default English copy, button actions, and legal policy statements.
                  </p>
                </div>

                <div className="space-y-4 border-t border-[#0f1115]/6 pt-5">
                  <div>
                    <label htmlFor="bannerMessage" className={LABEL_CLASS}>
                      Banner Message
                    </label>
                    <textarea
                      id="bannerMessage"
                      rows={3}
                      value={settings.bannerMessage}
                      onChange={(e) => updateField('bannerMessage', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="acceptAllLabel" className={LABEL_CLASS}>
                        Accept All
                      </label>
                      <input
                        id="acceptAllLabel"
                        type="text"
                        value={settings.acceptAllLabel}
                        onChange={(e) => updateField('acceptAllLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="denyAllLabel" className={LABEL_CLASS}>
                        Reject All
                      </label>
                      <input
                        id="denyAllLabel"
                        type="text"
                        value={settings.denyAllLabel}
                        onChange={(e) => updateField('denyAllLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="settingsLabel" className={LABEL_CLASS}>
                        Preferences Button
                      </label>
                      <input
                        id="settingsLabel"
                        type="text"
                        value={settings.settingsLabel}
                        onChange={(e) => updateField('settingsLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="saveLabel" className={LABEL_CLASS}>
                        Save Button
                      </label>
                      <input
                        id="saveLabel"
                        type="text"
                        value={settings.saveLabel}
                        onChange={(e) => updateField('saveLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-[#0f1115]/6 pt-5">
                  <div>
                    <label htmlFor="cookiePolicyText" className={LABEL_CLASS}>
                      Cookie Policy Intro
                    </label>
                    <textarea
                      id="cookiePolicyText"
                      rows={3}
                      value={settings.cookiePolicyText}
                      onChange={(e) => updateField('cookiePolicyText', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="cookieDescriptionText" className={LABEL_CLASS}>
                      Cookie Explanation
                    </label>
                    <textarea
                      id="cookieDescriptionText"
                      rows={3}
                      value={settings.cookieDescriptionText}
                      onChange={(e) => updateField('cookieDescriptionText', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="space-y-3 border-t border-[#0f1115]/6 pt-5">
                  <span className={LABEL_CLASS}>Preferences Tab Labels</span>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="settingsTabLabel" className={LABEL_CLASS}>
                        Settings Tab
                      </label>
                      <input
                        id="settingsTabLabel"
                        type="text"
                        value={settings.settingsTabLabel}
                        onChange={(e) => updateField('settingsTabLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="cookiesTabLabel" className={LABEL_CLASS}>
                        Cookies Tab
                      </label>
                      <input
                        id="cookiesTabLabel"
                        type="text"
                        value={settings.cookiesTabLabel}
                        onChange={(e) => updateField('cookiesTabLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="policyTabLabel" className={LABEL_CLASS}>
                        Policy Tab
                      </label>
                      <input
                        id="policyTabLabel"
                        type="text"
                        value={settings.policyTabLabel}
                        onChange={(e) => updateField('policyTabLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="myDataTabLabel" className={LABEL_CLASS}>
                        My Data Tab
                      </label>
                      <input
                        id="myDataTabLabel"
                        type="text"
                        value={settings.myDataTabLabel}
                        onChange={(e) => updateField('myDataTabLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LANGUAGES TAB */}
            {activeTab === 'language' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-[#0f1115]">
                    Languages
                  </h2>
                  <p className="mt-1 text-xs text-[#7b8291]">
                    Set default detection and edit localized copy for German, English, and French.
                  </p>
                </div>

                <div className="border-t border-[#0f1115]/6 pt-5">
                  <label htmlFor="forcedLang" className={LABEL_CLASS}>
                    Default Language Detection
                  </label>
                  <select
                    id="forcedLang"
                    value={settings.forcedLang}
                    onChange={(e) => updateField('forcedLang', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="">Auto-detect browser language</option>
                    <option value="de">Always German (DE)</option>
                    <option value="en">Always English (EN)</option>
                    <option value="fr">Always French (FR)</option>
                  </select>
                </div>

                <div className="space-y-4 border-t border-[#0f1115]/6 pt-5">
                  <div className="flex items-center gap-1 rounded-lg bg-[#f5f6f8] p-1">
                    {[
                      { code: 'de', label: 'Deutsch' },
                      { code: 'en', label: 'English' },
                      { code: 'fr', label: 'Français' },
                    ].map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setEditLang(lang.code);
                          setPreviewLang(lang.code);
                        }}
                        className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                          editLang === lang.code
                            ? 'bg-white text-[#0f1115] shadow-xs'
                            : 'text-[#525866] hover:text-[#0f1115]'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label htmlFor="lang-weUseCookies" className={LABEL_CLASS}>
                      Headline ({editLang.toUpperCase()})
                    </label>
                    <input
                      id="lang-weUseCookies"
                      type="text"
                      value={settings.translations?.[editLang]?.weUseCookies || ''}
                      onChange={(e) => updateTranslation(editLang, 'weUseCookies', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="lang-bannerMessage" className={LABEL_CLASS}>
                      Banner Message ({editLang.toUpperCase()})
                    </label>
                    <textarea
                      id="lang-bannerMessage"
                      rows={3}
                      value={settings.translations?.[editLang]?.bannerMessage || ''}
                      onChange={(e) => updateTranslation(editLang, 'bannerMessage', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="lang-accept" className={LABEL_CLASS}>
                        Accept All
                      </label>
                      <input
                        id="lang-accept"
                        type="text"
                        value={settings.translations?.[editLang]?.acceptAllLabel || ''}
                        onChange={(e) => updateTranslation(editLang, 'acceptAllLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="lang-deny" className={LABEL_CLASS}>
                        Reject All
                      </label>
                      <input
                        id="lang-deny"
                        type="text"
                        value={settings.translations?.[editLang]?.denyAllLabel || ''}
                        onChange={(e) => updateTranslation(editLang, 'denyAllLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="lang-settings" className={LABEL_CLASS}>
                        Preferences
                      </label>
                      <input
                        id="lang-settings"
                        type="text"
                        value={settings.translations?.[editLang]?.settingsLabel || ''}
                        onChange={(e) => updateTranslation(editLang, 'settingsLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="lang-save" className={LABEL_CLASS}>
                        Save
                      </label>
                      <input
                        id="lang-save"
                        type="text"
                        value={settings.translations?.[editLang]?.saveLabel || ''}
                        onChange={(e) => updateTranslation(editLang, 'saveLabel', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <span className={LABEL_CLASS}>Category Descriptions</span>
                    {['performanceDescription', 'functionalDescription', 'advertisingDescription'].map(
                      (field) => (
                        <div key={field}>
                          <label htmlFor={`lang-${field}`} className="mb-1 block text-[11px] text-[#7b8291]">
                            {field.replace('Description', '').replace(/^\w/, (c) => c.toUpperCase())}
                          </label>
                          <textarea
                            id={`lang-${field}`}
                            rows={2}
                            value={settings.translations?.[editLang]?.[field] || ''}
                            onChange={(e) => updateTranslation(editLang, field, e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* COMPLIANCE TAB */}
            {activeTab === 'cookie' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-[#0f1115]">
                    Compliance
                  </h2>
                  <p className="mt-1 text-xs text-[#7b8291]">
                    Manage GDPR consent retention and active cookie categories.
                  </p>
                </div>

                <div className="border-t border-[#0f1115]/6 pt-5">
                  <label htmlFor="consentLifetime" className={LABEL_CLASS}>
                    Consent Lifetime (seconds)
                  </label>
                  <input
                    id="consentLifetime"
                    type="number"
                    min="3600"
                    step="86400"
                    value={settings.consentLifetime}
                    onChange={(e) => updateField('consentLifetime', Number(e.target.value))}
                    className={`${INPUT_CLASS} font-mono tabular-nums`}
                  />
                  <p className="mt-2 font-mono text-xs text-[#525866] tabular-nums">
                    {lifetimeDays} days · {lifetimeHours} hours
                  </p>
                </div>

                <div className="border-t border-[#0f1115]/6 pt-5">
                  <span className={LABEL_CLASS}>Active Cookie Categories</span>
                  <div className="mt-2 divide-y divide-[#0f1115]/6 border-y border-[#0f1115]/6">
                    {[
                      { id: 'necessary', label: 'Necessary', desc: 'Required core session and consent storage' },
                      { id: 'performance', label: 'Performance', desc: 'Anonymous traffic & speed analytics' },
                      { id: 'functional', label: 'Functional', desc: 'Preferences, embeds & personalization' },
                      { id: 'advertising', label: 'Advertising', desc: 'Marketing pixels & conversion tracking' },
                    ].map((cat) => {
                      const isLocked = cat.id === 'necessary';
                      const checked = settings.categories.includes(cat.id);
                      return (
                        <div key={cat.id} className="flex items-center justify-between gap-4 py-3.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[13px] font-medium text-[#0f1115]">{cat.label}</span>
                              {isLocked && (
                                <span className="text-[11px] text-[#7b8291]">· Required</span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[#7b8291]">{cat.desc}</p>
                          </div>
                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() => toggleCategory(cat.id)}
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                              isLocked ? 'cursor-default opacity-60' : 'cursor-pointer'
                            } ${checked ? 'bg-[#0f1115]' : 'bg-[#0f1115]/16'}`}
                            aria-label={`Toggle ${cat.label} category`}
                          >
                            <span
                              className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                                checked ? 'translate-x-4.5' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* EMBED TAB */}
            {activeTab === 'embed' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-[#0f1115]">
                    Embed Snippet
                  </h2>
                  <p className="mt-1 text-xs text-[#7b8291]">
                    Paste this snippet inside your website&apos;s <span className="font-mono">&lt;head&gt;</span> tag.
                  </p>
                </div>

                <div className="border-t border-[#0f1115]/6 pt-5">
                  <div className="overflow-hidden rounded-xl bg-[#0f1115]">
                    <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                      <span className="font-mono text-[11px] text-white/60">index.html</span>
                      <button
                        type="button"
                        onClick={copyEmbedCode}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 transition-colors hover:text-white"
                      >
                        {copied ? (
                          <>
                            <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <ClipboardDocumentIcon className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="studio-scroll overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-[#e4e4e7]">
                      <code>{embedCode}</code>
                    </pre>
                  </div>
                </div>

                <div className="border-t border-[#0f1115]/6 pt-5 text-xs leading-relaxed text-[#525866]">
                  Changes made in this studio update the generated snippet live. Sign in with your CookieShield account to sync settings across devices.
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT: Live Interactive Drafting Stage */}
        <section className="studio-grid studio-scroll flex flex-col items-center justify-start px-6 py-6 lg:overflow-y-auto lg:px-10 lg:py-7">
          {/* Quiet Stage Toolbar */}
          <div className="mb-6 flex w-full max-w-[920px] flex-wrap items-center justify-between gap-3">
            {/* Compact / Detailed Segmented Control */}
            <div className="flex items-center rounded-lg border border-[#0f1115]/8 bg-white p-1 shadow-[0_1px_2px_rgba(15,17,21,0.04)]">
              <button
                type="button"
                onClick={() => setShowDetailedView(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  !showDetailedView
                    ? 'bg-[#0f1115] text-white'
                    : 'text-[#525866] hover:text-[#0f1115]'
                }`}
              >
                Compact Banner
              </button>
              <button
                type="button"
                onClick={() => setShowDetailedView(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  showDetailedView
                    ? 'bg-[#0f1115] text-white'
                    : 'text-[#525866] hover:text-[#0f1115]'
                }`}
              >
                Preferences View
              </button>
            </div>

            {/* Right Controls: Language, Device, Replay */}
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-[#0f1115]/8 bg-white p-1 shadow-[0_1px_2px_rgba(15,17,21,0.04)]">
                {['de', 'en', 'fr'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setPreviewLang(code)}
                    className={`rounded-md px-2.5 py-1.5 text-[11px] font-mono font-medium uppercase transition-colors ${
                      previewLang === code
                        ? 'bg-[#0f1115]/8 text-[#0f1115]'
                        : 'text-[#7b8291] hover:text-[#0f1115]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <div className="flex items-center rounded-lg border border-[#0f1115]/8 bg-white p-1 shadow-[0_1px_2px_rgba(15,17,21,0.04)]">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`rounded-md p-1.5 transition-colors ${
                    previewDevice === 'desktop'
                      ? 'bg-[#0f1115]/8 text-[#0f1115]'
                      : 'text-[#7b8291] hover:text-[#0f1115]'
                  }`}
                  aria-label="Desktop preview"
                >
                  <ComputerDesktopIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`rounded-md p-1.5 transition-colors ${
                    previewDevice === 'mobile'
                      ? 'bg-[#0f1115]/8 text-[#0f1115]'
                      : 'text-[#7b8291] hover:text-[#0f1115]'
                  }`}
                  aria-label="Mobile preview"
                >
                  <DevicePhoneMobileIcon className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setAnimationKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0f1115]/8 bg-white px-3 py-2 text-xs font-medium text-[#525866] shadow-[0_1px_2px_rgba(15,17,21,0.04)] transition-colors hover:text-[#0f1115]"
                aria-label="Replay banner animation"
              >
                <ArrowPathIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Replay</span>
              </button>
            </div>
          </div>

          {/* Live Banner Preview */}
          <div className="w-full pb-8">
            <BannerPreview
              settings={settings}
              showDetailedView={showDetailedView}
              onToggleDetailedView={setShowDetailedView}
              previewDevice={previewDevice}
              previewLang={previewLang}
              onPreviewLangChange={setPreviewLang}
              animationKey={animationKey}
            />
          </div>
        </section>
      </div>

      {/* Minimal Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium shadow-lg ${
            toast.type === 'error'
              ? 'bg-[#dc2626] text-white'
              : 'bg-[#0f1115] text-white'
          }`}
        >
          {toast.type === 'success' && <CheckIcon className="h-4 w-4 text-emerald-400" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}