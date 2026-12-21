'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import BannerPreview from './BannerPreview';
import AppPreloader from './AppPreloader';
import BrandLogo from './BrandLogo';
import { LanguageToggle, useLanguage } from './LanguageProvider';
import { useTheme } from 'next-themes';
import { ThemeToggle } from './ThemeProvider';
import { getTranslations } from '../lib/i18n';
import { useFirebaseAuth } from './FirebaseProvider';
import {
  DEFAULT_BANNER_SETTINGS,
  ensureUserProfiles,
  listUserBanners,
  createBannerConfig,
  updateBannerConfig,
  deleteBannerConfig,
} from '../lib/bannerService';
import {
  getContrastRatio,
  getContrastGrade,
  suggestAccessibleForeground,
} from '../lib/contrast';
import {
  buildExportConfig,
  generateStandaloneScript,
  generateHtmlHeadSnippet,
  generateReactComponentExport,
  generateGtmTemplateExport,
  generateWordPressPluginExport,
} from '../lib/exportGenerator';
import {
  checkBackendHealth,
  syncConfigToBackend,
  fetchConsentsByApiKey,
} from '../lib/backendClient';
import { SERVICE_CATALOG, templateToInventoryItems } from '../lib/cookieCatalog';
import {
  loadLocalAuditLogs,
  appendLocalAuditLog,
  clearLocalAuditLogs,
  exportAuditLogsCsv,
  computeConsentStats,
} from '../lib/auditLog';
import {
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  ArrowPathIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  ArrowRightOnRectangleIcon,
  UserCircleIcon,
  PlusIcon,
  TrashIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  AdjustmentsHorizontalIcon,
  CodeBracketIcon,
  ChevronDownIcon,
  SparklesIcon,
  ArrowUturnLeftIcon,
  MagnifyingGlassIcon,
  GlobeAltIcon,
  ChartBarIcon,
  SwatchIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

const THEME_PRESETS = [
  {
    name: 'Studio Light',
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
    name: 'Obsidian',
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
    name: 'Swiss Cobalt',
    bannerBgColor: '#ffffff',
    bannerTextColor: '#0f172a',
    buttonBgColor: '#1d4ed8',
    buttonTextColor: '#ffffff',
    linkColor: '#1d4ed8',
    activeColor: '#1d4ed8',
    borderStyle: 'elevated',
    borderColor: '#cbd5e1',
    borderWidth: 1,
  },
  {
    name: 'BITV AAA',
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

const INPUT_DARK =
  'w-full min-h-[46px] sm:min-h-[42px] rounded-xl border border-white/10 bg-[#0b0d12] px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#60a5fa] focus:outline-none';

function RevertButton({ canRevert, onClick, label, title }) {
  const { lang } = useLanguage();
  const st = getTranslations(lang).studio;
  const resolvedLabel = label || st.revertUndoLabel;

  return (
    <button
      type="button"
      disabled={!canRevert}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={title || (canRevert ? `${st.revertActionPrefix} ${resolvedLabel}` : st.revertUnchanged)}
      aria-label={`${st.revertActionPrefix} ${resolvedLabel}`}
      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
        canRevert
          ? 'border-[#60a5fa]/40 bg-[#3b82f6]/15 text-[#93c5fd] hover:bg-[#3b82f6]/35 hover:text-white cursor-pointer'
          : 'border-white/8 bg-white/[0.02] text-white/25 cursor-default'
      }`}
    >
      <ArrowUturnLeftIcon className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}

function SwatchColorField({
  id,
  label,
  value,
  onChange,
  canRevert = false,
  onRevert,
  revertTitle,
}) {
  const { lang } = useLanguage();
  const st = getTranslations(lang).studio;
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000';
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b0d12]/80 px-3 py-2.5 transition-colors focus-within:border-[#60a5fa]">
      <div className="flex min-w-0 items-center gap-2.5">
        <label
          htmlFor={id}
          className="h-6 w-6 shrink-0 cursor-pointer rounded-md border border-white/25 shadow-xs"
          style={{ backgroundColor: value }}
          title={`${st.pickColorPrefix} ${label}`}
        >
          <span className="sr-only">
            {st.pickColorPrefix} {label}
          </span>
        </label>
        <input
          id={id}
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          className="sr-only"
        />
        <span className="truncate text-xs font-medium text-white/80">{label}</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <input
          type="text"
          aria-label={`${label} ${st.hexValueSuffix}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-[90px] sm:w-[74px] shrink-0 bg-transparent text-right font-mono text-base sm:text-xs text-white/95 focus:outline-none"
        />
        {onRevert && (
          <RevertButton
            canRevert={canRevert}
            onClick={onRevert}
            label={label}
            title={revertTitle}
          />
        )}
      </div>
    </div>
  );
}

function AccordionSection({ title, defaultOpen = true, badge, headerAction, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-white/8 pt-4">
      <div className="flex items-center justify-between gap-2 py-1">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex flex-1 items-center justify-between text-left"
        >
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-white/80">
            {title}
          </span>
          <div className="flex items-center gap-2">
            {badge && <span className="font-mono text-[11px] text-[#93c5fd]">{badge}</span>}
            <ChevronDownIcon
              className={`h-4 w-4 text-white/55 transition-transform duration-200 ${
                open ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </div>
        </button>
        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>
      {open && <div className="mt-3.5 space-y-4">{children}</div>}
    </div>
  );
}

export default function CookieDashboard() {
  const { lang } = useLanguage();
  const { resolvedTheme } = useTheme();
  const [themeMounted, setThemeMounted] = useState(false);
  useEffect(() => {
    setThemeMounted(true);
  }, []);
  const isLight = themeMounted && resolvedTheme === 'light';
  const tr = getTranslations(lang);
  const t = tr.studio;
  const common = tr.common;

  const navTabs = useMemo(
    () => [
      { id: 'design', label: t.tabs.design, Icon: SwatchIcon },
      { id: 'text', label: t.tabs.text, Icon: DocumentTextIcon },
      { id: 'language', label: t.tabs.language, Icon: GlobeAltIcon },
      { id: 'cookie', label: t.tabs.cookie, Icon: ShieldCheckIcon },
      { id: 'analytics', label: t.tabs.analytics, Icon: ChartBarIcon },
      { id: 'export', label: t.tabs.export, Icon: CodeBracketIcon },
    ],
    [t.tabs]
  );

  const layoutOptions = useMemo(
    () => [
      { id: 'modal', label: t.layouts.modal },
      { id: 'floating-card', label: t.layouts['floating-card'] },
      { id: 'bar', label: t.layouts.bar },
    ],
    [t.layouts]
  );

  const positionMatrix = useMemo(
    () => [
      { id: 'top-bar', label: t.positions['top-bar'], span: 'col-span-3' },
      { id: 'center', label: t.positions.center, span: 'col-span-3' },
      { id: 'bottom-left', label: t.positions['bottom-left'], span: 'col-span-1' },
      { id: 'bottom-center', label: t.positions['bottom-center'], span: 'col-span-1' },
      { id: 'bottom-right', label: t.positions['bottom-right'], span: 'col-span-1' },
      { id: 'bottom-bar', label: t.positions['bottom-bar'], span: 'col-span-3' },
    ],
    [t.positions]
  );

  const { user, authReady, isVerified, resendVerification, refreshUser, signOutUser } =
    useFirebaseAuth();

  const [settings, setSettings] = useState(DEFAULT_BANNER_SETTINGS);
  const [projects, setProjects] = useState([]);
  const [activeBannerId, setActiveBannerId] = useState(null);
  const [projectName, setProjectName] = useState('Main Website Banner');
  const [projectDomain, setProjectDomain] = useState('nordwerk.studio');
  const [syncingCloud, setSyncingCloud] = useState(false);

  const [savedSnapshot, setSavedSnapshot] = useState({
    name: 'Main Website Banner',
    domain: 'nordwerk.studio',
    settings: DEFAULT_BANNER_SETTINGS,
  });
  const [undoStack, setUndoStack] = useState([]);

  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('design');
  const [editLang, setEditLang] = useState('en');
  const [exportFormat, setExportFormat] = useState('standalone');
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [previewLang, setPreviewLang] = useState('en');
  const [animationKey, setAnimationKey] = useState(0);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobilePane, setMobilePane] = useState('editor');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setPreviewDevice('mobile');
    }
  }, []);

  const [newCookieName, setNewCookieName] = useState('');
  const [newCookieProvider, setNewCookieProvider] = useState('');
  const [newCookieCategory, setNewCookieCategory] = useState('performance');
  const [newCookieDuration, setNewCookieDuration] = useState('30 days');
  const [newCookiePurpose, setNewCookiePurpose] = useState('');

  const [backendChecking, setBackendChecking] = useState(false);
  const [backendPushing, setBackendPushing] = useState(false);
  const [backendLogsLoading, setBackendLogsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState(null);
  const [backendLogs, setBackendLogs] = useState(null);

  const [previewVariant, setPreviewVariant] = useState('A');
  const [serviceSearch, setServiceSearch] = useState('');
  const [scanUrl, setScanUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState('');
  const [newCrossDomain, setNewCrossDomain] = useState('');
  const [auditLogs, setAuditLogs] = useState([]);
  const [logSearch, setLogSearch] = useState('');
  const [logActionFilter, setLogActionFilter] = useState('all');

  const fileInputRef = useRef(null);
  const studioRootRef = useRef(null);

  const hasUnsavedChanges = useMemo(() => {
    return (
      projectName !== savedSnapshot.name ||
      projectDomain !== savedSnapshot.domain ||
      JSON.stringify(settings) !== JSON.stringify(savedSnapshot.settings)
    );
  }, [projectName, projectDomain, settings, savedSnapshot]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !studioRootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.studio-float-enter',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, studioRootRef);

    return () => ctx.revert();
  }, []);

  const displayToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const persistLocalDraft = (nextSettings, nextName = projectName, nextDomain = projectDomain) => {
    try {
      localStorage.setItem('banner_settings_v2', JSON.stringify(nextSettings));
      localStorage.setItem(
        'banner_meta_v2',
        JSON.stringify({ name: nextName, domain: nextDomain })
      );
    } catch {
      // Ignore quota errors
    }
  };

  const pushUndoSnapshot = () => {
    setUndoStack((prev) => [
      ...prev.slice(-39),
      { name: projectName, domain: projectDomain, settings },
    ]);
  };

  const handleGlobalUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setProjectName(previous.name);
    setProjectDomain(previous.domain);
    setSettings(previous.settings);
    persistLocalDraft(previous.settings, previous.name, previous.domain);
    displayToast(t.toasts.undone);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem('banner_settings_v2');
      const rawMeta = localStorage.getItem('banner_meta_v2');
      let loadedName = 'Main Website Banner';
      let loadedDomain = 'nordwerk.studio';
      let loadedSettings = DEFAULT_BANNER_SETTINGS;

      if (rawMeta) {
        const parsedMeta = JSON.parse(rawMeta);
        if (parsedMeta?.name) loadedName = parsedMeta.name;
        if (parsedMeta?.domain !== undefined) loadedDomain = parsedMeta.domain;
      }

      if (raw) {
        const parsed = JSON.parse(raw);
        loadedSettings = {
          ...DEFAULT_BANNER_SETTINGS,
          ...parsed,
          translations: {
            de: {
              ...DEFAULT_BANNER_SETTINGS.translations.de,
              ...(parsed.translations?.de || {}),
            },
            en: {
              ...DEFAULT_BANNER_SETTINGS.translations.en,
              ...(parsed.translations?.en || {}),
            },
            fr: {
              ...DEFAULT_BANNER_SETTINGS.translations.fr,
              ...(parsed.translations?.fr || {}),
            },
          },
        };
      }

      setProjectName(loadedName);
      setProjectDomain(loadedDomain);
      setSettings(loadedSettings);
      setSavedSnapshot({
        name: loadedName,
        domain: loadedDomain,
        settings: loadedSettings,
      });
      setAuditLogs(loadLocalAuditLogs());
    } catch {
      // Ignore malformed local draft
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setProjects([]);
      setActiveBannerId(null);
      return;
    }

    let cancelled = false;
    setSyncingCloud(true);

    const loadCloud = async () => {
      try {
        if (user.emailVerified) {
          await ensureUserProfiles(user);
        }
        const userBanners = await listUserBanners(user.uid);
        if (cancelled) return;
        setProjects(userBanners);
        if (userBanners.length > 0) {
          const first = userBanners[0];
          const domainVal = first.domain || 'nordwerk.studio';
          setActiveBannerId(first.id);
          setProjectName(first.name);
          setProjectDomain(domainVal);
          setSettings(first.settings);
          setSavedSnapshot({
            name: first.name,
            domain: domainVal,
            settings: first.settings,
          });
          setUndoStack([]);
          try {
            localStorage.setItem('banner_settings_v2', JSON.stringify(first.settings));
            localStorage.setItem(
              'banner_meta_v2',
              JSON.stringify({ name: first.name, domain: domainVal })
            );
          } catch {
            // Ignore quota errors
          }
        }
      } catch {
        if (!cancelled) {
          setProjects([]);
        }
      } finally {
        if (!cancelled) setSyncingCloud(false);
      }
    };

    loadCloud();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (settings.forcedLang) {
      setPreviewLang(settings.forcedLang);
    } else {
      setPreviewLang(lang);
      setEditLang(lang);
    }
  }, [settings.forcedLang, lang]);

  useEffect(() => {
    setNewCookieDuration((prev) => {
      if (lang === 'de' && prev === '30 days') return '30 Tage';
      if (lang === 'en' && prev === '30 Tage') return '30 days';
      return prev;
    });
  }, [lang]);

  const updateField = (name, value) => {
    pushUndoSnapshot();
    setSettings((prev) => {
      const next = { ...prev, [name]: value };
      persistLocalDraft(next);
      return next;
    });
  };

  const updateTranslation = (lang, field, value) => {
    pushUndoSnapshot();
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
      persistLocalDraft(next);
      return next;
    });
  };

  const isSameValue = (a, b) => {
    if (a === b) return true;
    if (typeof a === 'object' || typeof b === 'object') {
      return JSON.stringify(a) === JSON.stringify(b);
    }
    return false;
  };

  const getFieldRevertMeta = (field) => {
    const current = settings[field];
    const saved = savedSnapshot.settings[field];
    const fallback = DEFAULT_BANNER_SETTINGS[field];
    if (!isSameValue(current, saved)) {
      return {
        canRevert: true,
        target: saved,
        title: t.revertToSaved,
      };
    }
    if (!isSameValue(current, fallback)) {
      return {
        canRevert: true,
        target: fallback,
        title: t.revertToDefault,
      };
    }
    return { canRevert: false, target: current, title: t.revertUnchanged };
  };

  const revertField = (field) => {
    const meta = getFieldRevertMeta(field);
    if (!meta.canRevert) return;
    pushUndoSnapshot();
    setSettings((prev) => {
      const next = { ...prev, [field]: meta.target };
      persistLocalDraft(next);
      return next;
    });
    if (field === 'bannerAnimation' || field === 'animationSpeed') {
      setAnimationKey((k) => k + 1);
    }
    displayToast(t.toasts.elementReset);
  };

  const canRevertFields = (fields) =>
    fields.some((f) => getFieldRevertMeta(f).canRevert);

  const revertFields = (fields) => {
    if (!canRevertFields(fields)) return;
    pushUndoSnapshot();
    const anyDiffFromSaved = fields.some(
      (f) => !isSameValue(settings[f], savedSnapshot.settings[f])
    );
    setSettings((prev) => {
      const next = { ...prev };
      fields.forEach((f) => {
        next[f] = anyDiffFromSaved
          ? savedSnapshot.settings[f]
          : DEFAULT_BANNER_SETTINGS[f];
      });
      persistLocalDraft(next);
      return next;
    });
    displayToast(t.toasts.sectionReset);
  };

  const getTranslationRevertMeta = (langCode, field) => {
    const current = settings.translations?.[langCode]?.[field] || '';
    const saved = savedSnapshot.settings.translations?.[langCode]?.[field] || '';
    const fallback = DEFAULT_BANNER_SETTINGS.translations?.[langCode]?.[field] || '';
    if (current !== saved) {
      return {
        canRevert: true,
        target: saved,
        title: t.revertToSaved,
      };
    }
    if (current !== fallback) {
      return {
        canRevert: true,
        target: fallback,
        title: t.revertToDefault,
      };
    }
    return { canRevert: false, target: current, title: t.revertUnchanged };
  };

  const revertTranslationField = (langCode, field) => {
    const meta = getTranslationRevertMeta(langCode, field);
    if (!meta.canRevert) return;
    pushUndoSnapshot();
    setSettings((prev) => {
      const next = {
        ...prev,
        translations: {
          ...prev.translations,
          [langCode]: {
            ...(prev.translations?.[langCode] || {}),
            [field]: meta.target,
          },
        },
      };
      persistLocalDraft(next);
      return next;
    });
    displayToast(t.toasts.translationReset);
  };

  const getMetaRevert = (key) => {
    const current = key === 'name' ? projectName : projectDomain;
    const saved = key === 'name' ? savedSnapshot.name : savedSnapshot.domain;
    const fallback = key === 'name' ? 'Main Website Banner' : 'nordwerk.studio';
    if (current !== saved) {
      return { canRevert: true, target: saved, title: t.revertToSaved };
    }
    if (current !== fallback) {
      return { canRevert: true, target: fallback, title: t.revertToDefault };
    }
    return { canRevert: false, target: current, title: t.revertUnchanged };
  };

  const revertMeta = (key) => {
    const meta = getMetaRevert(key);
    if (!meta.canRevert) return;
    pushUndoSnapshot();
    if (key === 'name') {
      setProjectName(meta.target);
      persistLocalDraft(settings, meta.target, projectDomain);
    } else {
      setProjectDomain(meta.target);
      persistLocalDraft(settings, projectName, meta.target);
    }
    displayToast(t.toasts.fieldReset);
  };

  const applyPreset = (preset) => {
    pushUndoSnapshot();
    setSettings((prev) => {
      const next = {
        ...prev,
        bannerBgColor: preset.bannerBgColor,
        bannerTextColor: preset.bannerTextColor,
        buttonBgColor: preset.buttonBgColor,
        buttonTextColor: preset.buttonTextColor,
        linkColor: preset.linkColor,
        activeColor: preset.activeColor,
        borderStyle: preset.borderStyle || prev.borderStyle,
        borderColor: preset.borderColor || prev.borderColor,
        borderWidth: preset.borderWidth ?? prev.borderWidth,
      };
      persistLocalDraft(next);
      return next;
    });
  };

  const toggleCategory = (category) => {
    if (category === 'necessary') return;
    pushUndoSnapshot();
    setSettings((prev) => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category];
      const next = { ...prev, categories };
      persistLocalDraft(next);
      return next;
    });
  };

  const handleAddCookie = (e) => {
    e.preventDefault();
    if (!newCookieName.trim()) return;
    const entry = {
      name: newCookieName.trim().slice(0, 80),
      provider: (newCookieProvider || 'First-Party').trim().slice(0, 80),
      category: newCookieCategory,
      duration: (newCookieDuration || (lang === 'de' ? 'Sitzung' : 'Session')).trim().slice(0, 60),
      purpose: (newCookiePurpose || t.defaultCookiePurpose).trim().slice(0, 240),
    };
    updateField('cookies', [...(settings.cookies || []), entry]);
    setNewCookieName('');
    setNewCookieProvider('');
    setNewCookiePurpose('');
    displayToast(t.toasts.cookieAdded);
  };

  const handleRemoveCookie = (idx) => {
    updateField(
      'cookies',
      (settings.cookies || []).filter((_, i) => i !== idx)
    );
  };

  const handleAddServiceTemplate = (tpl) => {
    const items = templateToInventoryItems(tpl, lang);
    const existingKeys = new Set(
      (settings.cookies || []).map((c) => `${c.name.toLowerCase()}::${c.provider.toLowerCase()}`)
    );
    const freshItems = items.filter(
      (item) => !existingKeys.has(`${item.name.toLowerCase()}::${item.provider.toLowerCase()}`)
    );
    pushUndoSnapshot();
    setSettings((prev) => {
      const nextCookies = [...(prev.cookies || []), ...freshItems].slice(0, 30);
      const nextCats = prev.categories.includes(tpl.category)
        ? prev.categories
        : [...prev.categories, tpl.category];
      const nextBlocked = tpl.isIframeService
        ? Array.from(new Set([...(prev.contentBlockerServices || []), tpl.id])).slice(0, 12)
        : prev.contentBlockerServices;
      const next = {
        ...prev,
        cookies: nextCookies,
        categories: nextCats,
        contentBlockerServices: nextBlocked,
      };
      persistLocalDraft(next);
      return next;
    });
    displayToast(t.toasts.serviceAdded);
  };

  const handleScanWebsite = async (e) => {
    e.preventDefault();
    const target = (scanUrl || projectDomain || '').trim();
    if (!target) return;
    setScanning(true);
    setScanError('');
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScanError(data?.error || t.toasts.scanFailed);
        setScanResult(null);
        displayToast(data?.error || t.toasts.scanFailed, 'error');
      } else {
        setScanResult(data);
        displayToast(t.toasts.scanDone);
      }
    } catch {
      setScanError(t.toasts.scanFailed);
      setScanResult(null);
      displayToast(t.toasts.scanFailed, 'error');
    } finally {
      setScanning(false);
    }
  };

  const handleImportScannedServices = () => {
    const matchedIds = Array.isArray(scanResult?.matchedServices) ? scanResult.matchedServices : [];
    const matchedTemplates = SERVICE_CATALOG.filter((tpl) => matchedIds.includes(tpl.id));
    const existingKeys = new Set(
      (settings.cookies || []).map((c) => `${c.name.toLowerCase()}::${c.provider.toLowerCase()}`)
    );
    const additions = [];
    const catSet = new Set(settings.categories || ['necessary']);
    const blockerSet = new Set(settings.contentBlockerServices || []);

    matchedTemplates.forEach((tpl) => {
      catSet.add(tpl.category);
      if (tpl.isIframeService) blockerSet.add(tpl.id);
      templateToInventoryItems(tpl, lang).forEach((item) => {
        const key = `${item.name.toLowerCase()}::${item.provider.toLowerCase()}`;
        if (!existingKeys.has(key)) {
          existingKeys.add(key);
          additions.push(item);
        }
      });
    });

    (scanResult?.httpCookies || []).forEach((cName) => {
      const key = `${String(cName).toLowerCase()}::first-party`;
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        additions.push({
          name: String(cName).slice(0, 80),
          provider: 'First-Party',
          category: 'necessary',
          duration: lang === 'de' ? 'Sitzung' : 'Session',
          purpose: t.defaultCookiePurpose,
        });
      }
    });

    if (additions.length === 0) return;
    pushUndoSnapshot();
    setSettings((prev) => {
      const next = {
        ...prev,
        cookies: [...(prev.cookies || []), ...additions].slice(0, 30),
        categories: Array.from(catSet),
        contentBlockerServices: Array.from(blockerSet).slice(0, 12),
      };
      persistLocalDraft(next);
      return next;
    });
    displayToast(t.toasts.serviceAdded);
  };

  const handleBumpConsentVersion = () => {
    const current = Number(settings.consentVersion || 1);
    const nextVersion = current >= 9999 ? 9999 : current + 1;
    updateField('consentVersion', nextVersion);
    displayToast(t.toasts.versionBumped);
  };

  const handleAddCrossDomain = (e) => {
    e.preventDefault();
    const cleaned = newCrossDomain
      .trim()
      .replace(/^https?:\/\//i, '')
      .split('/')[0]
      .toLowerCase()
      .slice(0, 120);
    if (!cleaned) return;
    const current = Array.isArray(settings.crossDomainTargets) ? settings.crossDomainTargets : [];
    if (current.includes(cleaned) || current.length >= 10) return;
    updateField('crossDomainTargets', [...current, cleaned]);
    setNewCrossDomain('');
  };

  const handleRemoveCrossDomain = (idx) => {
    const current = Array.isArray(settings.crossDomainTargets) ? settings.crossDomainTargets : [];
    updateField(
      'crossDomainTargets',
      current.filter((_, i) => i !== idx)
    );
  };

  const toggleBlockedService = (serviceId) => {
    const current = Array.isArray(settings.contentBlockerServices)
      ? settings.contentBlockerServices
      : [];
    const next = current.includes(serviceId)
      ? current.filter((s) => s !== serviceId)
      : [...current, serviceId].slice(0, 12);
    updateField('contentBlockerServices', next);
  };

  const handleAuditDecision = ({ action, preferences, abVariant }) => {
    const updated = appendLocalAuditLog({
      visitorId: 'studio-preview',
      action,
      preferences,
      abVariant: abVariant || 'A',
      framework: settings.complianceFramework || 'gdpr',
      consentVersion: Number(settings.consentVersion || 1),
      country: previewLang === 'de' ? 'DE' : previewLang === 'fr' ? 'FR' : 'US',
      lang: previewLang,
    });
    setAuditLogs(updated);
  };

  const handleClearLocalLogs = () => {
    clearLocalAuditLogs();
    setAuditLogs([]);
    displayToast(t.toasts.logsCleared);
  };

  const handleSelectProject = (project) => {
    const domainVal = project.domain || 'nordwerk.studio';
    setActiveBannerId(project.id);
    setProjectName(project.name);
    setProjectDomain(domainVal);
    setSettings(project.settings);
    setSavedSnapshot({
      name: project.name,
      domain: domainVal,
      settings: project.settings,
    });
    setUndoStack([]);
    persistLocalDraft(project.settings, project.name, domainVal);
  };

  const handleCreateNewProject = async () => {
    if (!user || !isVerified) {
      displayToast(t.toasts.needVerifiedCreate, 'error');
      return;
    }
    setSaving(true);
    try {
      const created = await createBannerConfig(user.uid, {
        name: `Banner ${projects.length + 1}`,
        domain: 'new-domain.com',
        settings: DEFAULT_BANNER_SETTINGS,
      });
      setProjects((prev) => [created, ...prev]);
      handleSelectProject(created);
      displayToast(t.toasts.projectCreated);
    } catch {
      displayToast(t.toasts.projectCreateError, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!activeBannerId || !user) return;
    setSaving(true);
    try {
      await deleteBannerConfig(activeBannerId);
      const remaining = projects.filter((p) => p.id !== activeBannerId);
      setProjects(remaining);
      if (remaining.length > 0) {
        handleSelectProject(remaining[0]);
      } else {
        setActiveBannerId(null);
        setProjectName('Main Website Banner');
        setProjectDomain('nordwerk.studio');
        setSavedSnapshot({
          name: 'Main Website Banner',
          domain: 'nordwerk.studio',
          settings: DEFAULT_BANNER_SETTINGS,
        });
      }
      displayToast(t.toasts.bannerDeleted);
    } catch {
      displayToast(t.toasts.bannerDeleteError, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    const normalizedName = projectName.trim() || 'Main Website Banner';
    const normalizedDomain = projectDomain.trim();
    if (normalizedName !== projectName) setProjectName(normalizedName);
    if (normalizedDomain !== projectDomain) setProjectDomain(normalizedDomain);

    setSaving(true);
    persistLocalDraft(settings, normalizedName, normalizedDomain);

    if (!user) {
      setSavedSnapshot({
        name: normalizedName,
        domain: normalizedDomain,
        settings,
      });
      setSaving(false);
      displayToast(t.toasts.savedLocalNeedLogin);
      return;
    }

    if (!isVerified) {
      setSaving(false);
      displayToast(t.toasts.savedLocalNeedVerify, 'error');
      return;
    }

    try {
      await ensureUserProfiles(user);
      if (activeBannerId) {
        try {
          await updateBannerConfig(activeBannerId, {
            name: normalizedName,
            domain: normalizedDomain,
            settings,
          });
          setProjects((prev) =>
            prev.map((p) =>
              p.id === activeBannerId
                ? { ...p, name: normalizedName, domain: normalizedDomain, settings }
                : p
            )
          );
        } catch (updateErr) {
          const msg = updateErr instanceof Error ? updateErr.message : '';
          if (msg.includes('No document to update') || msg.includes('not-found')) {
            const recreated = await createBannerConfig(user.uid, {
              name: normalizedName,
              domain: normalizedDomain,
              settings,
            });
            setProjects((prev) => [recreated, ...prev.filter((p) => p.id !== activeBannerId)]);
            setActiveBannerId(recreated.id);
          } else {
            throw updateErr;
          }
        }
      } else {
        const created = await createBannerConfig(user.uid, {
          name: normalizedName,
          domain: normalizedDomain,
          settings,
        });
        setProjects((prev) => [created, ...prev]);
        setActiveBannerId(created.id);
      }
      setSavedSnapshot({
        name: normalizedName,
        domain: normalizedDomain,
        settings,
      });
      displayToast(t.toasts.savedCloud);
    } catch {
      displayToast(t.toasts.savedLocalSyncFailed, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    displayToast(t.toasts.signedOut);
  };

  const textContrast = useMemo(
    () => getContrastRatio(settings.bannerTextColor, settings.bannerBgColor),
    [settings.bannerTextColor, settings.bannerBgColor]
  );
  const buttonContrast = useMemo(
    () => getContrastRatio(settings.buttonTextColor, settings.buttonBgColor),
    [settings.buttonTextColor, settings.buttonBgColor]
  );
  const textGrade = getContrastGrade(textContrast);
  const buttonGrade = getContrastGrade(buttonContrast);
  const isBitvCompliant = textGrade !== 'FAIL' && buttonGrade !== 'FAIL';

  const fixContrast = () => {
    const fixedBannerText = suggestAccessibleForeground(settings.bannerBgColor);
    const fixedButtonText = suggestAccessibleForeground(settings.buttonBgColor);
    pushUndoSnapshot();
    setSettings((prev) => {
      const next = {
        ...prev,
        bannerTextColor: fixedBannerText,
        buttonTextColor: fixedButtonText,
      };
      persistLocalDraft(next);
      return next;
    });
    displayToast(t.toasts.contrastFixed);
  };

  const standaloneCode = useMemo(
    () => generateStandaloneScript(settings, projectDomain),
    [settings, projectDomain]
  );
  const htmlHeadSnippet = useMemo(
    () => generateHtmlHeadSnippet(settings, projectDomain),
    [settings, projectDomain]
  );
  const reactComponentCode = useMemo(
    () => generateReactComponentExport(settings, projectDomain, editLang),
    [settings, projectDomain, editLang]
  );
  const gtmCode = useMemo(
    () => generateGtmTemplateExport(settings, projectDomain),
    [settings, projectDomain]
  );
  const wpPluginCode = useMemo(
    () => generateWordPressPluginExport(settings, projectDomain),
    [settings, projectDomain]
  );
  const jsonConfigCode = useMemo(
    () => JSON.stringify(buildExportConfig(settings, projectDomain), null, 2),
    [settings, projectDomain]
  );

  const activeExportText =
    exportFormat === 'standalone'
      ? standaloneCode
      : exportFormat === 'html'
        ? htmlHeadSnippet
        : exportFormat === 'react'
          ? reactComponentCode
          : exportFormat === 'gtm'
            ? gtmCode
            : exportFormat === 'wordpress'
              ? wpPluginCode
              : jsonConfigCode;

  const activeExportFilename =
    exportFormat === 'standalone'
      ? 'pixelcoda-shield.js'
      : exportFormat === 'html'
        ? 'pixelcoda-shield-embed.html'
        : exportFormat === 'react'
          ? 'CookieBanner.tsx'
          : exportFormat === 'gtm'
            ? 'pixelcoda-shield-gtm.json'
            : exportFormat === 'wordpress'
              ? 'pixelcoda-shield-wp.php'
              : 'pixelcoda-shield-config.json';

  const filteredCatalog = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    if (!q) return SERVICE_CATALOG;
    return SERVICE_CATALOG.filter(
      (tpl) =>
        tpl.name.toLowerCase().includes(q) ||
        tpl.provider.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        tpl.cookies.some((c) => c.toLowerCase().includes(q))
    );
  }, [serviceSearch]);

  const mergedAuditLogs = useMemo(() => {
    const backendEntries = Array.isArray(backendLogs)
      ? backendLogs.map((row, idx) => ({
          id: `srv_${row.id ?? idx}`,
          visitorId: String(row.visitor_id || 'visitor'),
          action: String(row.action || 'update'),
          preferences: row.preferences || {
            necessary: true,
            performance: false,
            functional: false,
            advertising: false,
          },
          abVariant: row.ab_variant === 'B' ? 'B' : 'A',
          framework: String(row.consent_policy || settings.complianceFramework || 'gdpr').toLowerCase(),
          consentVersion: Number(row.consent_version || 1),
          country: String(row.country || 'DE'),
          lang: String(row.lang || 'en'),
          timestamp: String(row.created_at || new Date().toISOString()),
          source: 'backend',
        }))
      : [];
    return [...auditLogs, ...backendEntries];
  }, [auditLogs, backendLogs, settings.complianceFramework]);

  const auditStats = useMemo(() => computeConsentStats(mergedAuditLogs), [mergedAuditLogs]);

  const filteredAuditLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return mergedAuditLogs.filter((entry) => {
      if (logActionFilter !== 'all' && entry.action !== logActionFilter) return false;
      if (!q) return true;
      return (
        entry.visitorId.toLowerCase().includes(q) ||
        entry.framework.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.country.toLowerCase().includes(q)
      );
    });
  }, [mergedAuditLogs, logSearch, logActionFilter]);

  const handleDownloadAuditCsv = () => {
    const csv = exportAuditLogsCsv(filteredAuditLogs);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pixelcoda-shield-audit-log.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    displayToast(t.toasts.csvDownloaded);
  };

  const handleDownloadAuditJson = () => {
    const json = JSON.stringify(filteredAuditLogs, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pixelcoda-shield-audit-log.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    displayToast(`${t.toasts.downloaded} pixelcoda-shield-audit-log.json`);
  };

  const copyExport = async () => {
    try {
      await navigator.clipboard.writeText(activeExportText);
      setCopied(true);
      displayToast(`${activeExportFilename} ${t.toasts.copiedClip}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      displayToast(t.toasts.copyFailed, 'error');
    }
  };

  const downloadExport = () => {
    const blob = new Blob([activeExportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeExportFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    displayToast(`${t.toasts.downloaded} ${activeExportFilename}`);
  };

  const handleImportJson = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        pushUndoSnapshot();
        const nextDomain = parsed.domain || projectDomain;
        setSettings((prev) => {
          const next = {
            ...prev,
            bannerPosition: parsed.position || prev.bannerPosition,
            bannerLayout: parsed.layout || prev.bannerLayout,
            bannerStyle: parsed.style || prev.bannerStyle,
            forcedLang: parsed.forcedLang === 'auto' ? '' : parsed.forcedLang ?? prev.forcedLang,
            consentLifetime: parsed.consentLifetime ?? prev.consentLifetime,
            categories: Array.isArray(parsed.categories) ? parsed.categories : prev.categories,
            equalButtons: parsed.equalButtons ?? prev.equalButtons,
            googleConsentMode: parsed.googleConsentMode ?? prev.googleConsentMode,
            complianceFramework: parsed.complianceFramework || prev.complianceFramework,
            consentVersion: parsed.consentVersion ?? prev.consentVersion,
            cookieDomain: typeof parsed.cookieDomain === 'string' ? parsed.cookieDomain : prev.cookieDomain,
            bannerLogoUrl:
              typeof parsed.branding?.logoUrl === 'string' ? parsed.branding.logoUrl : prev.bannerLogoUrl,
            hideBranding: parsed.branding?.hideBranding ?? prev.hideBranding,
            geoTargetingEnabled: parsed.geoTargeting?.enabled ?? prev.geoTargetingEnabled,
            geoTargetingMode: parsed.geoTargeting?.mode || prev.geoTargetingMode,
            geoEndpoint: parsed.geoTargeting?.endpoint || prev.geoEndpoint,
            crossDomainEnabled: parsed.crossDomain?.enabled ?? prev.crossDomainEnabled,
            crossDomainTargets: Array.isArray(parsed.crossDomain?.targets)
              ? parsed.crossDomain.targets
              : prev.crossDomainTargets,
            contentBlockerEnabled: parsed.contentBlocker?.enabled ?? prev.contentBlockerEnabled,
            contentBlockerServices: Array.isArray(parsed.contentBlocker?.services)
              ? parsed.contentBlocker.services
              : prev.contentBlockerServices,
            contentBlockerTitle: parsed.contentBlocker?.title || prev.contentBlockerTitle,
            contentBlockerText: parsed.contentBlocker?.text || prev.contentBlockerText,
            contentBlockerButtonLabel:
              parsed.contentBlocker?.buttonLabel || prev.contentBlockerButtonLabel,
            abTestEnabled: parsed.abTest?.enabled ?? prev.abTestEnabled,
            abTestName: parsed.abTest?.name || prev.abTestName,
            abVariantBMessage: parsed.abTest?.variantB?.message || prev.abVariantBMessage,
            abVariantBAcceptLabel:
              parsed.abTest?.variantB?.acceptAllLabel || prev.abVariantBAcceptLabel,
            abVariantBDenyLabel:
              parsed.abTest?.variantB?.denyAllLabel || prev.abVariantBDenyLabel,
            abVariantBButtonBg: parsed.abTest?.variantB?.buttonBg || prev.abVariantBButtonBg,
            abVariantBButtonText: parsed.abTest?.variantB?.buttonText || prev.abVariantBButtonText,
            bannerBgColor: parsed.theme?.bg || prev.bannerBgColor,
            bannerTextColor: parsed.theme?.text || prev.bannerTextColor,
            buttonBgColor: parsed.theme?.buttonBg || prev.buttonBgColor,
            buttonTextColor: parsed.theme?.buttonText || prev.buttonTextColor,
            linkColor: parsed.theme?.link || prev.linkColor,
            activeColor: parsed.theme?.accent || prev.activeColor,
            overlayBgColor: parsed.theme?.overlayBg || prev.overlayBgColor,
            overlayBlur: parsed.theme?.overlayBlur ?? prev.overlayBlur,
            borderStyle: parsed.theme?.borderStyle || prev.borderStyle,
            borderColor: parsed.theme?.borderColor || prev.borderColor,
            borderWidth: parsed.theme?.borderWidth ?? prev.borderWidth,
            buttonBorderRadius: parsed.theme?.radius ?? prev.buttonBorderRadius,
            fontFamily: parsed.theme?.fontFamily || prev.fontFamily,
            fontSize: parsed.theme?.fontSize ?? prev.fontSize,
            bannerAnimation: parsed.theme?.animation || prev.bannerAnimation,
            animationSpeed: parsed.theme?.animationSpeed || prev.animationSpeed,
            customCss: typeof parsed.theme?.customCss === 'string' ? parsed.theme.customCss : prev.customCss,
            showFloatButton: parsed.floatButton?.enabled ?? prev.showFloatButton,
            floatButtonPosition: parsed.floatButton?.position || prev.floatButtonPosition,
            floatButtonStyle: parsed.floatButton?.style || prev.floatButtonStyle,
            floatButtonLabel: parsed.floatButton?.label || prev.floatButtonLabel,
            cookies: Array.isArray(parsed.cookies) ? parsed.cookies : prev.cookies,
            translations: parsed.translations || prev.translations,
            backendSyncEnabled: parsed.backend?.enabled ?? prev.backendSyncEnabled,
            backendApiKey:
              typeof parsed.backend?.apiKey === 'string'
                ? parsed.backend.apiKey
                : prev.backendApiKey,
            backendEndpoint:
              typeof parsed.backend?.endpoint === 'string'
                ? parsed.backend.endpoint
                : prev.backendEndpoint,
          };
          persistLocalDraft(next, projectName, nextDomain);
          return next;
        });
        if (parsed.domain) setProjectDomain(parsed.domain);
        displayToast(t.toasts.imported);
      } catch {
        displayToast(t.toasts.invalidJson, 'error');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleCheckBackend = async () => {
    setBackendChecking(true);
    const res = await checkBackendHealth(settings.backendEndpoint);
    setBackendStatus(res);
    setBackendChecking(false);
    displayToast(res.ok ? t.backend.apiOnline : `${t.backend.apiOffline}: ${res.message}`, res.ok ? 'success' : 'error');
  };

  const handlePushBackendConfig = async () => {
    if (!String(settings.backendApiKey || '').trim()) {
      displayToast(t.backend.needKey, 'error');
      return;
    }
    setBackendPushing(true);
    try {
      await syncConfigToBackend(
        settings.backendApiKey,
        settings,
        projectDomain,
        settings.backendEndpoint
      );
      displayToast(t.backend.pushOk);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.backend.pushErr;
      displayToast(`${t.backend.pushErr}: ${msg}`, 'error');
    } finally {
      setBackendPushing(false);
    }
  };

  const handleLoadBackendLogs = async () => {
    if (!String(settings.backendApiKey || '').trim()) {
      displayToast(t.backend.needKey, 'error');
      return;
    }
    setBackendLogsLoading(true);
    try {
      const rows = await fetchConsentsByApiKey(
        settings.backendApiKey,
        settings.backendEndpoint
      );
      setBackendLogs(rows);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.backend.pushErr;
      displayToast(`${t.backend.pushErr}: ${msg}`, 'error');
    } finally {
      setBackendLogsLoading(false);
    }
  };

  const lifetimeDays = Math.floor((Number(settings.consentLifetime) || 0) / 86400);
  const lifetimeHours = Math.floor(((Number(settings.consentLifetime) || 0) % 86400) / 3600);

  return (
    <div
      ref={studioRootRef}
      className={`flex min-h-screen flex-col overflow-x-clip bg-[#0b0d12] text-white lg:h-screen lg:overflow-hidden ${
        isLight ? 'cs-studio-light' : ''
      }`}
      style={{
        backgroundImage: isLight
          ? 'radial-gradient(ellipse 65% 45% at 68% 12%, rgba(37, 99, 235, 0.08), transparent 70%)'
          : 'radial-gradient(ellipse 65% 45% at 68% 12%, rgba(37, 99, 235, 0.14), transparent 70%)',
      }}
    >
      <a href="#main-studio" className="skip-link">
        {t.skipToStudio}
      </a>

      <AppPreloader active={!hydrated || syncingCloud || saving} />

      <header
        className={`sticky top-0 z-30 shrink-0 px-3 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2 backdrop-blur-md lg:static lg:bg-transparent lg:backdrop-blur-none sm:px-5 sm:pt-4 sm:pb-1 ${
          isLight ? 'bg-[#f1f4f8]/82' : 'bg-[#0b0d12]/80'
        }`}
      >
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <Link
            href="/"
            aria-label="PixelCoda Shield"
            className="studio-float-enter studio-capsule inline-flex h-11 items-center rounded-full border border-white/12 bg-[#131722]/90 px-3 text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-colors hover:border-white/25 whitespace-nowrap shrink-0 sm:h-12 sm:px-4"
          >
            <span className="inline-flex sm:hidden">
              <BrandLogo size={20} variant={isLight ? 'light' : 'dark'} showWordmark={false} />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandLogo size={20} variant={isLight ? 'light' : 'dark'} />
            </span>
          </Link>

          <nav
            role="tablist"
            aria-label={t.navAria}
            className="studio-float-enter studio-capsule hidden md:flex h-12 items-center gap-1 rounded-full border border-white/12 bg-[#131722]/90 p-1.5 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl"
          >
            {navTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-9 rounded-full px-4 text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-[#0b0d12] shadow-sm'
                      : 'text-white/75 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Float Capsule 3: Theme, Language Switcher, Account & Save Action */}
          <div className="studio-float-enter studio-capsule inline-flex h-11 items-center gap-1 rounded-full border border-white/12 bg-[#131722]/90 p-1 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl shrink-0 sm:h-12 sm:gap-1.5 sm:p-1.5">
            <ThemeToggle variant={isLight ? 'light' : 'dark'} compact />
            <LanguageToggle variant={isLight ? 'light' : 'dark'} compact />
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white whitespace-nowrap shrink-0 sm:px-3"
                aria-label={t.signOutAria}
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline max-w-[130px] truncate">
                  {user.displayName || user.email}
                </span>
              </button>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white whitespace-nowrap shrink-0 sm:px-3.5"
                aria-label={t.signIn}
              >
                <UserCircleIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t.signIn}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleGlobalUndo}
              disabled={undoStack.length === 0}
              title={undoStack.length > 0 ? t.undoTitle : t.undoDisabledTitle}
              aria-label={t.undoTitle}
              className="hidden lg:inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-35 disabled:hover:bg-transparent whitespace-nowrap shrink-0"
            >
              <ArrowUturnLeftIcon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">{t.undo}</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-all active:scale-[0.97] disabled:opacity-60 whitespace-nowrap shrink-0 sm:px-4 sm:text-[13px] ${
                hasUnsavedChanges
                  ? 'bg-[#3b82f6] text-white hover:bg-[#2563eb]'
                  : 'bg-white text-[#0b0d12] hover:bg-white/90'
              }`}
            >
              <span className="sm:hidden">{saving ? '...' : hasUnsavedChanges ? t.saveShort : t.savedShort}</span>
              <span className="hidden sm:inline">{saving ? t.saving : hasUnsavedChanges ? t.saveChanges : t.savedShort}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Icon-Enhanced Snap Sub-Nav Rail (scrolls inline so mobile sticky height stays under 15%) */}
      {mobilePane === 'editor' && (
        <div
          role="tablist"
          aria-label={t.navAriaMobile}
          className="no-scrollbar flex snap-x snap-mandatory items-center gap-1.5 overflow-x-auto px-3 pt-1.5 pb-1 md:hidden"
        >
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[42px] shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-all active:scale-[0.96] whitespace-nowrap ${
                  isActive
                    ? isLight
                      ? 'border-[#0f1115] bg-[#0f1115] text-white'
                      : 'border-white bg-white text-[#0b0d12]'
                    : isLight
                      ? 'border-[#0f1115]/12 bg-white/90 text-[#374151]'
                      : 'border-white/10 bg-[#131722]/85 text-white/75'
                }`}
              >
                <TabIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div
        id="main-studio"
        className="grid flex-1 grid-cols-1 gap-4 p-3 sm:p-5 lg:grid-cols-[435px_1fr] lg:overflow-hidden"
      >
        <aside
          className={`studio-float-enter studio-panel flex-col justify-between rounded-2xl border border-white/10 bg-[#12151e]/95 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl pb-28 lg:overflow-y-auto lg:pb-0 ${
            isLight ? 'studio-scroll' : 'studio-scroll-dark'
          } ${mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'}`}
        >
          <div className="p-4 space-y-5 sm:p-5">
            {/* Cloud Workspace Switcher */}
            <section aria-label={t.selectProjectAria} className="space-y-3">
              {user && !isVerified && (
                <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3.5 text-[13px] text-amber-200">
                  <p className="font-semibold">{t.verificationTitle}</p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-200/80">
                    {t.verificationDesc}
                  </p>
                  <div className="mt-2 flex gap-3">
                    <button type="button" onClick={refreshUser} className="font-semibold underline">
                      {t.verificationCheck}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        resendVerification(lang)
                          .then(() => displayToast(t.verificationSentToast))
                          .catch(() => displayToast(t.verificationErrorToast, 'error'))
                      }
                      className="font-semibold underline"
                    >
                      {t.verificationResend}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-white/65">
                  {user ? t.cloudWorkspace : t.localDraft}
                </span>
                {user ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCreateNewProject}
                      className="inline-flex h-10 sm:h-8 items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3 text-xs font-semibold text-white/90 hover:bg-white/10"
                    >
                      <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.newProject}</span>
                    </button>
                    {activeBannerId && (
                      <button
                        type="button"
                        onClick={handleDeleteProject}
                        aria-label={t.deleteBannerAria}
                        className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/15 text-red-300 hover:bg-red-500/15"
                      >
                        <TrashIcon className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="text-xs font-semibold text-[#60a5fa] hover:text-[#93c5fd]"
                  >
                    {t.enableCloudSync}
                  </Link>
                )}
              </div>

              {user && projects.length > 0 && (
                <select
                  aria-label={t.selectProjectAria}
                  value={activeBannerId || ''}
                  onChange={(e) => {
                    const found = projects.find((p) => p.id === e.target.value);
                    if (found) handleSelectProject(found);
                  }}
                  className={INPUT_DARK}
                >
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name} ({proj.domain || t.noDomain})
                    </option>
                  ))}
                </select>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="projectName" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.bannerName}
                    </label>
                    <RevertButton
                      canRevert={getMetaRevert('name').canRevert}
                      onClick={() => revertMeta('name')}
                      label={t.bannerName}
                      title={getMetaRevert('name').title}
                    />
                  </div>
                  <input
                    id="projectName"
                    type="text"
                    value={projectName}
                    onChange={(e) => {
                      const val = e.target.value;
                      pushUndoSnapshot();
                      setProjectName(val);
                      persistLocalDraft(settings, val, projectDomain);
                    }}
                    className={INPUT_DARK}
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="projectDomain" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.targetDomain}
                    </label>
                    <RevertButton
                      canRevert={getMetaRevert('domain').canRevert}
                      onClick={() => revertMeta('domain')}
                      label={t.targetDomain}
                      title={getMetaRevert('domain').title}
                    />
                  </div>
                  <input
                    id="projectDomain"
                    type="text"
                    value={projectDomain}
                    onChange={(e) => {
                      const val = e.target.value;
                      pushUndoSnapshot();
                      setProjectDomain(val);
                      persistLocalDraft(settings, projectName, val);
                    }}
                    className={`${INPUT_DARK} font-mono`}
                  />
                </div>
              </div>
            </section>

            {/* APPEARANCE TAB */}
            {activeTab === 'design' && (
              <div className="space-y-4">
                {/* Live BITV 2.0 Contrast Telemetry */}
                <div
                  className={`rounded-xl border px-3.5 py-3 text-[13px] ${
                    isBitvCompliant
                      ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200'
                      : 'border-red-400/30 bg-red-500/15 text-red-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-semibold">
                      {isBitvCompliant ? (
                        <ShieldCheckIcon className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <ExclamationTriangleIcon className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                      )}
                      <span>
                        {isBitvCompliant ? t.contrastOk : t.contrastFail}
                      </span>
                    </div>
                    {!isBitvCompliant && (
                      <button
                        type="button"
                        onClick={fixContrast}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0b0d12] hover:bg-white/90"
                      >
                        <SparklesIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.autoFix}</span>
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-3 font-mono text-xs opacity-90 tabular-nums">
                    <span>{t.textContrastLabel} {textContrast}:1 ({textGrade})</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.btnContrastLabel} {buttonContrast}:1 ({buttonGrade})</span>
                  </div>
                </div>

                {/* Theme Presets */}
                <AccordionSection
                  title={t.themePresets}
                  defaultOpen={true}
                  headerAction={
                    <RevertButton
                      canRevert={canRevertFields([
                        'bannerBgColor',
                        'bannerTextColor',
                        'buttonBgColor',
                        'buttonTextColor',
                        'linkColor',
                        'activeColor',
                        'borderStyle',
                        'borderColor',
                        'borderWidth',
                      ])}
                      onClick={() =>
                        revertFields([
                          'bannerBgColor',
                          'bannerTextColor',
                          'buttonBgColor',
                          'buttonTextColor',
                          'linkColor',
                          'activeColor',
                          'borderStyle',
                          'borderColor',
                          'borderWidth',
                        ])
                      }
                      label={t.themePresets}
                    />
                  }
                >
                  <div className="grid grid-cols-2 gap-2">
                    {THEME_PRESETS.map((preset) => {
                      const isCurrent =
                        settings.bannerBgColor === preset.bannerBgColor &&
                        settings.buttonBgColor === preset.buttonBgColor;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => applyPreset(preset)}
                          className={`flex min-h-[42px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[13px] font-semibold transition-all ${
                            isCurrent
                              ? 'border-white/55 bg-white/10 text-white'
                              : 'border-white/10 bg-[#0b0d12]/70 text-white/80 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-white/25"
                            style={{
                              background: `linear-gradient(135deg, ${preset.bannerBgColor} 50%, ${preset.buttonBgColor} 50%)`,
                            }}
                          />
                          <span className="truncate">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </AccordionSection>

                {/* Visual Layout & Spatial Position Matrix */}
                <AccordionSection
                  title={t.layoutGridTitle}
                  defaultOpen={true}
                  headerAction={
                    <RevertButton
                      canRevert={canRevertFields([
                        'bannerLayout',
                        'bannerPosition',
                        'borderStyle',
                        'borderColor',
                        'borderWidth',
                        'fontFamily',
                        'buttonBorderRadius',
                        'fontSize',
                      ])}
                      onClick={() =>
                        revertFields([
                          'bannerLayout',
                          'bannerPosition',
                          'borderStyle',
                          'borderColor',
                          'borderWidth',
                          'fontFamily',
                          'buttonBorderRadius',
                          'fontSize',
                        ])
                      }
                      label={t.layoutGridTitle}
                    />
                  }
                >
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold tracking-wide text-white/70">
                        {t.bannerLayout}
                      </span>
                      <RevertButton
                        canRevert={getFieldRevertMeta('bannerLayout').canRevert}
                        onClick={() => revertField('bannerLayout')}
                        label={t.bannerLayout}
                        title={getFieldRevertMeta('bannerLayout').title}
                      />
                    </div>
                    {/* 3 Visual Geometric Layout Cards */}
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                      {layoutOptions.map((opt) => {
                        const active = settings.bannerLayout === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateField('bannerLayout', opt.id)}
                            aria-pressed={active}
                            className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center transition-all sm:p-3 ${
                              active
                                ? 'border-[#60a5fa] bg-[#3b82f6]/15 text-white'
                                : 'border-white/10 bg-[#0b0d12]/70 text-white/70 hover:border-white/25 hover:text-white'
                            }`}
                          >
                            <svg viewBox="0 0 48 30" className="h-6 w-10 sm:h-7 sm:w-11" aria-hidden="true">
                              <rect
                                x="1"
                                y="1"
                                width="46"
                                height="28"
                                rx="4"
                                fill="none"
                                stroke="currentColor"
                                strokeOpacity="0.28"
                              />
                              {opt.id === 'modal' && (
                                <rect x="13" y="7" width="22" height="16" rx="2.5" fill="currentColor" />
                              )}
                              {opt.id === 'floating-card' && (
                                <rect x="25" y="12" width="18" height="13" rx="2" fill="currentColor" />
                              )}
                              {opt.id === 'bar' && (
                                <rect x="4" y="20" width="40" height="6" rx="1.5" fill="currentColor" />
                              )}
                            </svg>
                            <span className="text-[11px] font-semibold leading-tight sm:text-xs">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive 6-Zone Spatial Screen Matrix */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold tracking-wide text-white/70">
                        {t.viewportPosition}
                      </span>
                      <RevertButton
                        canRevert={getFieldRevertMeta('bannerPosition').canRevert}
                        onClick={() => revertField('bannerPosition')}
                        label={t.viewportPosition}
                        title={getFieldRevertMeta('bannerPosition').title}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#0b0d12]/80 p-2">
                      {positionMatrix.map((pos) => {
                        const active = settings.bannerPosition === pos.id;
                        return (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() => updateField('bannerPosition', pos.id)}
                            aria-pressed={active}
                            className={`${pos.span} min-h-[40px] sm:min-h-[32px] rounded-lg px-2 py-1 text-[11px] font-semibold transition-all ${
                              active
                                ? 'bg-white text-[#0b0d12]'
                                : 'bg-white/[0.04] text-white/65 hover:bg-white/[0.09] hover:text-white'
                            }`}
                          >
                            {pos.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor="borderStyle" className="text-xs font-semibold tracking-wide text-white/70">
                          {t.surfaceFrame}
                        </label>
                        <RevertButton
                          canRevert={getFieldRevertMeta('borderStyle').canRevert}
                          onClick={() => revertField('borderStyle')}
                          label={t.surfaceFrame}
                          title={getFieldRevertMeta('borderStyle').title}
                        />
                      </div>
                      <select
                        id="borderStyle"
                        value={settings.borderStyle}
                        onChange={(e) => updateField('borderStyle', e.target.value)}
                        className={INPUT_DARK}
                      >
                        <option value="hairline">{t.borderHairline}</option>
                        <option value="elevated">{t.borderElevated}</option>
                        <option value="high-contrast">{t.borderHighContrast}</option>
                      </select>
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor="fontFamily" className="text-xs font-semibold tracking-wide text-white/70">
                          {t.typography}
                        </label>
                        <RevertButton
                          canRevert={getFieldRevertMeta('fontFamily').canRevert}
                          onClick={() => revertField('fontFamily')}
                          label={t.typography}
                          title={getFieldRevertMeta('fontFamily').title}
                        />
                      </div>
                      <select
                        id="fontFamily"
                        value={settings.fontFamily}
                        onChange={(e) => updateField('fontFamily', e.target.value)}
                        className={INPUT_DARK}
                      >
                        <option value="DM Sans, sans-serif">DM Sans</option>
                        <option value="Plus Jakarta Sans, sans-serif">Plus Jakarta Sans</option>
                        <option value="system-ui, sans-serif">System UI</option>
                        <option value="Georgia, serif">Georgia</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-1.5">
                        <label htmlFor="buttonBorderRadius" className="text-xs font-medium text-white/70">
                          {t.radius}
                        </label>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-white tabular-nums">
                            {settings.buttonBorderRadius}px
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('buttonBorderRadius').canRevert}
                            onClick={() => revertField('buttonBorderRadius')}
                            label={t.radius}
                            title={getFieldRevertMeta('buttonBorderRadius').title}
                          />
                        </div>
                      </div>
                      <input
                        id="buttonBorderRadius"
                        type="range"
                        min="0"
                        max="24"
                        value={settings.buttonBorderRadius}
                        onChange={(e) => updateField('buttonBorderRadius', Number(e.target.value))}
                        className="studio-slider-dark w-full"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-1.5">
                        <label htmlFor="fontSize" className="text-xs font-medium text-white/70">
                          {t.size}
                        </label>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-white tabular-nums">
                            {settings.fontSize}px
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('fontSize').canRevert}
                            onClick={() => revertField('fontSize')}
                            label={t.size}
                            title={getFieldRevertMeta('fontSize').title}
                          />
                        </div>
                      </div>
                      <input
                        id="fontSize"
                        type="range"
                        min="12"
                        max="18"
                        value={settings.fontSize}
                        onChange={(e) => updateField('fontSize', Number(e.target.value))}
                        className="studio-slider-dark w-full"
                      />
                    </div>
                  </div>

                  {/* Configurable Border Width & Border Color */}
                  <div className="space-y-2.5 pt-1">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-1.5">
                        <label htmlFor="borderWidth" className="text-xs font-medium text-white/70">
                          {t.borderWidth}
                        </label>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-white tabular-nums">
                            {settings.borderWidth ?? 1}px
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('borderWidth').canRevert}
                            onClick={() => revertField('borderWidth')}
                            label={t.borderWidth}
                            title={getFieldRevertMeta('borderWidth').title}
                          />
                        </div>
                      </div>
                      <input
                        id="borderWidth"
                        type="range"
                        min="0"
                        max="8"
                        value={settings.borderWidth ?? 1}
                        onChange={(e) => updateField('borderWidth', Number(e.target.value))}
                        className="studio-slider-dark w-full"
                      />
                    </div>

                    <SwatchColorField
                      id="borderColor"
                      label={t.colors.borderColor}
                      value={settings.borderColor || '#d1d5db'}
                      onChange={(v) => updateField('borderColor', v)}
                      canRevert={getFieldRevertMeta('borderColor').canRevert}
                      onRevert={() => revertField('borderColor')}
                      revertTitle={getFieldRevertMeta('borderColor').title}
                    />
                  </div>
                </AccordionSection>

                {/* Surface & Action Colors */}
                <AccordionSection
                  title={t.colorMatrix}
                  defaultOpen={false}
                  headerAction={
                    <RevertButton
                      canRevert={canRevertFields([
                        'bannerBgColor',
                        'bannerTextColor',
                        'buttonBgColor',
                        'buttonTextColor',
                        'linkColor',
                        'activeColor',
                        'overlayBgColor',
                      ])}
                      onClick={() =>
                        revertFields([
                          'bannerBgColor',
                          'bannerTextColor',
                          'buttonBgColor',
                          'buttonTextColor',
                          'linkColor',
                          'activeColor',
                          'overlayBgColor',
                        ])
                      }
                      label={t.colorMatrix}
                    />
                  }
                >
                  <div className="grid grid-cols-1 gap-2">
                    <SwatchColorField
                      id="bannerBgColor"
                      label={t.colors.bannerBgColor}
                      value={settings.bannerBgColor}
                      onChange={(v) => updateField('bannerBgColor', v)}
                      canRevert={getFieldRevertMeta('bannerBgColor').canRevert}
                      onRevert={() => revertField('bannerBgColor')}
                      revertTitle={getFieldRevertMeta('bannerBgColor').title}
                    />
                    <SwatchColorField
                      id="bannerTextColor"
                      label={t.colors.bannerTextColor}
                      value={settings.bannerTextColor}
                      onChange={(v) => updateField('bannerTextColor', v)}
                      canRevert={getFieldRevertMeta('bannerTextColor').canRevert}
                      onRevert={() => revertField('bannerTextColor')}
                      revertTitle={getFieldRevertMeta('bannerTextColor').title}
                    />
                    <SwatchColorField
                      id="buttonBgColor"
                      label={t.colors.buttonBgColor}
                      value={settings.buttonBgColor}
                      onChange={(v) => updateField('buttonBgColor', v)}
                      canRevert={getFieldRevertMeta('buttonBgColor').canRevert}
                      onRevert={() => revertField('buttonBgColor')}
                      revertTitle={getFieldRevertMeta('buttonBgColor').title}
                    />
                    <SwatchColorField
                      id="buttonTextColor"
                      label={t.colors.buttonTextColor}
                      value={settings.buttonTextColor}
                      onChange={(v) => updateField('buttonTextColor', v)}
                      canRevert={getFieldRevertMeta('buttonTextColor').canRevert}
                      onRevert={() => revertField('buttonTextColor')}
                      revertTitle={getFieldRevertMeta('buttonTextColor').title}
                    />
                    <SwatchColorField
                      id="linkColor"
                      label={t.colors.linkColor}
                      value={settings.linkColor}
                      onChange={(v) => updateField('linkColor', v)}
                      canRevert={getFieldRevertMeta('linkColor').canRevert}
                      onRevert={() => revertField('linkColor')}
                      revertTitle={getFieldRevertMeta('linkColor').title}
                    />
                    <SwatchColorField
                      id="activeColor"
                      label={t.colors.activeColor}
                      value={settings.activeColor}
                      onChange={(v) => updateField('activeColor', v)}
                      canRevert={getFieldRevertMeta('activeColor').canRevert}
                      onRevert={() => revertField('activeColor')}
                      revertTitle={getFieldRevertMeta('activeColor').title}
                    />
                    <SwatchColorField
                      id="overlayBgColor"
                      label={t.colors.overlayBgColor}
                      value={settings.overlayBgColor}
                      onChange={(v) => updateField('overlayBgColor', v)}
                      canRevert={getFieldRevertMeta('overlayBgColor').canRevert}
                      onRevert={() => revertField('overlayBgColor')}
                      revertTitle={getFieldRevertMeta('overlayBgColor').title}
                    />
                  </div>
                </AccordionSection>

                {/* Motion & Backdrop */}
                <AccordionSection
                  title={t.motionBackdrop}
                  defaultOpen={false}
                  headerAction={
                    <RevertButton
                      canRevert={canRevertFields([
                        'bannerAnimation',
                        'animationSpeed',
                        'overlayBlur',
                      ])}
                      onClick={() =>
                        revertFields(['bannerAnimation', 'animationSpeed', 'overlayBlur'])
                      }
                      label={t.motionBackdrop}
                    />
                  }
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor="bannerAnimation" className="text-xs font-semibold tracking-wide text-white/70">
                          {t.entrance}
                        </label>
                        <RevertButton
                          canRevert={getFieldRevertMeta('bannerAnimation').canRevert}
                          onClick={() => revertField('bannerAnimation')}
                          label={t.entrance}
                          title={getFieldRevertMeta('bannerAnimation').title}
                        />
                      </div>
                      <select
                        id="bannerAnimation"
                        value={settings.bannerAnimation}
                        onChange={(e) => {
                          updateField('bannerAnimation', e.target.value);
                          setAnimationKey((k) => k + 1);
                        }}
                        className={INPUT_DARK}
                      >
                        <option value="fade">{t.animations.fade}</option>
                        <option value="slide-up">{t.animations['slide-up']}</option>
                        <option value="slide-down">{t.animations['slide-down']}</option>
                        <option value="scale-pop">{t.animations['scale-pop']}</option>
                        <option value="shield-reveal">{t.animations['shield-reveal']}</option>
                        <option value="none">{t.animations.none}</option>
                      </select>
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor="animationSpeed" className="text-xs font-semibold tracking-wide text-white/70">
                          {t.speed}
                        </label>
                        <RevertButton
                          canRevert={getFieldRevertMeta('animationSpeed').canRevert}
                          onClick={() => revertField('animationSpeed')}
                          label={t.speed}
                          title={getFieldRevertMeta('animationSpeed').title}
                        />
                      </div>
                      <select
                        id="animationSpeed"
                        value={settings.animationSpeed}
                        onChange={(e) => {
                          updateField('animationSpeed', e.target.value);
                          setAnimationKey((k) => k + 1);
                        }}
                        className={INPUT_DARK}
                      >
                        <option value="fast">{t.speeds.fast}</option>
                        <option value="normal">{t.speeds.normal}</option>
                        <option value="gentle">{t.speeds.gentle}</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label htmlFor="overlayBlurToggle" className="text-[13px] font-medium text-white/85">
                      {t.backdropBlur}
                    </label>
                    <div className="flex items-center gap-2">
                      <RevertButton
                        canRevert={getFieldRevertMeta('overlayBlur').canRevert}
                        onClick={() => revertField('overlayBlur')}
                        label={t.backdropBlur}
                        title={getFieldRevertMeta('overlayBlur').title}
                      />
                      <button
                        id="overlayBlurToggle"
                        type="button"
                        role="switch"
                        aria-checked={settings.overlayBlur}
                        onClick={() => updateField('overlayBlur', !settings.overlayBlur)}
                        className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors ${
                          settings.overlayBlur ? 'bg-[#3b82f6]' : 'bg-white/20'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                            settings.overlayBlur ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </AccordionSection>

                {/* Floating Cookie Reopen Button */}
                <AccordionSection
                  title={t.floatingButtonTitle}
                  defaultOpen={true}
                  badge={(settings.showFloatButton ?? true) ? t.badgeOn : t.badgeOff}
                  headerAction={
                    <RevertButton
                      canRevert={canRevertFields([
                        'showFloatButton',
                        'floatButtonStyle',
                        'floatButtonPosition',
                        'floatButtonLabel',
                      ])}
                      onClick={() =>
                        revertFields([
                          'showFloatButton',
                          'floatButtonStyle',
                          'floatButtonPosition',
                          'floatButtonLabel',
                        ])
                      }
                      label={t.floatingButtonTitle}
                    />
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="showFloatButtonToggle" className="text-[13px] text-white/85">
                      {t.reopenTriggerLabel}
                    </label>
                    <div className="flex items-center gap-2">
                      <RevertButton
                        canRevert={getFieldRevertMeta('showFloatButton').canRevert}
                        onClick={() => revertField('showFloatButton')}
                        label={t.reopenTriggerLabel}
                        title={getFieldRevertMeta('showFloatButton').title}
                      />
                      <button
                        id="showFloatButtonToggle"
                        type="button"
                        role="switch"
                        aria-checked={settings.showFloatButton ?? true}
                        onClick={() => updateField('showFloatButton', !(settings.showFloatButton ?? true))}
                        className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                          (settings.showFloatButton ?? true) ? 'bg-[#3b82f6]' : 'bg-white/20'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                            (settings.showFloatButton ?? true) ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {(settings.showFloatButton ?? true) && (
                    <div className="space-y-3">
                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold tracking-wide text-white/70">
                            {t.floatStyle}
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('floatButtonStyle').canRevert}
                            onClick={() => revertField('floatButtonStyle')}
                            label={t.floatStyle}
                            title={getFieldRevertMeta('floatButtonStyle').title}
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'shield', label: t.floatStyles.shield },
                            { id: 'pill', label: t.floatStyles.pill },
                            { id: 'minimal', label: t.floatStyles.minimal },
                          ].map((st) => {
                            const active = (settings.floatButtonStyle || 'shield') === st.id;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => updateField('floatButtonStyle', st.id)}
                                className={`min-h-[38px] rounded-lg border text-xs font-semibold transition-all ${
                                  active
                                    ? 'border-white bg-white text-[#0b0d12]'
                                    : 'border-white/10 bg-[#0b0d12]/70 text-white/75 hover:text-white'
                                }`}
                              >
                                {st.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold tracking-wide text-white/70">
                            {t.floatPosition}
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('floatButtonPosition').canRevert}
                            onClick={() => revertField('floatButtonPosition')}
                            label={t.floatPosition}
                            title={getFieldRevertMeta('floatButtonPosition').title}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { id: 'bottom-left', label: t.floatPositions['bottom-left'] },
                            { id: 'bottom-right', label: t.floatPositions['bottom-right'] },
                          ].map((pos) => {
                            const active = (settings.floatButtonPosition || 'bottom-left') === pos.id;
                            return (
                              <button
                                key={pos.id}
                                type="button"
                                onClick={() => updateField('floatButtonPosition', pos.id)}
                                className={`min-h-[38px] rounded-lg border text-xs font-semibold transition-all ${
                                  active
                                    ? 'border-[#60a5fa] bg-[#3b82f6]/20 text-white'
                                    : 'border-white/10 bg-[#0b0d12]/70 text-white/75 hover:text-white'
                                }`}
                              >
                                {pos.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <label htmlFor="floatButtonLabel" className="text-xs font-semibold tracking-wide text-white/70">
                              {t.floatLabelAriaText}
                            </label>
                            <RevertButton
                              canRevert={getFieldRevertMeta('floatButtonLabel').canRevert}
                              onClick={() => revertField('floatButtonLabel')}
                              label={t.floatLabelAriaText}
                              title={getFieldRevertMeta('floatButtonLabel').title}
                            />
                          </div>
                          <input
                            id="floatButtonLabel"
                            type="text"
                            value={settings.floatButtonLabel ?? (lang === 'de' ? 'Cookie-Einstellungen' : 'Cookie Settings')}
                            onChange={(e) => updateField('floatButtonLabel', e.target.value)}
                            className={INPUT_DARK}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setBannerDismissed(true);
                            setMobilePane('preview');
                          }}
                          className="min-h-[42px] shrink-0 rounded-xl bg-white px-4 py-2 text-[13px] font-bold text-[#0b0d12] transition-colors hover:bg-white/90 whitespace-nowrap"
                        >
                          {t.testFloat}
                        </button>
                      </div>
                    </div>
                  )}
                </AccordionSection>

                {/* White-Label & Custom CSS */}
                <AccordionSection
                  title={t.brandingTitle}
                  defaultOpen={false}
                  badge={settings.hideBranding ? 'NoLabel' : undefined}
                  headerAction={
                    <RevertButton
                      canRevert={canRevertFields([
                        'bannerLogoUrl',
                        'hideBranding',
                        'customCss',
                      ])}
                      onClick={() =>
                        revertFields(['bannerLogoUrl', 'hideBranding', 'customCss'])
                      }
                      label={t.brandingTitle}
                    />
                  }
                >
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="bannerLogoUrl" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.logoUrlLabel}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('bannerLogoUrl').canRevert}
                        onClick={() => revertField('bannerLogoUrl')}
                        label={t.logoUrlLabel}
                      />
                    </div>
                    <input
                      id="bannerLogoUrl"
                      type="url"
                      placeholder={t.logoUrlPlaceholder}
                      value={settings.bannerLogoUrl || ''}
                      onChange={(e) => updateField('bannerLogoUrl', e.target.value)}
                      className={`${INPUT_DARK} font-mono`}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <div>
                      <label htmlFor="hideBrandingToggle" className="text-[13px] font-semibold text-white">
                        {t.hideBrandingLabel}
                      </label>
                      <p className="text-xs text-white/60">{t.hideBrandingDesc}</p>
                    </div>
                    <button
                      id="hideBrandingToggle"
                      type="button"
                      role="switch"
                      aria-checked={Boolean(settings.hideBranding)}
                      onClick={() => updateField('hideBranding', !settings.hideBranding)}
                      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                        settings.hideBranding ? 'bg-[#3b82f6]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                          settings.hideBranding ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="customCss" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.customCssLabel}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('customCss').canRevert}
                        onClick={() => revertField('customCss')}
                        label={t.customCssLabel}
                      />
                    </div>
                    <textarea
                      id="customCss"
                      rows={3}
                      placeholder={t.customCssPlaceholder}
                      value={settings.customCss || ''}
                      onChange={(e) => updateField('customCss', e.target.value)}
                      className={`${INPUT_DARK} font-mono text-xs`}
                    />
                  </div>
                </AccordionSection>

                {/* A/B Testing (Banner Variants) */}
                <AccordionSection
                  title={t.abTestTitle}
                  defaultOpen={false}
                  badge={settings.abTestEnabled ? t.badgeOn : t.badgeOff}
                  headerAction={
                    <RevertButton
                      canRevert={canRevertFields([
                        'abTestEnabled',
                        'abTestName',
                        'abVariantBMessage',
                        'abVariantBAcceptLabel',
                        'abVariantBDenyLabel',
                        'abVariantBButtonBg',
                        'abVariantBButtonText',
                      ])}
                      onClick={() =>
                        revertFields([
                          'abTestEnabled',
                          'abTestName',
                          'abVariantBMessage',
                          'abVariantBAcceptLabel',
                          'abVariantBDenyLabel',
                          'abVariantBButtonBg',
                          'abVariantBButtonText',
                        ])
                      }
                      label={t.abTestTitle}
                    />
                  }
                >
                  <div className="flex items-center justify-between gap-2 py-1">
                    <label htmlFor="abTestToggle" className="text-[13px] font-medium text-white/85">
                      {t.abTestEnable}
                    </label>
                    <button
                      id="abTestToggle"
                      type="button"
                      role="switch"
                      aria-checked={Boolean(settings.abTestEnabled)}
                      onClick={() => {
                        const nextVal = !settings.abTestEnabled;
                        updateField('abTestEnabled', nextVal);
                        if (!nextVal) setPreviewVariant('A');
                      }}
                      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                        settings.abTestEnabled ? 'bg-[#3b82f6]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                          settings.abTestEnabled ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.abTestEnabled && (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label htmlFor="abTestName" className="mb-1.5 block text-xs font-semibold text-white/70">
                          {t.abTestNameLabel}
                        </label>
                        <input
                          id="abTestName"
                          type="text"
                          value={settings.abTestName || ''}
                          onChange={(e) => updateField('abTestName', e.target.value)}
                          className={INPUT_DARK}
                        />
                      </div>
                      <div>
                        <label htmlFor="abVariantBMessage" className="mb-1.5 block text-xs font-semibold text-white/70">
                          {t.abVariantBMessage}
                        </label>
                        <textarea
                          id="abVariantBMessage"
                          rows={2}
                          value={settings.abVariantBMessage || ''}
                          onChange={(e) => updateField('abVariantBMessage', e.target.value)}
                          className={INPUT_DARK}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="abVariantBAcceptLabel" className="mb-1 block text-xs font-semibold text-white/70">
                            {t.abVariantBAccept}
                          </label>
                          <input
                            id="abVariantBAcceptLabel"
                            type="text"
                            value={settings.abVariantBAcceptLabel || ''}
                            onChange={(e) => updateField('abVariantBAcceptLabel', e.target.value)}
                            className={INPUT_DARK}
                          />
                        </div>
                        <div>
                          <label htmlFor="abVariantBDenyLabel" className="mb-1 block text-xs font-semibold text-white/70">
                            {t.abVariantBDeny}
                          </label>
                          <input
                            id="abVariantBDenyLabel"
                            type="text"
                            value={settings.abVariantBDenyLabel || ''}
                            onChange={(e) => updateField('abVariantBDenyLabel', e.target.value)}
                            className={INPUT_DARK}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        <SwatchColorField
                          id="abVariantBButtonBg"
                          label={t.abVariantBBtnBg}
                          value={settings.abVariantBButtonBg || '#1d4ed8'}
                          onChange={(v) => updateField('abVariantBButtonBg', v)}
                        />
                        <SwatchColorField
                          id="abVariantBButtonText"
                          label={t.abVariantBBtnText}
                          value={settings.abVariantBButtonText || '#ffffff'}
                          onChange={(v) => updateField('abVariantBButtonText', v)}
                        />
                      </div>
                    </div>
                  )}
                </AccordionSection>
              </div>
            )}

            {/* CONTENT TAB */}
            {activeTab === 'text' && (
              <div className="space-y-5 border-t border-white/8 pt-4">
                <div>
                  <h1 className="font-display text-base font-bold text-white">{t.contentTitle}</h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    {t.contentSubtitle}
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="bannerMessage" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.bannerMessageLabel}
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('bannerMessage').canRevert}
                      onClick={() => revertField('bannerMessage')}
                      label={t.bannerMessageLabel}
                      title={getFieldRevertMeta('bannerMessage').title}
                    />
                  </div>
                  <textarea
                    id="bannerMessage"
                    rows={3}
                    value={settings.bannerMessage}
                    onChange={(e) => updateField('bannerMessage', e.target.value)}
                    className={INPUT_DARK}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="acceptAllLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.acceptAllField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('acceptAllLabel').canRevert}
                        onClick={() => revertField('acceptAllLabel')}
                        label={t.acceptAllField}
                        title={getFieldRevertMeta('acceptAllLabel').title}
                      />
                    </div>
                    <input
                      id="acceptAllLabel"
                      type="text"
                      value={settings.acceptAllLabel}
                      onChange={(e) => updateField('acceptAllLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="denyAllLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.rejectAllField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('denyAllLabel').canRevert}
                        onClick={() => revertField('denyAllLabel')}
                        label={t.rejectAllField}
                        title={getFieldRevertMeta('denyAllLabel').title}
                      />
                    </div>
                    <input
                      id="denyAllLabel"
                      type="text"
                      value={settings.denyAllLabel}
                      onChange={(e) => updateField('denyAllLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="settingsLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.preferencesField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('settingsLabel').canRevert}
                        onClick={() => revertField('settingsLabel')}
                        label={t.preferencesField}
                        title={getFieldRevertMeta('settingsLabel').title}
                      />
                    </div>
                    <input
                      id="settingsLabel"
                      type="text"
                      value={settings.settingsLabel}
                      onChange={(e) => updateField('settingsLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="saveLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.saveButtonField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('saveLabel').canRevert}
                        onClick={() => revertField('saveLabel')}
                        label={t.saveButtonField}
                        title={getFieldRevertMeta('saveLabel').title}
                      />
                    </div>
                    <input
                      id="saveLabel"
                      type="text"
                      value={settings.saveLabel}
                      onChange={(e) => updateField('saveLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="privacyUrl" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.privacyUrlField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('privacyUrl').canRevert}
                        onClick={() => revertField('privacyUrl')}
                        label={t.privacyUrlField}
                        title={getFieldRevertMeta('privacyUrl').title}
                      />
                    </div>
                    <input
                      id="privacyUrl"
                      type="text"
                      value={settings.privacyUrl}
                      onChange={(e) => updateField('privacyUrl', e.target.value)}
                      className={`${INPUT_DARK} font-mono`}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="imprintUrl" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.imprintUrlField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('imprintUrl').canRevert}
                        onClick={() => revertField('imprintUrl')}
                        label={t.imprintUrlField}
                        title={getFieldRevertMeta('imprintUrl').title}
                      />
                    </div>
                    <input
                      id="imprintUrl"
                      type="text"
                      value={settings.imprintUrl}
                      onChange={(e) => updateField('imprintUrl', e.target.value)}
                      className={`${INPUT_DARK} font-mono`}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="cookiePolicyText" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.cookiePolicyIntro}
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('cookiePolicyText').canRevert}
                      onClick={() => revertField('cookiePolicyText')}
                      label={t.cookiePolicyIntro}
                      title={getFieldRevertMeta('cookiePolicyText').title}
                    />
                  </div>
                  <textarea
                    id="cookiePolicyText"
                    rows={3}
                    value={settings.cookiePolicyText}
                    onChange={(e) => updateField('cookiePolicyText', e.target.value)}
                    className={INPUT_DARK}
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="cookieDescriptionText" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.cookieExplanation}
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('cookieDescriptionText').canRevert}
                      onClick={() => revertField('cookieDescriptionText')}
                      label={t.cookieExplanation}
                      title={getFieldRevertMeta('cookieDescriptionText').title}
                    />
                  </div>
                  <textarea
                    id="cookieDescriptionText"
                    rows={3}
                    value={settings.cookieDescriptionText}
                    onChange={(e) => updateField('cookieDescriptionText', e.target.value)}
                    className={INPUT_DARK}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="settingsTabLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.settingsTabField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('settingsTabLabel').canRevert}
                        onClick={() => revertField('settingsTabLabel')}
                        label={t.settingsTabField}
                        title={getFieldRevertMeta('settingsTabLabel').title}
                      />
                    </div>
                    <input
                      id="settingsTabLabel"
                      type="text"
                      value={settings.settingsTabLabel}
                      onChange={(e) => updateField('settingsTabLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="cookiesTabLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.cookiesTabField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('cookiesTabLabel').canRevert}
                        onClick={() => revertField('cookiesTabLabel')}
                        label={t.cookiesTabField}
                        title={getFieldRevertMeta('cookiesTabLabel').title}
                      />
                    </div>
                    <input
                      id="cookiesTabLabel"
                      type="text"
                      value={settings.cookiesTabLabel}
                      onChange={(e) => updateField('cookiesTabLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="policyTabLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.policyTabField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('policyTabLabel').canRevert}
                        onClick={() => revertField('policyTabLabel')}
                        label={t.policyTabField}
                        title={getFieldRevertMeta('policyTabLabel').title}
                      />
                    </div>
                    <input
                      id="policyTabLabel"
                      type="text"
                      value={settings.policyTabLabel}
                      onChange={(e) => updateField('policyTabLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="myDataTabLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.rightsTabField}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('myDataTabLabel').canRevert}
                        onClick={() => revertField('myDataTabLabel')}
                        label={t.rightsTabField}
                        title={getFieldRevertMeta('myDataTabLabel').title}
                      />
                    </div>
                    <input
                      id="myDataTabLabel"
                      type="text"
                      value={settings.myDataTabLabel}
                      onChange={(e) => updateField('myDataTabLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                </div>

                {/* 2-Click Content & Media Blocker Copy */}
                <div className="space-y-3 border-t border-white/8 pt-4">
                  <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-white/80">
                    {t.blockerTextSection}
                  </h2>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="contentBlockerTitle" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.blockerTitleLabel}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('contentBlockerTitle').canRevert}
                        onClick={() => revertField('contentBlockerTitle')}
                        label={t.blockerTitleLabel}
                      />
                    </div>
                    <input
                      id="contentBlockerTitle"
                      type="text"
                      value={settings.contentBlockerTitle || ''}
                      onChange={(e) => updateField('contentBlockerTitle', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="contentBlockerText" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.blockerDescLabel}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('contentBlockerText').canRevert}
                        onClick={() => revertField('contentBlockerText')}
                        label={t.blockerDescLabel}
                      />
                    </div>
                    <textarea
                      id="contentBlockerText"
                      rows={2}
                      value={settings.contentBlockerText || ''}
                      onChange={(e) => updateField('contentBlockerText', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="contentBlockerButtonLabel" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.blockerBtnLabel}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('contentBlockerButtonLabel').canRevert}
                        onClick={() => revertField('contentBlockerButtonLabel')}
                        label={t.blockerBtnLabel}
                      />
                    </div>
                    <input
                      id="contentBlockerButtonLabel"
                      type="text"
                      value={settings.contentBlockerButtonLabel || ''}
                      onChange={(e) => updateField('contentBlockerButtonLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* LANGUAGES TAB */}
            {activeTab === 'language' && (
              <div className="space-y-5 border-t border-white/8 pt-4">
                <div>
                  <h1 className="font-display text-base font-bold text-white">{t.localizationTitle}</h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    {t.localizationSubtitle}
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="forcedLang" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.defaultLangDetection}
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('forcedLang').canRevert}
                      onClick={() => revertField('forcedLang')}
                      label={t.defaultLangDetection}
                      title={getFieldRevertMeta('forcedLang').title}
                    />
                  </div>
                  <select
                    id="forcedLang"
                    value={settings.forcedLang}
                    onChange={(e) => updateField('forcedLang', e.target.value)}
                    className={INPUT_DARK}
                  >
                    <option value="">{t.autoDetectLang}</option>
                    <option value="en">{t.alwaysEn}</option>
                    <option value="de">{t.alwaysDe}</option>
                    <option value="fr">{t.alwaysFr}</option>
                  </select>
                </div>

                <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#0b0d12] p-1">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'de', label: 'Deutsch' },
                    { code: 'fr', label: 'Français' },
                  ].map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setEditLang(item.code);
                        setPreviewLang(item.code);
                      }}
                      className={`min-h-[36px] flex-1 rounded-full py-1 text-[13px] font-semibold transition-colors ${
                        editLang === item.code
                          ? 'bg-white text-[#0b0d12]'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="lang-weUseCookies" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.headlineField} ({editLang.toUpperCase()})
                    </label>
                    <RevertButton
                      canRevert={getTranslationRevertMeta(editLang, 'weUseCookies').canRevert}
                      onClick={() => revertTranslationField(editLang, 'weUseCookies')}
                      label={`${t.headlineField} (${editLang.toUpperCase()})`}
                      title={getTranslationRevertMeta(editLang, 'weUseCookies').title}
                    />
                  </div>
                  <input
                    id="lang-weUseCookies"
                    type="text"
                    value={settings.translations?.[editLang]?.weUseCookies || ''}
                    onChange={(e) => updateTranslation(editLang, 'weUseCookies', e.target.value)}
                    className={INPUT_DARK}
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="lang-bannerMessage" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.bannerMessageLangField} ({editLang.toUpperCase()})
                    </label>
                    <RevertButton
                      canRevert={getTranslationRevertMeta(editLang, 'bannerMessage').canRevert}
                      onClick={() => revertTranslationField(editLang, 'bannerMessage')}
                      label={`${t.bannerMessageLangField} (${editLang.toUpperCase()})`}
                      title={getTranslationRevertMeta(editLang, 'bannerMessage').title}
                    />
                  </div>
                  <textarea
                    id="lang-bannerMessage"
                    rows={3}
                    value={settings.translations?.[editLang]?.bannerMessage || ''}
                    onChange={(e) => updateTranslation(editLang, 'bannerMessage', e.target.value)}
                    className={INPUT_DARK}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="lang-accept" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.acceptAllField}
                      </label>
                      <RevertButton
                        canRevert={getTranslationRevertMeta(editLang, 'acceptAllLabel').canRevert}
                        onClick={() => revertTranslationField(editLang, 'acceptAllLabel')}
                        label={`${t.acceptAllField} (${editLang.toUpperCase()})`}
                        title={getTranslationRevertMeta(editLang, 'acceptAllLabel').title}
                      />
                    </div>
                    <input
                      id="lang-accept"
                      type="text"
                      value={settings.translations?.[editLang]?.acceptAllLabel || ''}
                      onChange={(e) => updateTranslation(editLang, 'acceptAllLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="lang-deny" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.rejectAllField}
                      </label>
                      <RevertButton
                        canRevert={getTranslationRevertMeta(editLang, 'denyAllLabel').canRevert}
                        onClick={() => revertTranslationField(editLang, 'denyAllLabel')}
                        label={`${t.rejectAllField} (${editLang.toUpperCase()})`}
                        title={getTranslationRevertMeta(editLang, 'denyAllLabel').title}
                      />
                    </div>
                    <input
                      id="lang-deny"
                      type="text"
                      value={settings.translations?.[editLang]?.denyAllLabel || ''}
                      onChange={(e) => updateTranslation(editLang, 'denyAllLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="lang-settings" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.preferencesField}
                      </label>
                      <RevertButton
                        canRevert={getTranslationRevertMeta(editLang, 'settingsLabel').canRevert}
                        onClick={() => revertTranslationField(editLang, 'settingsLabel')}
                        label={`${t.preferencesField} (${editLang.toUpperCase()})`}
                        title={getTranslationRevertMeta(editLang, 'settingsLabel').title}
                      />
                    </div>
                    <input
                      id="lang-settings"
                      type="text"
                      value={settings.translations?.[editLang]?.settingsLabel || ''}
                      onChange={(e) => updateTranslation(editLang, 'settingsLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="lang-save" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.saveButtonField}
                      </label>
                      <RevertButton
                        canRevert={getTranslationRevertMeta(editLang, 'saveLabel').canRevert}
                        onClick={() => revertTranslationField(editLang, 'saveLabel')}
                        label={`${t.saveButtonField} (${editLang.toUpperCase()})`}
                        title={getTranslationRevertMeta(editLang, 'saveLabel').title}
                      />
                    </div>
                    <input
                      id="lang-save"
                      type="text"
                      value={settings.translations?.[editLang]?.saveLabel || ''}
                      onChange={(e) => updateTranslation(editLang, 'saveLabel', e.target.value)}
                      className={INPUT_DARK}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* COMPLIANCE TAB */}
            {activeTab === 'cookie' && (
              <div className="space-y-5 border-t border-white/8 pt-4">
                <div>
                  <h1 className="font-display text-base font-bold text-white">
                    {t.complianceTitle}
                  </h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    {t.complianceSubtitle}
                  </p>
                </div>

                {/* Compliance Framework & Consent Version Bump */}
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#0b0d12]/70 p-3.5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="complianceFramework" className="text-xs font-semibold tracking-wide text-white/70">
                        {t.frameworkLabel}
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('complianceFramework').canRevert}
                        onClick={() => revertField('complianceFramework')}
                        label={t.frameworkLabel}
                      />
                    </div>
                    <select
                      id="complianceFramework"
                      value={settings.complianceFramework || 'gdpr'}
                      onChange={(e) => updateField('complianceFramework', e.target.value)}
                      className={INPUT_DARK}
                    >
                      <option value="gdpr">{t.frameworks.gdpr}</option>
                      <option value="tdddg">{t.frameworks.tdddg}</option>
                      <option value="revdsg">{t.frameworks.revdsg}</option>
                      <option value="ccpa">{t.frameworks.ccpa}</option>
                      <option value="lgpd">{t.frameworks.lgpd}</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-white/8 pt-2.5">
                    <div>
                      <span className="text-xs font-semibold text-white/70">{t.consentVersionLabel}</span>
                      <div className="font-mono text-sm font-bold text-white">
                        v{Number(settings.consentVersion || 1)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleBumpConsentVersion}
                      className="min-h-[36px] rounded-full border border-[#60a5fa]/40 bg-[#3b82f6]/15 px-3.5 py-1 text-xs font-semibold text-[#93c5fd] transition-colors hover:bg-[#3b82f6]/30 hover:text-white"
                    >
                      {t.bumpVersionBtn}
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 py-1">
                    <div>
                      <label htmlFor="equalButtonsToggle" className="text-[13px] font-semibold text-white">
                        {t.equalButtonsTitle}
                      </label>
                      <p className="text-xs text-white/60">
                        {t.equalButtonsDesc}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <RevertButton
                        canRevert={getFieldRevertMeta('equalButtons').canRevert}
                        onClick={() => revertField('equalButtons')}
                        label={t.equalButtonsTitle}
                        title={getFieldRevertMeta('equalButtons').title}
                      />
                      <button
                        id="equalButtonsToggle"
                        type="button"
                        role="switch"
                        aria-checked={settings.equalButtons}
                        onClick={() => updateField('equalButtons', !settings.equalButtons)}
                        className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                          settings.equalButtons ? 'bg-[#3b82f6]' : 'bg-white/20'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                            settings.equalButtons ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <div>
                      <label htmlFor="gcmToggle" className="text-[13px] font-semibold text-white">
                        {t.gcmTitle}
                      </label>
                      <p className="text-xs text-white/60">
                        {t.gcmDesc}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <RevertButton
                        canRevert={getFieldRevertMeta('googleConsentMode').canRevert}
                        onClick={() => revertField('googleConsentMode')}
                        label={t.gcmTitle}
                        title={getFieldRevertMeta('googleConsentMode').title}
                      />
                      <button
                        id="gcmToggle"
                        type="button"
                        role="switch"
                        aria-checked={settings.googleConsentMode}
                        onClick={() => updateField('googleConsentMode', !settings.googleConsentMode)}
                        className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                          settings.googleConsentMode ? 'bg-[#3b82f6]' : 'bg-white/20'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                            settings.googleConsentMode ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="consentLifetime" className="text-xs font-semibold tracking-wide text-white/70">
                      {t.consentLifetimeLabel}
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('consentLifetime').canRevert}
                      onClick={() => revertField('consentLifetime')}
                      label={t.consentLifetimeLabel}
                      title={getFieldRevertMeta('consentLifetime').title}
                    />
                  </div>
                  <input
                    id="consentLifetime"
                    type="number"
                    min="3600"
                    step="86400"
                    value={settings.consentLifetime}
                    onChange={(e) => updateField('consentLifetime', Number(e.target.value))}
                    className={`${INPUT_DARK} font-mono tabular-nums`}
                  />
                  <p className="mt-1.5 font-mono text-xs text-white/60 tabular-nums">
                    {lifetimeDays} {t.daysLabel} · {lifetimeHours} {t.hoursLabel}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wide text-white/70">
                      {t.consentCategoriesLabel}
                    </span>
                    <RevertButton
                      canRevert={getFieldRevertMeta('categories').canRevert}
                      onClick={() => revertField('categories')}
                      label={t.consentCategoriesLabel}
                      title={getFieldRevertMeta('categories').title}
                    />
                  </div>
                  <div className="divide-y divide-white/8 border-y border-white/8">
                    {[
                      { id: 'necessary', ...t.categories.necessary },
                      { id: 'performance', ...t.categories.performance },
                      { id: 'functional', ...t.categories.functional },
                      { id: 'advertising', ...t.categories.advertising },
                    ].map((cat) => {
                      const isLocked = cat.id === 'necessary';
                      const checked = settings.categories.includes(cat.id);
                      return (
                        <div key={cat.id} className="flex items-center justify-between gap-4 py-3.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[13px] font-semibold text-white">{cat.label}</span>
                              {isLocked && (
                                <span className="text-[11px] text-white/55">· {t.requiredTag}</span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-white/60">{cat.desc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={checked}
                            disabled={isLocked}
                            onClick={() => toggleCategory(cat.id)}
                            className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                              isLocked ? 'cursor-default opacity-65' : 'cursor-pointer'
                            } ${checked ? 'bg-[#3b82f6]' : 'bg-white/20'}`}
                            aria-label={`${t.toggleCategoryAria}: ${cat.label}`}
                          >
                            <span
                              className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                                checked ? 'translate-x-5' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cookie Inventory Manager */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wide text-white/70">
                      {t.declaredCookies} ({settings.cookies?.length || 0})
                    </span>
                    <RevertButton
                      canRevert={getFieldRevertMeta('cookies').canRevert}
                      onClick={() => revertField('cookies')}
                      label={t.declaredCookies}
                      title={getFieldRevertMeta('cookies').title}
                    />
                  </div>
                  <div className="divide-y divide-white/8 border-y border-white/8">
                    {(settings.cookies || []).map((cookie, idx) => (
                      <div key={`${cookie.name}-${idx}`} className="flex items-center justify-between gap-2 py-2.5 text-[13px]">
                        <div className="min-w-0">
                          <div className="font-mono font-semibold text-white truncate">
                            {cookie.name}
                          </div>
                          <div className="text-xs text-white/60 truncate">
                            {cookie.provider} · {t.categories[cookie.category]?.label || cookie.category} · {cookie.duration}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCookie(idx)}
                          aria-label={`${t.removeCookieAria} ${cookie.name}`}
                          className="inline-flex h-10 w-10 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg text-white/50 hover:bg-red-500/15 hover:text-red-300"
                        >
                          <TrashIcon className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddCookie} className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder={t.cookieNamePlaceholder}
                        value={newCookieName}
                        onChange={(e) => setNewCookieName(e.target.value)}
                        className={`${INPUT_DARK} font-mono`}
                      />
                      <input
                        type="text"
                        placeholder={t.cookieProviderPlaceholder}
                        value={newCookieProvider}
                        onChange={(e) => setNewCookieProvider(e.target.value)}
                        className={INPUT_DARK}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        aria-label={t.cookieCategoryAria}
                        value={newCookieCategory}
                        onChange={(e) => setNewCookieCategory(e.target.value)}
                        className={INPUT_DARK}
                      >
                        <option value="necessary">{t.categories.necessary.label}</option>
                        <option value="performance">{t.categories.performance.label}</option>
                        <option value="functional">{t.categories.functional.label}</option>
                        <option value="advertising">{t.categories.advertising.label}</option>
                      </select>
                      <input
                        type="text"
                        placeholder={t.cookieDurationPlaceholder}
                        value={newCookieDuration}
                        onChange={(e) => setNewCookieDuration(e.target.value)}
                        className={INPUT_DARK}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder={t.cookiePurposePlaceholder}
                      value={newCookiePurpose}
                      onChange={(e) => setNewCookiePurpose(e.target.value)}
                      className={INPUT_DARK}
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] w-full rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-white/12"
                    >
                      {t.addCookieBtn}
                    </button>
                  </form>
                </div>

                {/* Automatic Website Cookie & Script Scanner */}
                <AccordionSection
                  title={t.scannerTitle}
                  defaultOpen={true}
                >
                  <p className="text-xs leading-relaxed text-white/60">{t.scannerDesc}</p>
                  <form onSubmit={handleScanWebsite} className="flex gap-2">
                    <input
                      type="text"
                      value={scanUrl}
                      onChange={(e) => setScanUrl(e.target.value)}
                      placeholder={projectDomain ? `https://${projectDomain}` : t.scannerPlaceholder}
                      className={`${INPUT_DARK} font-mono`}
                    />
                    <button
                      type="submit"
                      disabled={scanning}
                      className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-[#0b0d12] transition-colors hover:bg-white/90 disabled:opacity-60"
                    >
                      <GlobeAltIcon className="h-4 w-4" aria-hidden="true" />
                      <span>{scanning ? t.scanningBtn : t.scanBtn}</span>
                    </button>
                  </form>
                  {scanError && (
                    <p className="rounded-lg border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                      {scanError}
                    </p>
                  )}
                  {scanResult && (
                    <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#0b0d12] p-3 text-xs">
                      <div className="flex items-center justify-between font-mono text-[11px] text-white/75">
                        <span className="truncate">{scanResult.scannedUrl}</span>
                        <span>
                          {scanResult.matchedServices?.length || 0} services ·{' '}
                          {scanResult.httpCookies?.length || 0} cookies
                        </span>
                      </div>
                      {(scanResult.matchedServices?.length || 0) === 0 &&
                      (scanResult.httpCookies?.length || 0) === 0 ? (
                        <p className="text-white/60">{t.scanEmpty}</p>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-1.5">
                            {(scanResult.matchedServices || []).map((sid) => {
                              const tpl = SERVICE_CATALOG.find((s) => s.id === sid);
                              return (
                                <span
                                  key={sid}
                                  className="rounded-full border border-[#60a5fa]/30 bg-[#3b82f6]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#93c5fd]"
                                >
                                  {tpl?.name || sid}
                                </span>
                              );
                            })}
                            {(scanResult.httpCookies || []).map((cn) => (
                              <span
                                key={cn}
                                className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[11px] text-white/80"
                              >
                                {cn}
                              </span>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={handleImportScannedServices}
                            className="min-h-[36px] w-full rounded-full bg-[#3b82f6] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2563eb]"
                          >
                            {t.scanImportAllBtn}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </AccordionSection>

                {/* Searchable Service & Cookie Template Library */}
                <AccordionSection
                  title={t.catalogTitle}
                  defaultOpen={false}
                  badge={`${SERVICE_CATALOG.length}`}
                >
                  <div className="relative">
                    <MagnifyingGlassIcon
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      placeholder={t.catalogSearchPlaceholder}
                      className={`${INPUT_DARK} pl-9`}
                    />
                  </div>
                  <div className="studio-scroll-dark max-h-60 space-y-1.5 overflow-y-auto pr-1">
                    {filteredCatalog.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#0b0d12]/80 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {tpl.name}
                          </div>
                          <div className="truncate text-[11px] text-white/55">
                            {tpl.provider} · {t.categories[tpl.category]?.label || tpl.category}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddServiceTemplate(tpl)}
                          className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-white hover:bg-white/15"
                        >
                          + {t.catalogAddBtn}
                        </button>
                      </div>
                    ))}
                  </div>
                </AccordionSection>

                {/* 2-Click Media & iFrame Content Blocker */}
                <AccordionSection
                  title={t.contentBlockerToggleTitle}
                  defaultOpen={false}
                  badge={(settings.contentBlockerEnabled ?? true) ? t.badgeOn : t.badgeOff}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-white/65">{t.contentBlockerToggleDesc}</p>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.contentBlockerEnabled ?? true}
                      onClick={() =>
                        updateField(
                          'contentBlockerEnabled',
                          !(settings.contentBlockerEnabled ?? true)
                        )
                      }
                      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                        (settings.contentBlockerEnabled ?? true) ? 'bg-[#3b82f6]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                          (settings.contentBlockerEnabled ?? true) ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <span className="mb-2 block text-xs font-semibold text-white/70">
                      {t.blockedServicesLabel}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {['youtube', 'vimeo', 'google-maps', 'spotify', 'calendly'].map((sid) => {
                        const active = (settings.contentBlockerServices || []).includes(sid);
                        const tpl = SERVICE_CATALOG.find((s) => s.id === sid);
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() => toggleBlockedService(sid)}
                            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                              active
                                ? 'border-[#60a5fa] bg-[#3b82f6]/20 text-white'
                                : 'border-white/10 bg-[#0b0d12] text-white/60 hover:text-white'
                            }`}
                          >
                            {tpl?.name || sid}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </AccordionSection>

                {/* Geo-Targeting & Region Rules */}
                <AccordionSection
                  title={t.geoTitle}
                  defaultOpen={false}
                  badge={settings.geoTargetingEnabled ? t.badgeOn : t.badgeOff}
                >
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="geoTargetingToggle" className="text-[13px] font-medium text-white/85">
                      {t.geoEnableLabel}
                    </label>
                    <button
                      id="geoTargetingToggle"
                      type="button"
                      role="switch"
                      aria-checked={Boolean(settings.geoTargetingEnabled)}
                      onClick={() => updateField('geoTargetingEnabled', !settings.geoTargetingEnabled)}
                      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                        settings.geoTargetingEnabled ? 'bg-[#3b82f6]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                          settings.geoTargetingEnabled ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                  <div>
                    <label htmlFor="geoTargetingMode" className="mb-1.5 block text-xs font-semibold text-white/70">
                      {t.geoModeLabel}
                    </label>
                    <select
                      id="geoTargetingMode"
                      value={settings.geoTargetingMode || 'all'}
                      onChange={(e) => updateField('geoTargetingMode', e.target.value)}
                      className={INPUT_DARK}
                    >
                      <option value="all">{t.geoModes.all}</option>
                      <option value="eu-eea-ch">{t.geoModes['eu-eea-ch']}</option>
                      <option value="hide-non-eu">{t.geoModes['hide-non-eu']}</option>
                      <option value="ccpa-optout">{t.geoModes['ccpa-optout']}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="geoEndpoint" className="mb-1.5 block text-xs font-semibold text-white/70">
                      {t.geoEndpointLabel}
                    </label>
                    <input
                      id="geoEndpoint"
                      type="text"
                      value={settings.geoEndpoint || '/api/location'}
                      onChange={(e) => updateField('geoEndpoint', e.target.value)}
                      className={`${INPUT_DARK} font-mono`}
                    />
                  </div>
                </AccordionSection>

                {/* Subdomain & Cross-Domain Consent Transfer */}
                <AccordionSection
                  title={t.crossDomainTitle}
                  defaultOpen={false}
                  badge={settings.crossDomainEnabled ? t.badgeOn : undefined}
                >
                  <div>
                    <label htmlFor="cookieDomain" className="mb-1.5 block text-xs font-semibold text-white/70">
                      {t.cookieDomainLabel}
                    </label>
                    <input
                      id="cookieDomain"
                      type="text"
                      placeholder={t.cookieDomainPlaceholder}
                      value={settings.cookieDomain || ''}
                      onChange={(e) => updateField('cookieDomain', e.target.value)}
                      className={`${INPUT_DARK} font-mono`}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label htmlFor="crossDomainToggle" className="text-[13px] font-medium text-white/85">
                      {t.crossDomainEnable}
                    </label>
                    <button
                      id="crossDomainToggle"
                      type="button"
                      role="switch"
                      aria-checked={Boolean(settings.crossDomainEnabled)}
                      onClick={() => updateField('crossDomainEnabled', !settings.crossDomainEnabled)}
                      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                        settings.crossDomainEnabled ? 'bg-[#3b82f6]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4.5 w-4.5 rounded-full bg-white transition-transform ${
                          settings.crossDomainEnabled ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                  {settings.crossDomainEnabled && (
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-white/70">
                        {t.crossDomainTargetsLabel}
                      </span>
                      <form onSubmit={handleAddCrossDomain} className="flex gap-2">
                        <input
                          type="text"
                          value={newCrossDomain}
                          onChange={(e) => setNewCrossDomain(e.target.value)}
                          placeholder={t.addDomainPlaceholder}
                          className={`${INPUT_DARK} font-mono`}
                        />
                        <button
                          type="submit"
                          className="min-h-[42px] shrink-0 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 text-xs font-semibold text-white hover:bg-white/12"
                        >
                          {t.addDomainBtn}
                        </button>
                      </form>
                      <div className="flex flex-wrap gap-1.5">
                        {(settings.crossDomainTargets || []).map((dom, idx) => (
                          <span
                            key={`${dom}-${idx}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b0d12] px-2.5 py-1 font-mono text-[11px] text-white/85"
                          >
                            <span>{dom}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCrossDomain(idx)}
                              className="text-white/50 hover:text-red-300"
                              aria-label={dom}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </AccordionSection>
              </div>
            )}

            {/* ANALYTICS & AUDIT LOGBOOK TAB */}
            {activeTab === 'analytics' && (
              <div className="space-y-4 border-t border-white/8 pt-4">
                <div>
                  <h1 className="font-display text-base font-bold text-white flex items-center gap-2">
                    <ChartBarIcon className="h-4 w-4 text-[#60a5fa]" aria-hidden="true" />
                    <span>{t.analyticsTitle}</span>
                  </h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    {t.analyticsSubtitle}
                  </p>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-white/10 bg-[#0b0d12] p-3">
                    <span className="text-[11px] font-medium text-white/60">{t.kpiTotal}</span>
                    <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                      {auditStats.total}
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3">
                    <span className="text-[11px] font-medium text-emerald-200/80">{t.kpiAcceptRate}</span>
                    <div className="mt-1 font-mono text-xl font-bold text-emerald-300 tabular-nums">
                      {auditStats.acceptRate}%
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0d12] p-3">
                    <span className="text-[11px] font-medium text-white/60">{t.kpiRejectRate}</span>
                    <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                      {auditStats.rejectRate}%
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0d12] p-3">
                    <span className="text-[11px] font-medium text-white/60">{t.kpiCustomRate}</span>
                    <div className="mt-1 font-mono text-xl font-bold text-[#93c5fd] tabular-nums">
                      {auditStats.customRate}%
                    </div>
                  </div>
                </div>

                {/* A/B Conversion Comparison */}
                {(settings.abTestEnabled || auditStats.ab.bCount > 0) && (
                  <div className="rounded-xl border border-white/10 bg-[#0b0d12] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.1em] text-white/80">
                      <span>{t.abResultsTitle}</span>
                      <span className="font-mono text-[11px] text-[#93c5fd]">
                        {settings.abTestName || 'A/B'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg border border-white/8 bg-white/[0.03] p-2.5">
                        <div className="text-white/60">{t.previewVariantALabel} ({auditStats.ab.aCount})</div>
                        <div className="mt-0.5 font-mono text-base font-bold text-white">
                          {auditStats.ab.aAcceptRate}%
                        </div>
                      </div>
                      <div className="rounded-lg border border-[#60a5fa]/30 bg-[#3b82f6]/10 p-2.5">
                        <div className="text-[#93c5fd]">{t.previewVariantBLabel} ({auditStats.ab.bCount})</div>
                        <div className="mt-0.5 font-mono text-base font-bold text-white">
                          {auditStats.ab.bAcceptRate}%
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Audit Logbook Controls */}
                <div className="space-y-2.5 border-t border-white/8 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-white/75">
                      {t.logsTitle} ({filteredAuditLogs.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleClearLocalLogs}
                      className="text-xs font-semibold text-white/55 hover:text-red-300"
                    >
                      {t.clearLogsBtn}
                    </button>
                  </div>

                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <input
                      type="text"
                      value={logSearch}
                      onChange={(e) => setLogSearch(e.target.value)}
                      placeholder={t.searchLogsPlaceholder}
                      className={INPUT_DARK}
                    />
                    <select
                      value={logActionFilter}
                      onChange={(e) => setLogActionFilter(e.target.value)}
                      className={INPUT_DARK}
                    >
                      <option value="all">{t.allActionsFilter}</option>
                      <option value="accept_all">accept_all</option>
                      <option value="deny">deny</option>
                      <option value="update">update</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadAuditCsv}
                      disabled={filteredAuditLogs.length === 0}
                      className="inline-flex min-h-[42px] sm:min-h-[34px] items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-[#0b0d12] hover:bg-white/90 disabled:opacity-40"
                    >
                      <ArrowDownTrayIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.exportCsvBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadAuditJson}
                      disabled={filteredAuditLogs.length === 0}
                      className="inline-flex min-h-[42px] sm:min-h-[34px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-40"
                    >
                      <span>{t.exportJsonBtn}</span>
                    </button>
                    {settings.backendApiKey && (
                      <button
                        type="button"
                        onClick={handleLoadBackendLogs}
                        disabled={backendLogsLoading}
                        className="inline-flex min-h-[42px] sm:min-h-[34px] items-center gap-1.5 rounded-full border border-[#60a5fa]/35 bg-[#3b82f6]/15 px-3.5 text-xs font-semibold text-[#93c5fd] hover:bg-[#3b82f6]/30"
                      >
                        <span>{backendLogsLoading ? t.backend.loadingLogsBtn : t.loadBackendLogsBtn}</span>
                      </button>
                    )}
                  </div>

                  {filteredAuditLogs.length === 0 ? (
                    <p className="rounded-xl border border-white/10 bg-[#0b0d12] p-3.5 text-xs leading-relaxed text-white/60">
                      {t.logsEmpty}
                    </p>
                  ) : (
                    <div className="studio-scroll-dark max-h-72 space-y-1.5 overflow-y-auto pr-1">
                      {filteredAuditLogs.slice(0, 50).map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-xl border border-white/8 bg-[#0b0d12] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-white">
                              {entry.action}
                            </span>
                            <div className="flex items-center gap-1.5 font-mono text-[11px]">
                              <span className="rounded bg-white/10 px-1.5 py-0.5 text-white/80">
                                {entry.abVariant}
                              </span>
                              <span className="rounded bg-[#3b82f6]/20 px-1.5 py-0.5 uppercase text-[#93c5fd]">
                                {entry.framework} v{entry.consentVersion}
                              </span>
                            </div>
                          </div>
                          <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-white/50">
                            <span className="truncate">{entry.visitorId} · {entry.country}</span>
                            <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EXPORT TAB */}
            {activeTab === 'export' && (
              <div className="space-y-4 border-t border-white/8 pt-4">
                <div>
                  <h1 className="font-display text-base font-bold text-white">
                    {t.exportTitle}
                  </h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    {t.exportSubtitle}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label={t.exportFormatAria}
                  className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#0b0d12] p-1"
                >
                  {[
                    { id: 'standalone', label: t.exportFormats.standalone },
                    { id: 'html', label: t.exportFormats.html },
                    { id: 'react', label: t.exportFormats.react },
                    { id: 'gtm', label: t.exportFormats.gtm },
                    { id: 'wordpress', label: t.exportFormats.wordpress },
                    { id: 'json', label: t.exportFormats.json },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      role="tab"
                      aria-selected={exportFormat === fmt.id}
                      onClick={() => setExportFormat(fmt.id)}
                      className={`min-h-[38px] rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                        exportFormat === fmt.id
                          ? 'bg-white text-[#0b0d12]'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>

                <div className="overflow-hidden rounded-xl border border-white/12 bg-[#07080c]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5 sm:px-4">
                    <span className="min-w-0 truncate font-mono text-xs text-white/80">{activeExportFilename}</span>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={copyExport}
                        className="inline-flex min-h-[40px] sm:min-h-[32px] items-center gap-1.5 rounded-full px-2 text-[13px] font-semibold text-white/85 hover:text-white"
                      >
                        {copied ? (
                          <>
                            <CheckIcon className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                            <span>{t.copied}</span>
                          </>
                        ) : (
                          <>
                            <ClipboardDocumentIcon className="h-4 w-4" aria-hidden="true" />
                            <span>{t.copy}</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={downloadExport}
                        className="inline-flex min-h-[40px] sm:min-h-[32px] items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#0b0d12] hover:bg-white/90"
                      >
                        <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
                        <span>{t.download}</span>
                      </button>
                    </div>
                  </div>
                  <pre className="studio-scroll-dark max-h-[290px] overflow-auto p-4 font-mono text-xs leading-relaxed text-[#e5e7eb]">
                    <code>{activeExportText}</code>
                  </pre>
                </div>

                <div className="flex items-center justify-between border-t border-white/8 pt-4">
                  <span className="text-[13px] text-white/60">{t.importLabel}</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportJson}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-white/10"
                  >
                    <ArrowUpTrayIcon className="h-4 w-4" aria-hidden="true" />
                    <span>{t.importBtn}</span>
                  </button>
                </div>

                {/* CookieShield-Backend Sync */}
                <div className="space-y-3 border-t border-white/8 pt-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-white/85">
                        {t.backend.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-white/55">
                        {t.backend.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0b0d12] px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white/90">
                      {t.backend.enableLabel}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(settings.backendSyncEnabled)}
                      onClick={() =>
                        updateField('backendSyncEnabled', !settings.backendSyncEnabled)
                      }
                      className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${
                        settings.backendSyncEnabled ? 'bg-[#3b82f6]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                          settings.backendSyncEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-white/70">
                        {t.backend.apiKeyLabel}
                      </label>
                      <input
                        type="text"
                        value={settings.backendApiKey || ''}
                        onChange={(e) => updateField('backendApiKey', e.target.value)}
                        placeholder={t.backend.apiKeyPlaceholder}
                        className={INPUT_DARK}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-white/70">
                        {t.backend.endpointLabel}
                      </label>
                      <input
                        type="text"
                        value={settings.backendEndpoint || '/api'}
                        onChange={(e) => updateField('backendEndpoint', e.target.value)}
                        placeholder="/api"
                        className={INPUT_DARK}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCheckBackend}
                      disabled={backendChecking}
                      className="min-h-[36px] rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-60"
                    >
                      {backendChecking ? t.backend.testingBtn : t.backend.testBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handlePushBackendConfig}
                      disabled={backendPushing}
                      className="min-h-[36px] rounded-full bg-[#3b82f6] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2563eb] disabled:opacity-60"
                    >
                      {backendPushing ? t.backend.pushingBtn : t.backend.pushBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadBackendLogs}
                      disabled={backendLogsLoading}
                      className="min-h-[36px] rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-60"
                    >
                      {backendLogsLoading ? t.backend.loadingLogsBtn : t.backend.logsBtn}
                    </button>
                    {backendStatus && (
                      <span
                        className={`font-mono text-[11px] ${
                          backendStatus.ok ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {backendStatus.ok ? t.backend.apiOnline : backendStatus.message}
                      </span>
                    )}
                  </div>

                  {Array.isArray(backendLogs) && (
                    <div className="rounded-xl border border-white/10 bg-[#07080c] p-3">
                      {backendLogs.length === 0 ? (
                        <p className="text-xs text-white/55">{t.backend.logsEmpty}</p>
                      ) : (
                        <ul className="max-h-36 space-y-1.5 overflow-y-auto font-mono text-[11px] text-white/80">
                          {backendLogs.slice(0, 8).map((entry, idx) => (
                            <li key={entry.id ?? idx} className="flex items-center justify-between gap-2">
                              <span className="truncate">{entry.visitor_id}</span>
                              <span className="shrink-0 text-[#93c5fd]">{entry.action}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <footer className="border-t border-white/8 px-5 py-4 text-xs text-white/55">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{common.copyrightLine}</span>
              <div className="flex items-center gap-4">
                <Link href="/impressum" className="hover:text-white">
                  {common.imprint}
                </Link>
                <Link href="/datenschutz" className="hover:text-white">
                  {common.privacy}
                </Link>
              </div>
            </div>
          </footer>
        </aside>

        {/* RIGHT: Floating Live Canvas Stage */}
        <section
          aria-label={t.previewStageAria}
          className={`studio-float-enter relative flex-col items-center justify-start rounded-2xl border px-3 py-4 pb-28 lg:flex lg:overflow-y-auto lg:px-8 lg:py-6 lg:pb-20 ${
            isLight
              ? 'studio-grid studio-scroll border-[#0f1115]/12 bg-[#eef1f5]'
              : 'studio-scroll-dark border-white/8 bg-[#10131b]/70'
          } ${mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'}`}
        >
          {/* Floating Stage Pill Controls */}
          <div className="mb-4 flex w-full max-w-[960px] flex-wrap items-center justify-between gap-2 sm:mb-5 sm:gap-2.5">
            <div className="studio-capsule inline-flex max-w-full items-center rounded-full border border-white/12 bg-[#131722]/90 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setBannerDismissed(false);
                  setShowDetailedView(false);
                }}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap sm:px-4 sm:text-[13px] ${
                  !showDetailedView && !bannerDismissed
                    ? 'bg-white text-[#0b0d12]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {t.compactBannerBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBannerDismissed(false);
                  setShowDetailedView(true);
                }}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap sm:px-4 sm:text-[13px] ${
                  showDetailedView && !bannerDismissed
                    ? 'bg-white text-[#0b0d12]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {t.preferencesViewBtn}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {settings.abTestEnabled && (
                <div
                  role="group"
                  aria-label={t.abTestTitle}
                  className="studio-capsule inline-flex items-center rounded-full border border-[#60a5fa]/35 bg-[#131722]/90 p-1 backdrop-blur-md"
                >
                  {['A', 'B'].map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setPreviewVariant(variant)}
                      aria-pressed={previewVariant === variant}
                      className={`min-h-[40px] sm:min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        previewVariant === variant
                          ? 'bg-[#3b82f6] text-white'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {variant === 'A' ? t.previewVariantALabel : t.previewVariantBLabel}
                    </button>
                  ))}
                </div>
              )}

              <div
                role="group"
                aria-label={t.previewLangAria}
                className="studio-capsule inline-flex items-center rounded-full border border-white/12 bg-[#131722]/90 p-1 backdrop-blur-md"
              >
                {['en', 'de', 'fr'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setPreviewLang(code)}
                    aria-pressed={previewLang === code}
                    className={`min-h-[40px] sm:min-h-[34px] rounded-full px-3 py-1 text-xs font-mono font-semibold uppercase transition-colors ${
                      previewLang === code
                        ? 'bg-white/18 text-white'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label={t.previewDeviceAria}
                className="studio-capsule hidden sm:inline-flex items-center rounded-full border border-white/12 bg-[#131722]/90 p-1 backdrop-blur-md"
              >
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  aria-pressed={previewDevice === 'desktop'}
                  className={`min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-[34px] rounded-full p-1.5 transition-colors ${
                    previewDevice === 'desktop'
                      ? 'bg-white/18 text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                  aria-label="Desktop"
                >
                  <ComputerDesktopIcon className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  aria-pressed={previewDevice === 'mobile'}
                  className={`min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-[34px] rounded-full p-1.5 transition-colors ${
                    previewDevice === 'mobile'
                      ? 'bg-white/18 text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                  aria-label="Mobile"
                >
                  <DevicePhoneMobileIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="w-full">
            <BannerPreview
              settings={settings}
              domain={projectDomain}
              showDetailedView={showDetailedView}
              onToggleDetailedView={setShowDetailedView}
              previewDevice={previewDevice}
              previewLang={previewLang}
              onPreviewLangChange={setPreviewLang}
              animationKey={animationKey}
              bannerDismissed={bannerDismissed}
              onBannerDismissedChange={setBannerDismissed}
              previewVariant={previewVariant}
              onAuditDecision={handleAuditDecision}
            />
          </div>

          {/* Mobile Stage Quick-Action Row */}
          <div className="mt-4 grid w-full grid-cols-[1fr_auto] gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setBannerDismissed((d) => !d)}
              className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-transform active:scale-[0.97] ${
                isLight
                  ? 'border-[#0f1115]/12 bg-white text-[#0f1115] shadow-sm'
                  : 'border-white/12 bg-[#131722] text-white'
              }`}
            >
              <ShieldCheckIcon className={`h-4 w-4 shrink-0 ${isLight ? 'text-[#1d4ed8]' : 'text-[#60a5fa]'}`} aria-hidden="true" />
              <span>{bannerDismissed ? t.openBannerStageBtn : t.testFloatStageBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBannerDismissed(false);
                setAnimationKey((k) => k + 1);
              }}
              aria-label={t.restartAnimAria}
              className={`inline-flex h-[46px] w-[46px] items-center justify-center rounded-xl border transition-transform active:scale-[0.95] ${
                isLight
                  ? 'border-[#0f1115]/12 bg-white text-[#0f1115] shadow-sm'
                  : 'border-white/12 bg-[#131722] text-white'
              }`}
            >
              <ArrowPathIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Desktop Stage Floating Quick-Action Capsule */}
          <div className="studio-capsule hidden lg:flex fixed bottom-7 right-8 z-20 items-center gap-1.5 rounded-full border border-white/15 bg-[#131722]/95 p-1.5 text-white shadow-[0_18px_42px_-10px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setBannerDismissed((d) => !d)}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              <ShieldCheckIcon className="h-4 w-4 text-[#60a5fa]" aria-hidden="true" />
              <span>{bannerDismissed ? t.openBannerStageBtn : t.testFloatStageBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBannerDismissed(false);
                setAnimationKey((k) => k + 1);
              }}
              aria-label={t.restartAnimAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
            >
              <ArrowPathIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>

      {/* Native Mobile Bottom Tab Bar */}
      <nav
        aria-label={t.mobileDockAria}
        className={`fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden ${
          isLight
            ? 'border-[#0f1115]/10 bg-white/92 text-[#374151]'
            : 'border-white/12 bg-[#0f131d]/92 text-white/70'
        }`}
      >
        <div className="grid h-[60px] grid-cols-5 items-center px-1">
          <button
            type="button"
            onClick={() => {
              if (activeTab === 'export') setActiveTab('design');
              setMobilePane('editor');
            }}
            aria-pressed={mobilePane === 'editor' && activeTab !== 'export'}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-all active:scale-[0.94] ${
              mobilePane === 'editor' && activeTab !== 'export'
                ? isLight
                  ? 'text-[#1d4ed8]'
                  : 'text-[#60a5fa]'
                : isLight
                  ? 'text-[#4b5563]'
                  : 'text-white/60'
            }`}
          >
            <AdjustmentsHorizontalIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate px-0.5 text-[11px] font-semibold leading-none tracking-tight">
              {t.mobileEditor}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            aria-pressed={mobilePane === 'preview'}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-all active:scale-[0.94] ${
              mobilePane === 'preview'
                ? isLight
                  ? 'text-[#1d4ed8]'
                  : 'text-[#60a5fa]'
                : isLight
                  ? 'text-[#4b5563]'
                  : 'text-white/60'
            }`}
          >
            <EyeIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate px-0.5 text-[11px] font-semibold leading-none tracking-tight">
              {t.mobilePreview}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('export');
              setMobilePane('editor');
            }}
            aria-label={t.mobileToExportAria}
            aria-pressed={mobilePane === 'editor' && activeTab === 'export'}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-all active:scale-[0.94] ${
              mobilePane === 'editor' && activeTab === 'export'
                ? isLight
                  ? 'text-[#1d4ed8]'
                  : 'text-[#60a5fa]'
                : isLight
                  ? 'text-[#4b5563]'
                  : 'text-white/60'
            }`}
          >
            <CodeBracketIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate px-0.5 text-[11px] font-semibold leading-none tracking-tight">
              {t.tabs.export}
            </span>
          </button>

          <button
            type="button"
            onClick={handleGlobalUndo}
            disabled={undoStack.length === 0}
            aria-label={t.undoTitle}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-all active:scale-[0.94] disabled:opacity-35 ${
              isLight ? 'text-[#4b5563]' : 'text-white/60'
            }`}
          >
            <ArrowUturnLeftIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate px-0.5 text-[11px] font-semibold leading-none tracking-tight">
              {t.undo}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            aria-label={t.mobileSaveAria}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-all active:scale-[0.94] disabled:opacity-50 ${
              hasUnsavedChanges
                ? isLight
                  ? 'text-[#1d4ed8] font-bold'
                  : 'text-[#60a5fa] font-bold'
                : isLight
                  ? 'text-[#0f1115]'
                  : 'text-white/85'
            }`}
          >
            <CheckIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate px-0.5 text-[11px] font-semibold leading-none tracking-tight">
              {saving ? '...' : t.saveShort}
            </span>
          </button>
        </div>
      </nav>

      {/* Live Region Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`cs-toast-up fixed inset-x-4 bottom-[calc(76px+env(safe-area-inset-bottom))] z-50 flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-center text-[13px] font-semibold shadow-xl backdrop-blur-xl sm:inset-x-auto sm:right-4 sm:justify-start sm:rounded-full sm:py-2.5 sm:text-left lg:bottom-20 lg:right-8 ${
            toast.type === 'error'
              ? 'border-red-400/30 bg-[#991b1b] text-white'
              : 'border-white/15 bg-[#131722]/95 text-white'
          }`}
        >
          {toast.type === 'success' && <CheckIcon className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}