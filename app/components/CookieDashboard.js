'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import BannerPreview from './BannerPreview';
import AppPreloader from './AppPreloader';
import BrandLogo from './BrandLogo';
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
} from '../lib/exportGenerator';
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
  },
];

const NAV_TABS = [
  { id: 'design', label: 'Appearance' },
  { id: 'text', label: 'Content' },
  { id: 'language', label: 'Languages' },
  { id: 'cookie', label: 'Compliance' },
  { id: 'export', label: 'Export' },
];

const LAYOUT_OPTIONS = [
  { id: 'modal', label: 'Modal' },
  { id: 'floating-card', label: 'Corner' },
  { id: 'bar', label: 'Full Bar' },
];

const POSITION_MATRIX = [
  { id: 'top-bar', label: 'Top', span: 'col-span-3' },
  { id: 'center', label: 'Center', span: 'col-span-3' },
  { id: 'bottom-left', label: 'B-Left', span: 'col-span-1' },
  { id: 'bottom-center', label: 'B-Mid', span: 'col-span-1' },
  { id: 'bottom-right', label: 'B-Right', span: 'col-span-1' },
  { id: 'bottom-bar', label: 'Bottom Bar', span: 'col-span-3' },
];

const INPUT_DARK =
  'w-full min-h-[42px] rounded-xl border border-white/10 bg-[#0b0d12] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#60a5fa] focus:outline-none';

function RevertButton({ canRevert, onClick, label = 'Rückgängig', title }) {
  return (
    <button
      type="button"
      disabled={!canRevert}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={title || (canRevert ? `${label} rückgängig machen` : 'Unverändert')}
      aria-label={`${label} rückgängig machen`}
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
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000';
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b0d12]/80 px-3 py-2.5 transition-colors focus-within:border-[#60a5fa]">
      <div className="flex min-w-0 items-center gap-2.5">
        <label
          htmlFor={id}
          className="h-6 w-6 shrink-0 cursor-pointer rounded-md border border-white/25 shadow-xs"
          style={{ backgroundColor: value }}
          title={`Pick ${label}`}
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
        <span className="truncate text-xs font-medium text-white/80">{label}</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <input
          type="text"
          aria-label={`${label} hex value`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-[74px] shrink-0 bg-transparent text-right font-mono text-xs text-white/95 focus:outline-none"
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
  const [editLang, setEditLang] = useState('de');
  const [exportFormat, setExportFormat] = useState('standalone');
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [previewLang, setPreviewLang] = useState('de');
  const [animationKey, setAnimationKey] = useState(0);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobilePane, setMobilePane] = useState('editor');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const [newCookieName, setNewCookieName] = useState('');
  const [newCookieProvider, setNewCookieProvider] = useState('');
  const [newCookieCategory, setNewCookieCategory] = useState('performance');
  const [newCookieDuration, setNewCookieDuration] = useState('30 Tage');
  const [newCookiePurpose, setNewCookiePurpose] = useState('');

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
    displayToast('Letzte Änderung rückgängig gemacht');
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
    }
  }, [settings.forcedLang]);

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
        title: 'Auf gespeicherten Stand zurücksetzen',
      };
    }
    if (!isSameValue(current, fallback)) {
      return {
        canRevert: true,
        target: fallback,
        title: 'Auf Standard zurücksetzen',
      };
    }
    return { canRevert: false, target: current, title: 'Unverändert' };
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
    displayToast('Element zurückgesetzt');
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
    displayToast('Bereich zurückgesetzt');
  };

  const getTranslationRevertMeta = (lang, field) => {
    const current = settings.translations?.[lang]?.[field] || '';
    const saved = savedSnapshot.settings.translations?.[lang]?.[field] || '';
    const fallback = DEFAULT_BANNER_SETTINGS.translations?.[lang]?.[field] || '';
    if (current !== saved) {
      return {
        canRevert: true,
        target: saved,
        title: 'Auf gespeicherten Stand zurücksetzen',
      };
    }
    if (current !== fallback) {
      return {
        canRevert: true,
        target: fallback,
        title: 'Auf Standard zurücksetzen',
      };
    }
    return { canRevert: false, target: current, title: 'Unverändert' };
  };

  const revertTranslationField = (lang, field) => {
    const meta = getTranslationRevertMeta(lang, field);
    if (!meta.canRevert) return;
    pushUndoSnapshot();
    setSettings((prev) => {
      const next = {
        ...prev,
        translations: {
          ...prev.translations,
          [lang]: {
            ...(prev.translations?.[lang] || {}),
            [field]: meta.target,
          },
        },
      };
      persistLocalDraft(next);
      return next;
    });
    displayToast('Übersetzung zurückgesetzt');
  };

  const getMetaRevert = (key) => {
    const current = key === 'name' ? projectName : projectDomain;
    const saved = key === 'name' ? savedSnapshot.name : savedSnapshot.domain;
    const fallback = key === 'name' ? 'Main Website Banner' : 'nordwerk.studio';
    if (current !== saved) {
      return { canRevert: true, target: saved, title: 'Auf gespeicherten Stand zurücksetzen' };
    }
    if (current !== fallback) {
      return { canRevert: true, target: fallback, title: 'Auf Standard zurücksetzen' };
    }
    return { canRevert: false, target: current, title: 'Unverändert' };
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
    displayToast('Feld zurückgesetzt');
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
      duration: (newCookieDuration || 'Sitzung').trim().slice(0, 60),
      purpose: (newCookiePurpose || 'Technischer oder analytischer Zweck').trim().slice(0, 240),
    };
    updateField('cookies', [...(settings.cookies || []), entry]);
    setNewCookieName('');
    setNewCookieProvider('');
    setNewCookiePurpose('');
    displayToast('Cookie added to inventory');
  };

  const handleRemoveCookie = (idx) => {
    updateField(
      'cookies',
      (settings.cookies || []).filter((_, i) => i !== idx)
    );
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
      displayToast('Sign in with a verified account to create cloud projects', 'error');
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
      displayToast('New cloud banner project created');
    } catch {
      displayToast('Could not create project', 'error');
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
      displayToast('Banner deleted from Firestore');
    } catch {
      displayToast('Could not delete banner', 'error');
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
      displayToast('Lokal gespeichert · Für Firestore-Sync anmelden');
      return;
    }

    if (!isVerified) {
      setSaving(false);
      displayToast('Lokal gespeichert · E-Mail für Firestore-Sync bestätigen', 'error');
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
      displayToast('Gespeichert & mit Firestore synchronisiert');
    } catch {
      displayToast('Lokal gespeichert · Cloud-Sync fehlgeschlagen', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    displayToast('Signed out');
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
    displayToast('BITV contrast automatically corrected');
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
    () => generateReactComponentExport(settings, projectDomain),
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
          : jsonConfigCode;

  const activeExportFilename =
    exportFormat === 'standalone'
      ? 'klargate.js'
      : exportFormat === 'html'
        ? 'klargate-embed.html'
        : exportFormat === 'react'
          ? 'CookieBanner.tsx'
          : 'klargate-config.json';

  const copyExport = async () => {
    try {
      await navigator.clipboard.writeText(activeExportText);
      setCopied(true);
      displayToast(`${activeExportFilename} copied to clipboard`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      displayToast('Could not copy to clipboard', 'error');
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
    displayToast(`Downloaded ${activeExportFilename}`);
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
            bannerBgColor: parsed.theme?.bg || prev.bannerBgColor,
            bannerTextColor: parsed.theme?.text || prev.bannerTextColor,
            buttonBgColor: parsed.theme?.buttonBg || prev.buttonBgColor,
            buttonTextColor: parsed.theme?.buttonText || prev.buttonTextColor,
            linkColor: parsed.theme?.link || prev.linkColor,
            activeColor: parsed.theme?.accent || prev.activeColor,
            overlayBgColor: parsed.theme?.overlayBg || prev.overlayBgColor,
            overlayBlur: parsed.theme?.overlayBlur ?? prev.overlayBlur,
            borderStyle: parsed.theme?.borderStyle || prev.borderStyle,
            buttonBorderRadius: parsed.theme?.radius ?? prev.buttonBorderRadius,
            fontFamily: parsed.theme?.fontFamily || prev.fontFamily,
            fontSize: parsed.theme?.fontSize ?? prev.fontSize,
            bannerAnimation: parsed.theme?.animation || prev.bannerAnimation,
            animationSpeed: parsed.theme?.animationSpeed || prev.animationSpeed,
            showFloatButton: parsed.floatButton?.enabled ?? prev.showFloatButton,
            floatButtonPosition: parsed.floatButton?.position || prev.floatButtonPosition,
            floatButtonStyle: parsed.floatButton?.style || prev.floatButtonStyle,
            floatButtonLabel: parsed.floatButton?.label || prev.floatButtonLabel,
            cookies: Array.isArray(parsed.cookies) ? parsed.cookies : prev.cookies,
            translations: parsed.translations || prev.translations,
          };
          persistLocalDraft(next, projectName, nextDomain);
          return next;
        });
        if (parsed.domain) setProjectDomain(parsed.domain);
        displayToast('Configuration imported successfully');
      } catch {
        displayToast('Invalid KlarGate JSON file', 'error');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const lifetimeDays = Math.floor((Number(settings.consentLifetime) || 0) / 86400);
  const lifetimeHours = Math.floor(((Number(settings.consentLifetime) || 0) % 86400) / 3600);

  return (
    <div
      ref={studioRootRef}
      className="flex min-h-screen flex-col overflow-x-clip bg-[#0b0d12] text-white lg:h-screen lg:overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 65% 45% at 68% 12%, rgba(37, 99, 235, 0.14), transparent 70%)',
      }}
    >
      <a href="#main-studio" className="skip-link">
        Skip to studio workspace
      </a>

      <AppPreloader active={!hydrated || syncingCloud || saving} />

      {/* AIRY FLOATING 3-CAPSULE NAVIGATION BAR */}
      <header className="relative z-30 shrink-0 px-3 pt-3 pb-1 sm:px-5 sm:pt-4">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {/* Float Capsule 1: Brand Wordmark */}
          <Link
            href="/"
            className="studio-float-enter inline-flex h-11 items-center rounded-full border border-white/12 bg-[#131722]/90 px-3.5 text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-colors hover:border-white/25 whitespace-nowrap shrink-0 sm:h-12 sm:px-4"
          >
            <BrandLogo size={20} variant="dark" />
          </Link>

          {/* Float Capsule 2: Segmented Studio Navigation */}
          <nav
            role="tablist"
            aria-label="Banner configuration sections"
            className="studio-float-enter hidden md:flex h-12 items-center gap-1 rounded-full border border-white/12 bg-[#131722]/90 p-1.5 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl"
          >
            {NAV_TABS.map((tab) => {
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

          {/* Float Capsule 3: Account & Save Action */}
          <div className="studio-float-enter inline-flex h-11 items-center gap-1 rounded-full border border-white/12 bg-[#131722]/90 p-1 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl shrink-0 sm:h-12 sm:gap-1.5 sm:p-1.5">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white whitespace-nowrap shrink-0 sm:px-3"
                aria-label="Sign out of account"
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
                aria-label="Sign in"
              >
                <UserCircleIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleGlobalUndo}
              disabled={undoStack.length === 0}
              title={undoStack.length > 0 ? 'Letzten Schritt rückgängig machen' : 'Keine Schritte zum Rückgängigmachen'}
              aria-label="Letzten Schritt rückgängig machen"
              className="hidden lg:inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-35 disabled:hover:bg-transparent whitespace-nowrap shrink-0"
            >
              <ArrowUturnLeftIcon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">Rückgängig</span>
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
              <span className="sm:hidden">{saving ? '...' : hasUnsavedChanges ? 'Save' : 'Saved'}</span>
              <span className="hidden sm:inline">{saving ? 'Saving...' : hasUnsavedChanges ? 'Save Changes' : 'Saved'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Sub-Nav Pill (scrolls inline when editing so mobile sticky height stays minimal) */}
      {mobilePane === 'editor' && (
        <div
          role="tablist"
          aria-label="Banner configuration sections mobile"
          className="flex items-center gap-1.5 overflow-x-auto px-3 pt-2 pb-1 md:hidden"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] shrink-0 rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-white bg-white text-[#0b0d12]'
                    : 'border-white/10 bg-[#131722]/85 text-white/75'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* MAIN FLOATING STUDIO WORKSPACE */}
      <div
        id="main-studio"
        className="grid flex-1 grid-cols-1 gap-4 p-3 sm:p-5 lg:grid-cols-[435px_1fr] lg:overflow-hidden"
      >
        {/* LEFT: Floating Dark-Glass Architectural Inspector Panel */}
        <aside
          className={`studio-float-enter studio-scroll-dark flex-col justify-between rounded-2xl border border-white/10 bg-[#12151e]/95 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl pb-24 lg:overflow-y-auto lg:pb-0 ${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="p-5 space-y-5">
            {/* Cloud Workspace Switcher */}
            <section aria-label="Workspace project selector" className="space-y-3">
              {user && !isVerified && (
                <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3.5 text-[13px] text-amber-200">
                  <p className="font-semibold">E-Mail-Bestätigung ausstehend</p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-200/80">
                    Bestätige deine E-Mail für Firestore-Sync oder nutze Google Sign-In.
                  </p>
                  <div className="mt-2 flex gap-3">
                    <button type="button" onClick={refreshUser} className="font-semibold underline">
                      Status prüfen
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        resendVerification()
                          .then(() => displayToast('Verification email sent'))
                          .catch(() => displayToast('Could not send email', 'error'))
                      }
                      className="font-semibold underline"
                    >
                      Erneut senden
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-white/65">
                  {user ? 'Cloud Workspace' : 'Local Draft'}
                </span>
                {user ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCreateNewProject}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3 text-xs font-semibold text-white/90 hover:bg-white/10"
                    >
                      <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>New</span>
                    </button>
                    {activeBannerId && (
                      <button
                        type="button"
                        onClick={handleDeleteProject}
                        aria-label="Delete active banner"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-red-300 hover:bg-red-500/15"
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
                    Cloud Sync aktivieren →
                  </Link>
                )}
              </div>

              {user && projects.length > 0 && (
                <select
                  aria-label="Select saved banner project"
                  value={activeBannerId || ''}
                  onChange={(e) => {
                    const found = projects.find((p) => p.id === e.target.value);
                    if (found) handleSelectProject(found);
                  }}
                  className={INPUT_DARK}
                >
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name} ({proj.domain || 'no domain'})
                    </option>
                  ))}
                </select>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="projectName" className="text-xs font-semibold tracking-wide text-white/70">
                      Banner Name
                    </label>
                    <RevertButton
                      canRevert={getMetaRevert('name').canRevert}
                      onClick={() => revertMeta('name')}
                      label="Banner Name"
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
                      Target Domain
                    </label>
                    <RevertButton
                      canRevert={getMetaRevert('domain').canRevert}
                      onClick={() => revertMeta('domain')}
                      label="Target Domain"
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
                        {isBitvCompliant ? 'BITV 2.0 / WCAG AA+ OK' : 'Contrast below 4.5:1'}
                      </span>
                    </div>
                    {!isBitvCompliant && (
                      <button
                        type="button"
                        onClick={fixContrast}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0b0d12] hover:bg-white/90"
                      >
                        <SparklesIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Auto-Fix</span>
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-3 font-mono text-xs opacity-90 tabular-nums">
                    <span>Text {textContrast}:1 ({textGrade})</span>
                    <span aria-hidden="true">·</span>
                    <span>Btn {buttonContrast}:1 ({buttonGrade})</span>
                  </div>
                </div>

                {/* Theme Presets */}
                <AccordionSection
                  title="Theme Presets"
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
                        ])
                      }
                      label="Theme Presets"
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
                  title="Layout & Spatial Grid"
                  defaultOpen={true}
                  headerAction={
                    <RevertButton
                      canRevert={canRevertFields([
                        'bannerLayout',
                        'bannerPosition',
                        'borderStyle',
                        'fontFamily',
                        'buttonBorderRadius',
                        'fontSize',
                      ])}
                      onClick={() =>
                        revertFields([
                          'bannerLayout',
                          'bannerPosition',
                          'borderStyle',
                          'fontFamily',
                          'buttonBorderRadius',
                          'fontSize',
                        ])
                      }
                      label="Layout & Spatial Grid"
                    />
                  }
                >
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold tracking-wide text-white/70">
                        Banner Layout
                      </span>
                      <RevertButton
                        canRevert={getFieldRevertMeta('bannerLayout').canRevert}
                        onClick={() => revertField('bannerLayout')}
                        label="Banner Layout"
                        title={getFieldRevertMeta('bannerLayout').title}
                      />
                    </div>
                    {/* 3 Visual Geometric Layout Cards */}
                    <div className="grid grid-cols-3 gap-2">
                      {LAYOUT_OPTIONS.map((opt) => {
                        const active = settings.bannerLayout === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateField('bannerLayout', opt.id)}
                            aria-pressed={active}
                            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 transition-all ${
                              active
                                ? 'border-[#60a5fa] bg-[#3b82f6]/15 text-white'
                                : 'border-white/10 bg-[#0b0d12]/70 text-white/70 hover:border-white/25 hover:text-white'
                            }`}
                          >
                            <svg viewBox="0 0 48 30" className="h-7 w-11" aria-hidden="true">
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
                            <span className="text-xs font-semibold">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive 6-Zone Spatial Screen Matrix */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold tracking-wide text-white/70">
                        Viewport Position
                      </span>
                      <RevertButton
                        canRevert={getFieldRevertMeta('bannerPosition').canRevert}
                        onClick={() => revertField('bannerPosition')}
                        label="Viewport Position"
                        title={getFieldRevertMeta('bannerPosition').title}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#0b0d12]/80 p-2">
                      {POSITION_MATRIX.map((pos) => {
                        const active = settings.bannerPosition === pos.id;
                        return (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() => updateField('bannerPosition', pos.id)}
                            aria-pressed={active}
                            className={`${pos.span} min-h-[32px] rounded-lg px-2 py-1 text-[11px] font-semibold transition-all ${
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
                          Surface Frame
                        </label>
                        <RevertButton
                          canRevert={getFieldRevertMeta('borderStyle').canRevert}
                          onClick={() => revertField('borderStyle')}
                          label="Surface Frame"
                          title={getFieldRevertMeta('borderStyle').title}
                        />
                      </div>
                      <select
                        id="borderStyle"
                        value={settings.borderStyle}
                        onChange={(e) => updateField('borderStyle', e.target.value)}
                        className={INPUT_DARK}
                      >
                        <option value="hairline">Subtle Hairline</option>
                        <option value="elevated">Soft Elevation</option>
                        <option value="high-contrast">2px High-Contrast</option>
                      </select>
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor="fontFamily" className="text-xs font-semibold tracking-wide text-white/70">
                          Typography
                        </label>
                        <RevertButton
                          canRevert={getFieldRevertMeta('fontFamily').canRevert}
                          onClick={() => revertField('fontFamily')}
                          label="Typography"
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
                          Radius
                        </label>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-white tabular-nums">
                            {settings.buttonBorderRadius}px
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('buttonBorderRadius').canRevert}
                            onClick={() => revertField('buttonBorderRadius')}
                            label="Radius"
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
                          Size
                        </label>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-white tabular-nums">
                            {settings.fontSize}px
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('fontSize').canRevert}
                            onClick={() => revertField('fontSize')}
                            label="Size"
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
                </AccordionSection>

                {/* Surface & Action Colors */}
                <AccordionSection
                  title="Color Matrix"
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
                      label="Color Matrix"
                    />
                  }
                >
                  <div className="grid grid-cols-1 gap-2">
                    <SwatchColorField
                      id="bannerBgColor"
                      label="Banner Surface"
                      value={settings.bannerBgColor}
                      onChange={(v) => updateField('bannerBgColor', v)}
                      canRevert={getFieldRevertMeta('bannerBgColor').canRevert}
                      onRevert={() => revertField('bannerBgColor')}
                      revertTitle={getFieldRevertMeta('bannerBgColor').title}
                    />
                    <SwatchColorField
                      id="bannerTextColor"
                      label="Body Text"
                      value={settings.bannerTextColor}
                      onChange={(v) => updateField('bannerTextColor', v)}
                      canRevert={getFieldRevertMeta('bannerTextColor').canRevert}
                      onRevert={() => revertField('bannerTextColor')}
                      revertTitle={getFieldRevertMeta('bannerTextColor').title}
                    />
                    <SwatchColorField
                      id="buttonBgColor"
                      label="Primary Button"
                      value={settings.buttonBgColor}
                      onChange={(v) => updateField('buttonBgColor', v)}
                      canRevert={getFieldRevertMeta('buttonBgColor').canRevert}
                      onRevert={() => revertField('buttonBgColor')}
                      revertTitle={getFieldRevertMeta('buttonBgColor').title}
                    />
                    <SwatchColorField
                      id="buttonTextColor"
                      label="Button Label"
                      value={settings.buttonTextColor}
                      onChange={(v) => updateField('buttonTextColor', v)}
                      canRevert={getFieldRevertMeta('buttonTextColor').canRevert}
                      onRevert={() => revertField('buttonTextColor')}
                      revertTitle={getFieldRevertMeta('buttonTextColor').title}
                    />
                    <SwatchColorField
                      id="linkColor"
                      label="Links"
                      value={settings.linkColor}
                      onChange={(v) => updateField('linkColor', v)}
                      canRevert={getFieldRevertMeta('linkColor').canRevert}
                      onRevert={() => revertField('linkColor')}
                      revertTitle={getFieldRevertMeta('linkColor').title}
                    />
                    <SwatchColorField
                      id="activeColor"
                      label="Focus & Switches"
                      value={settings.activeColor}
                      onChange={(v) => updateField('activeColor', v)}
                      canRevert={getFieldRevertMeta('activeColor').canRevert}
                      onRevert={() => revertField('activeColor')}
                      revertTitle={getFieldRevertMeta('activeColor').title}
                    />
                    <SwatchColorField
                      id="overlayBgColor"
                      label="Backdrop Scrim"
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
                  title="Motion & Backdrop"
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
                      label="Motion & Backdrop"
                    />
                  }
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor="bannerAnimation" className="text-xs font-semibold tracking-wide text-white/70">
                          Entrance
                        </label>
                        <RevertButton
                          canRevert={getFieldRevertMeta('bannerAnimation').canRevert}
                          onClick={() => revertField('bannerAnimation')}
                          label="Entrance"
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
                        <option value="fade">Fade</option>
                        <option value="slide-up">Slide Up</option>
                        <option value="slide-down">Slide Down</option>
                        <option value="scale-pop">Scale Pop</option>
                        <option value="shield-reveal">Shield Reveal</option>
                        <option value="none">None</option>
                      </select>
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor="animationSpeed" className="text-xs font-semibold tracking-wide text-white/70">
                          Speed
                        </label>
                        <RevertButton
                          canRevert={getFieldRevertMeta('animationSpeed').canRevert}
                          onClick={() => revertField('animationSpeed')}
                          label="Speed"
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
                        <option value="fast">Fast (180ms)</option>
                        <option value="normal">Normal (320ms)</option>
                        <option value="gentle">Gentle (520ms)</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label htmlFor="overlayBlurToggle" className="text-[13px] font-medium text-white/85">
                      Backdrop Blur
                    </label>
                    <div className="flex items-center gap-2">
                      <RevertButton
                        canRevert={getFieldRevertMeta('overlayBlur').canRevert}
                        onClick={() => revertField('overlayBlur')}
                        label="Backdrop Blur"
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
                  title="Floating Cookie Button"
                  defaultOpen={true}
                  badge={(settings.showFloatButton ?? true) ? 'ON' : 'OFF'}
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
                      label="Floating Cookie Button"
                    />
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="showFloatButtonToggle" className="text-[13px] text-white/85">
                      DSGVO Art. 7 Reopen Trigger
                    </label>
                    <div className="flex items-center gap-2">
                      <RevertButton
                        canRevert={getFieldRevertMeta('showFloatButton').canRevert}
                        onClick={() => revertField('showFloatButton')}
                        label="DSGVO Art. 7 Reopen Trigger"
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
                            Float Style
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('floatButtonStyle').canRevert}
                            onClick={() => revertField('floatButtonStyle')}
                            label="Float Style"
                            title={getFieldRevertMeta('floatButtonStyle').title}
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'shield', label: 'Shield' },
                            { id: 'pill', label: 'Pill' },
                            { id: 'minimal', label: 'Minimal' },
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
                            Float Position
                          </span>
                          <RevertButton
                            canRevert={getFieldRevertMeta('floatButtonPosition').canRevert}
                            onClick={() => revertField('floatButtonPosition')}
                            label="Float Position"
                            title={getFieldRevertMeta('floatButtonPosition').title}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { id: 'bottom-left', label: 'Bottom Left' },
                            { id: 'bottom-right', label: 'Bottom Right' },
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
                              Label (ARIA &amp; Text)
                            </label>
                            <RevertButton
                              canRevert={getFieldRevertMeta('floatButtonLabel').canRevert}
                              onClick={() => revertField('floatButtonLabel')}
                              label="Label"
                              title={getFieldRevertMeta('floatButtonLabel').title}
                            />
                          </div>
                          <input
                            id="floatButtonLabel"
                            type="text"
                            value={settings.floatButtonLabel ?? 'Cookie-Einstellungen'}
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
                          Test Float
                        </button>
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
                  <h1 className="font-display text-base font-bold text-white">Content &amp; Legal Links</h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    Configure primary banner copy, action buttons, and statutory links.
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="bannerMessage" className="text-xs font-semibold tracking-wide text-white/70">
                      Banner Message (Default Fallback)
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('bannerMessage').canRevert}
                      onClick={() => revertField('bannerMessage')}
                      label="Banner Message"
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
                        Accept All
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('acceptAllLabel').canRevert}
                        onClick={() => revertField('acceptAllLabel')}
                        label="Accept All"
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
                        Reject All
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('denyAllLabel').canRevert}
                        onClick={() => revertField('denyAllLabel')}
                        label="Reject All"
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
                        Preferences
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('settingsLabel').canRevert}
                        onClick={() => revertField('settingsLabel')}
                        label="Preferences"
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
                        Save Button
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('saveLabel').canRevert}
                        onClick={() => revertField('saveLabel')}
                        label="Save Button"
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
                        Datenschutz URL
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('privacyUrl').canRevert}
                        onClick={() => revertField('privacyUrl')}
                        label="Datenschutz URL"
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
                        Impressum URL
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('imprintUrl').canRevert}
                        onClick={() => revertField('imprintUrl')}
                        label="Impressum URL"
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
                      Cookie Policy Intro
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('cookiePolicyText').canRevert}
                      onClick={() => revertField('cookiePolicyText')}
                      label="Cookie Policy Intro"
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
                      Cookie Explanation
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('cookieDescriptionText').canRevert}
                      onClick={() => revertField('cookieDescriptionText')}
                      label="Cookie Explanation"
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
                        Settings Tab
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('settingsTabLabel').canRevert}
                        onClick={() => revertField('settingsTabLabel')}
                        label="Settings Tab"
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
                        Cookies Tab
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('cookiesTabLabel').canRevert}
                        onClick={() => revertField('cookiesTabLabel')}
                        label="Cookies Tab"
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
                        Policy Tab
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('policyTabLabel').canRevert}
                        onClick={() => revertField('policyTabLabel')}
                        label="Policy Tab"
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
                        Rights Tab
                      </label>
                      <RevertButton
                        canRevert={getFieldRevertMeta('myDataTabLabel').canRevert}
                        onClick={() => revertField('myDataTabLabel')}
                        label="Rights Tab"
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
              </div>
            )}

            {/* LANGUAGES TAB */}
            {activeTab === 'language' && (
              <div className="space-y-5 border-t border-white/8 pt-4">
                <div>
                  <h1 className="font-display text-base font-bold text-white">Localization (DE / EN / FR)</h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    Configure browser detection and localized consent texts.
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="forcedLang" className="text-xs font-semibold tracking-wide text-white/70">
                      Default Language Detection
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('forcedLang').canRevert}
                      onClick={() => revertField('forcedLang')}
                      label="Default Language Detection"
                      title={getFieldRevertMeta('forcedLang').title}
                    />
                  </div>
                  <select
                    id="forcedLang"
                    value={settings.forcedLang}
                    onChange={(e) => updateField('forcedLang', e.target.value)}
                    className={INPUT_DARK}
                  >
                    <option value="">Auto-detect browser language</option>
                    <option value="de">Always German (DE)</option>
                    <option value="en">Always English (EN)</option>
                    <option value="fr">Always French (FR)</option>
                  </select>
                </div>

                <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#0b0d12] p-1">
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
                      className={`min-h-[36px] flex-1 rounded-full py-1 text-[13px] font-semibold transition-colors ${
                        editLang === lang.code
                          ? 'bg-white text-[#0b0d12]'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="lang-weUseCookies" className="text-xs font-semibold tracking-wide text-white/70">
                      Headline ({editLang.toUpperCase()})
                    </label>
                    <RevertButton
                      canRevert={getTranslationRevertMeta(editLang, 'weUseCookies').canRevert}
                      onClick={() => revertTranslationField(editLang, 'weUseCookies')}
                      label={`Headline (${editLang.toUpperCase()})`}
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
                      Banner Message ({editLang.toUpperCase()})
                    </label>
                    <RevertButton
                      canRevert={getTranslationRevertMeta(editLang, 'bannerMessage').canRevert}
                      onClick={() => revertTranslationField(editLang, 'bannerMessage')}
                      label={`Banner Message (${editLang.toUpperCase()})`}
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
                        Accept All
                      </label>
                      <RevertButton
                        canRevert={getTranslationRevertMeta(editLang, 'acceptAllLabel').canRevert}
                        onClick={() => revertTranslationField(editLang, 'acceptAllLabel')}
                        label={`Accept All (${editLang.toUpperCase()})`}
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
                        Reject All
                      </label>
                      <RevertButton
                        canRevert={getTranslationRevertMeta(editLang, 'denyAllLabel').canRevert}
                        onClick={() => revertTranslationField(editLang, 'denyAllLabel')}
                        label={`Reject All (${editLang.toUpperCase()})`}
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
                        Preferences
                      </label>
                      <RevertButton
                        canRevert={getTranslationRevertMeta(editLang, 'settingsLabel').canRevert}
                        onClick={() => revertTranslationField(editLang, 'settingsLabel')}
                        label={`Preferences (${editLang.toUpperCase()})`}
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
                        Save
                      </label>
                      <RevertButton
                        canRevert={getTranslationRevertMeta(editLang, 'saveLabel').canRevert}
                        onClick={() => revertTranslationField(editLang, 'saveLabel')}
                        label={`Save (${editLang.toUpperCase()})`}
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
                    DSGVO, TDDDG &amp; Cookie Inventory
                  </h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    Consent lifetime, equal buttons, Google Consent Mode v2, and declared cookies.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 py-1">
                    <div>
                      <label htmlFor="equalButtonsToggle" className="text-[13px] font-semibold text-white">
                        Equal-Weight Buttons
                      </label>
                      <p className="text-xs text-white/60">
                        TDDDG/DSGVO equal prominence for Reject &amp; Accept
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <RevertButton
                        canRevert={getFieldRevertMeta('equalButtons').canRevert}
                        onClick={() => revertField('equalButtons')}
                        label="Equal-Weight Buttons"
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
                        Google Consent Mode v2
                      </label>
                      <p className="text-xs text-white/60">
                        Emit gtag(&apos;consent&apos;) updates automatically
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <RevertButton
                        canRevert={getFieldRevertMeta('googleConsentMode').canRevert}
                        onClick={() => revertField('googleConsentMode')}
                        label="Google Consent Mode v2"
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
                      Consent Lifetime (seconds)
                    </label>
                    <RevertButton
                      canRevert={getFieldRevertMeta('consentLifetime').canRevert}
                      onClick={() => revertField('consentLifetime')}
                      label="Consent Lifetime"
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
                    {lifetimeDays} days · {lifetimeHours} hours
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wide text-white/70">
                      Consent Categories
                    </span>
                    <RevertButton
                      canRevert={getFieldRevertMeta('categories').canRevert}
                      onClick={() => revertField('categories')}
                      label="Consent Categories"
                      title={getFieldRevertMeta('categories').title}
                    />
                  </div>
                  <div className="divide-y divide-white/8 border-y border-white/8">
                    {[
                      { id: 'necessary', label: 'Necessary', desc: 'Core session and consent storage' },
                      { id: 'performance', label: 'Performance', desc: 'Anonymous traffic & speed analytics' },
                      { id: 'functional', label: 'Functional', desc: 'Preferences & embedded media' },
                      { id: 'advertising', label: 'Advertising', desc: 'Marketing pixels & attribution' },
                    ].map((cat) => {
                      const isLocked = cat.id === 'necessary';
                      const checked = settings.categories.includes(cat.id);
                      return (
                        <div key={cat.id} className="flex items-center justify-between gap-4 py-3.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[13px] font-semibold text-white">{cat.label}</span>
                              {isLocked && (
                                <span className="text-[11px] text-white/55">· Required</span>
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
                            aria-label={`Toggle ${cat.label} category`}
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
                      Declared Cookies ({settings.cookies?.length || 0})
                    </span>
                    <RevertButton
                      canRevert={getFieldRevertMeta('cookies').canRevert}
                      onClick={() => revertField('cookies')}
                      label="Declared Cookies"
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
                            {cookie.provider} · {cookie.category} · {cookie.duration}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCookie(idx)}
                          aria-label={`Remove ${cookie.name}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/50 hover:bg-red-500/15 hover:text-red-300"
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
                        placeholder="Cookie name (_ga)"
                        value={newCookieName}
                        onChange={(e) => setNewCookieName(e.target.value)}
                        className={`${INPUT_DARK} font-mono`}
                      />
                      <input
                        type="text"
                        placeholder="Provider (Google)"
                        value={newCookieProvider}
                        onChange={(e) => setNewCookieProvider(e.target.value)}
                        className={INPUT_DARK}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        aria-label="New cookie category"
                        value={newCookieCategory}
                        onChange={(e) => setNewCookieCategory(e.target.value)}
                        className={INPUT_DARK}
                      >
                        <option value="necessary">Necessary</option>
                        <option value="performance">Performance</option>
                        <option value="functional">Functional</option>
                        <option value="advertising">Advertising</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Duration (1 Jahr)"
                        value={newCookieDuration}
                        onChange={(e) => setNewCookieDuration(e.target.value)}
                        className={INPUT_DARK}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Purpose description"
                      value={newCookiePurpose}
                      onChange={(e) => setNewCookiePurpose(e.target.value)}
                      className={INPUT_DARK}
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] w-full rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-white/12"
                    >
                      Add Cookie to Inventory
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* EXPORT TAB */}
            {activeTab === 'export' && (
              <div className="space-y-4 border-t border-white/8 pt-4">
                <div>
                  <h1 className="font-display text-base font-bold text-white">
                    Website Integration &amp; Export
                  </h1>
                  <p className="mt-1 text-[13px] text-white/60">
                    Zero-dependency exports following Core Web Vitals &amp; BITV 2.0 best practices.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Export format"
                  className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#0b0d12] p-1"
                >
                  {[
                    { id: 'standalone', label: 'Standalone JS' },
                    { id: 'html', label: 'HTML Defer Tag' },
                    { id: 'react', label: 'React / Next.js' },
                    { id: 'json', label: 'JSON Config' },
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
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                    <span className="font-mono text-xs text-white/80">{activeExportFilename}</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={copyExport}
                        className="inline-flex min-h-[32px] items-center gap-1.5 text-[13px] font-semibold text-white/85 hover:text-white"
                      >
                        {copied ? (
                          <>
                            <CheckIcon className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <ClipboardDocumentIcon className="h-4 w-4" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={downloadExport}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#0b0d12] hover:bg-white/90"
                      >
                        <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                  <pre className="studio-scroll-dark max-h-[290px] overflow-auto p-4 font-mono text-xs leading-relaxed text-[#e5e7eb]">
                    <code>{activeExportText}</code>
                  </pre>
                </div>

                <div className="flex items-center justify-between border-t border-white/8 pt-4">
                  <span className="text-[13px] text-white/60">Import KlarGate JSON</span>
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
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-white/10"
                  >
                    <ArrowUpTrayIcon className="h-4 w-4" aria-hidden="true" />
                    <span>Import JSON</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <footer className="border-t border-white/8 px-5 py-4 text-xs text-white/55">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>Casian Blanaru · KlarGate</span>
              <div className="flex items-center gap-4">
                <Link href="/impressum" className="hover:text-white">
                  Impressum
                </Link>
                <Link href="/datenschutz" className="hover:text-white">
                  Datenschutz
                </Link>
              </div>
            </div>
          </footer>
        </aside>

        {/* RIGHT: Floating Live Canvas Stage */}
        <section
          aria-label="Live banner preview stage"
          className={`studio-float-enter studio-scroll-dark relative flex-col items-center justify-start rounded-2xl border border-white/8 bg-[#10131b]/70 px-3 py-4 pb-24 lg:flex lg:overflow-y-auto lg:px-8 lg:py-6 lg:pb-20 ${
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Floating Stage Pill Controls */}
          <div className="mb-5 flex w-full max-w-[960px] flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center rounded-full border border-white/12 bg-[#131722]/90 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setBannerDismissed(false);
                  setShowDetailedView(false);
                }}
                className={`min-h-[36px] rounded-full px-4 py-1 text-[13px] font-semibold transition-all whitespace-nowrap ${
                  !showDetailedView && !bannerDismissed
                    ? 'bg-white text-[#0b0d12]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                Compact Banner
              </button>
              <button
                type="button"
                onClick={() => {
                  setBannerDismissed(false);
                  setShowDetailedView(true);
                }}
                className={`min-h-[36px] rounded-full px-4 py-1 text-[13px] font-semibold transition-all whitespace-nowrap ${
                  showDetailedView && !bannerDismissed
                    ? 'bg-white text-[#0b0d12]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                Preferences View
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Preview language"
                className="inline-flex items-center rounded-full border border-white/12 bg-[#131722]/90 p-1 backdrop-blur-md"
              >
                {['de', 'en', 'fr'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setPreviewLang(code)}
                    aria-pressed={previewLang === code}
                    className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-mono font-semibold uppercase transition-colors ${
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
                aria-label="Preview device width"
                className="hidden sm:inline-flex items-center rounded-full border border-white/12 bg-[#131722]/90 p-1 backdrop-blur-md"
              >
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  aria-pressed={previewDevice === 'desktop'}
                  className={`min-h-[34px] min-w-[34px] rounded-full p-1.5 transition-colors ${
                    previewDevice === 'desktop'
                      ? 'bg-white/18 text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                  aria-label="Desktop preview"
                >
                  <ComputerDesktopIcon className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  aria-pressed={previewDevice === 'mobile'}
                  className={`min-h-[34px] min-w-[34px] rounded-full p-1.5 transition-colors ${
                    previewDevice === 'mobile'
                      ? 'bg-white/18 text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                  aria-label="Mobile preview"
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
            />
          </div>

          {/* Desktop Stage Floating Quick-Action Capsule */}
          <div className="hidden lg:flex fixed bottom-7 right-8 z-20 items-center gap-1.5 rounded-full border border-white/15 bg-[#131722]/95 p-1.5 text-white shadow-[0_18px_42px_-10px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setBannerDismissed((d) => !d)}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              <ShieldCheckIcon className="h-4 w-4 text-[#60a5fa]" aria-hidden="true" />
              <span>{bannerDismissed ? 'Banner öffnen' : 'Float-Button testen'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBannerDismissed(false);
                setAnimationKey((k) => k + 1);
              }}
              aria-label="Animation neu starten"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
            >
              <ArrowPathIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>

      {/* Mobile Airy Floating Action Dock */}
      <nav
        aria-label="Mobile Studio Quick Actions"
        className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 lg:hidden"
      >
        <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-full border border-white/15 bg-[#131722]/95 p-1 text-white shadow-[0_18px_45px_-10px_rgba(0,0,0,0.7)] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setMobilePane(mobilePane === 'editor' ? 'preview' : 'editor')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#0b0d12] transition-transform active:scale-95 whitespace-nowrap"
          >
            {mobilePane === 'editor' ? (
              <>
                <EyeIcon className="h-4 w-4" aria-hidden="true" />
                <span>Vorschau</span>
              </>
            ) : (
              <>
                <AdjustmentsHorizontalIcon className="h-4 w-4" aria-hidden="true" />
                <span>Editor</span>
              </>
            )}
          </button>

          {mobilePane === 'preview' && (
            <button
              type="button"
              onClick={() => setBannerDismissed((d) => !d)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-white/90 transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              <ShieldCheckIcon className="h-4 w-4 text-[#60a5fa]" aria-hidden="true" />
              <span>{bannerDismissed ? 'Banner' : 'Float'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveTab('export');
              setMobilePane('editor');
            }}
            aria-label="Zu Export wechseln"
            className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              mobilePane === 'editor' && activeTab === 'export'
                ? 'bg-white/15 text-white'
                : 'text-white/80 hover:bg-white/10'
            }`}
          >
            <CodeBracketIcon className="h-4 w-4" aria-hidden="true" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={handleGlobalUndo}
            disabled={undoStack.length === 0}
            aria-label="Letzten Schritt rückgängig machen"
            className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 disabled:opacity-35"
          >
            <ArrowUturnLeftIcon className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            aria-label="Änderungen speichern"
            className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
              hasUnsavedChanges
                ? 'bg-[#3b82f6] text-white'
                : 'bg-white/10 text-white/90'
            }`}
          >
            <CheckIcon className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? '...' : 'Save'}</span>
          </button>
        </div>
      </nav>

      {/* Live Region Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 right-4 z-50 flex items-center gap-2 rounded-full border px-4 py-2.5 text-[13px] font-semibold shadow-xl backdrop-blur-xl lg:bottom-20 lg:right-8 ${
            toast.type === 'error'
              ? 'border-red-400/30 bg-[#991b1b] text-white'
              : 'border-white/15 bg-[#131722]/95 text-white'
          }`}
        >
          {toast.type === 'success' && <CheckIcon className="h-4 w-4 text-emerald-400" aria-hidden="true" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}