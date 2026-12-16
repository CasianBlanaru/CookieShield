'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';

export interface CookieInventoryItem {
  name: string;
  provider: string;
  category: 'necessary' | 'performance' | 'functional' | 'advertising';
  duration: string;
  purpose: string;
}

export interface TranslationLocale {
  language: string;
  bannerMessage: string;
  acceptAllLabel: string;
  denyAllLabel: string;
  settingsLabel: string;
  saveLabel: string;
  weUseCookies: string;
  customize: string;
  reject: string;
  acceptAll: string;
  necessary: string;
  performance: string;
  functional: string;
  advertising: string;
  privacyTerms: string;
  settings: string;
  cookies: string;
  cookiePolicy: string;
  myData: string;
  cookieListDescription: string;
  gdprRights: string;
  requestData: string;
  cookiePolicyDescription: string;
  cookieDescription: string;
  performanceDescription: string;
  functionalDescription: string;
  advertisingDescription: string;
}

export interface BannerSettings {
  bannerMessage: string;
  acceptAllLabel: string;
  denyAllLabel: string;
  settingsLabel: string;
  saveLabel: string;
  consentLifetime: number;
  categories: string[];
  bannerPosition: string;
  bannerStyle: string;
  bannerLayout: string;
  borderStyle: string;
  borderColor?: string;
  borderWidth?: number;
  bannerBgColor: string;
  bannerTextColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  linkColor: string;
  activeColor: string;
  overlayBgColor: string;
  overlayBlur: boolean;
  equalButtons: boolean;
  googleConsentMode: boolean;
  fontFamily: string;
  fontSize: number;
  buttonBorderRadius: number;
  bannerAnimation: string;
  animationSpeed: string;
  forcedLang: string;
  settingsTabLabel: string;
  cookiesTabLabel: string;
  policyTabLabel: string;
  myDataTabLabel: string;
  cookiePolicyText: string;
  cookieDescriptionText: string;
  privacyUrl: string;
  imprintUrl: string;
  showFloatButton: boolean;
  floatButtonPosition: string;
  floatButtonStyle: string;
  floatButtonLabel: string;
  backendSyncEnabled?: boolean;
  backendApiKey?: string;
  backendEndpoint?: string;
  bannerLogoUrl?: string;
  hideBranding?: boolean;
  customCss?: string;
  complianceFramework?: 'gdpr' | 'tdddg' | 'revdsg' | 'ccpa' | 'lgpd' | string;
  consentVersion?: number;
  geoTargetingEnabled?: boolean;
  geoTargetingMode?: 'all' | 'eu-eea-ch' | 'hide-non-eu' | 'ccpa-optout' | string;
  geoEndpoint?: string;
  cookieDomain?: string;
  crossDomainEnabled?: boolean;
  crossDomainTargets?: string[];
  contentBlockerEnabled?: boolean;
  contentBlockerServices?: string[];
  contentBlockerTitle?: string;
  contentBlockerText?: string;
  contentBlockerButtonLabel?: string;
  abTestEnabled?: boolean;
  abTestName?: string;
  abVariantBMessage?: string;
  abVariantBAcceptLabel?: string;
  abVariantBDenyLabel?: string;
  abVariantBButtonBg?: string;
  abVariantBButtonText?: string;
  cookies: CookieInventoryItem[];
  translations: {
    de: TranslationLocale;
    en: TranslationLocale;
    fr: TranslationLocale;
  };
}

export interface BannerProject {
  id: string;
  ownerId: string;
  name: string;
  domain: string;
  settings: BannerSettings;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const DEFAULT_BANNER_SETTINGS: BannerSettings = {
  bannerMessage:
    'We use cookies to ensure essential site functionality and, with your consent, to analyze usage and improve your experience.',
  acceptAllLabel: 'Accept All',
  denyAllLabel: 'Reject All',
  settingsLabel: 'Preferences',
  saveLabel: 'Save Settings',
  consentLifetime: 31536000,
  categories: ['necessary', 'performance', 'functional', 'advertising'],
  bannerPosition: 'center',
  bannerStyle: 'side',
  bannerLayout: 'modal',
  borderStyle: 'hairline',
  borderColor: '#d1d5db',
  borderWidth: 1,
  bannerBgColor: '#ffffff',
  bannerTextColor: '#111827',
  buttonBgColor: '#0f1115',
  buttonTextColor: '#ffffff',
  linkColor: '#1d4ed8',
  activeColor: '#1d4ed8',
  overlayBgColor: 'rgba(15, 17, 21, 0.5)',
  overlayBlur: true,
  equalButtons: true,
  googleConsentMode: true,
  fontFamily: 'DM Sans, sans-serif',
  fontSize: 14,
  buttonBorderRadius: 6,
  bannerAnimation: 'fade',
  animationSpeed: 'normal',
  forcedLang: '',
  settingsTabLabel: 'Settings',
  cookiesTabLabel: 'Cookies',
  policyTabLabel: 'Policy',
  myDataTabLabel: 'Your Rights',
  cookiePolicyText:
    'This Cookie Policy explains in accordance with GDPR and TDDDG which cookies and storage technologies are used on this website.',
  cookieDescriptionText:
    'Strictly necessary cookies support essential features such as consent storage and session integrity. Optional categories only activate after your explicit consent.',
  privacyUrl: '/datenschutz',
  imprintUrl: '/impressum',
  showFloatButton: true,
  floatButtonPosition: 'bottom-left',
  floatButtonStyle: 'shield',
  floatButtonLabel: 'Cookie Settings',
  backendSyncEnabled: false,
  backendApiKey: '',
  backendEndpoint: '/api',
  bannerLogoUrl: '',
  hideBranding: false,
  customCss: '',
  complianceFramework: 'gdpr',
  consentVersion: 1,
  geoTargetingEnabled: false,
  geoTargetingMode: 'all',
  geoEndpoint: '/api/location',
  cookieDomain: '',
  crossDomainEnabled: false,
  crossDomainTargets: [],
  contentBlockerEnabled: true,
  contentBlockerServices: ['youtube', 'vimeo', 'google-maps', 'spotify'],
  contentBlockerTitle: 'External media blocked for your privacy',
  contentBlockerText: 'Loading this embedded content transfers data to third-party servers.',
  contentBlockerButtonLabel: 'Load Content & Consent',
  abTestEnabled: false,
  abTestName: 'Headline & CTA Contrast Test',
  abVariantBMessage:
    'Your privacy matters. Choose which optional cookies you allow us to use for analytics and media.',
  abVariantBAcceptLabel: 'Allow Selected & All',
  abVariantBDenyLabel: 'Essential Only',
  abVariantBButtonBg: '#1d4ed8',
  abVariantBButtonText: '#ffffff',
  cookies: [
    {
      name: 'pixelcoda_shield_consent',
      provider: 'PixelCoda Shield',
      category: 'necessary',
      duration: '1 year',
      purpose: 'Stores the visitor’s current cookie consent state.',
    },
    {
      name: 'session_id',
      provider: 'First-Party',
      category: 'necessary',
      duration: 'Session',
      purpose: 'Maintains the authenticated session inside the web application.',
    },
    {
      name: '_pc_metrics',
      provider: 'Analytics',
      category: 'performance',
      duration: '30 days',
      purpose: 'Measures anonymized page views and load performance.',
    },
  ],
  translations: {
    de: {
      language: 'Deutsch',
      bannerMessage:
        'Wir verwenden Cookies für den sicheren Betrieb unserer Website sowie – mit Ihrer Einwilligung – zur statistischen Auswertung und Verbesserung unseres Angebots.',
      acceptAllLabel: 'Alle akzeptieren',
      denyAllLabel: 'Alle ablehnen',
      settingsLabel: 'Anpassen',
      saveLabel: 'Auswahl speichern',
      weUseCookies: 'Ihre Privatsphäre-Einstellungen',
      customize: 'Anpassen',
      reject: 'Alle ablehnen',
      acceptAll: 'Alle akzeptieren',
      necessary: 'Notwendig',
      performance: 'Statistik',
      functional: 'Funktional',
      advertising: 'Marketing',
      privacyTerms: 'Datenschutz · Impressum',
      settings: 'Einstellungen',
      cookies: 'Cookies',
      cookiePolicy: 'Richtlinie',
      myData: 'Ihre Rechte',
      cookieListDescription:
        'Transparente Übersicht aller eingesetzten Cookies inklusive Speicherdauer und Zweck.',
      gdprRights:
        'Nach Art. 15–21 DSGVO haben Sie jederzeit das Recht auf Auskunft, Berichtigung, Löschung und Widerruf Ihrer Einwilligung.',
      requestData: 'Einwilligungsnachweis anzeigen',
      cookiePolicyDescription:
        'Diese Cookie-Richtlinie erläutert gemäß DSGVO und TDDDG, welche Cookies auf dieser Website eingesetzt werden.',
      cookieDescription:
        'Technisch notwendige Cookies sichern den Betrieb der Website. Optionale Cookies werden nur mit Ihrer Einwilligung geladen.',
      performanceDescription:
        'Helfen uns, Ladezeiten und die Nutzung der Website anonymisiert auszuwerten.',
      functionalDescription:
        'Ermöglichen erweiterte Komfortfunktionen wie Sprachauswahl oder eingebettete Medien.',
      advertisingDescription:
        'Werden genutzt, um Kampagnenreichweite zu messen und relevante Inhalte anzuzeigen.',
    },
    en: {
      language: 'English',
      bannerMessage:
        'We use cookies to ensure essential site functionality and, with your consent, to analyze usage and improve your experience.',
      acceptAllLabel: 'Accept All',
      denyAllLabel: 'Reject All',
      settingsLabel: 'Preferences',
      saveLabel: 'Save Selection',
      weUseCookies: 'Your Privacy Preferences',
      customize: 'Preferences',
      reject: 'Reject All',
      acceptAll: 'Accept All',
      necessary: 'Necessary',
      performance: 'Analytics',
      functional: 'Functional',
      advertising: 'Marketing',
      privacyTerms: 'Privacy Policy · Imprint',
      settings: 'Settings',
      cookies: 'Cookies',
      cookiePolicy: 'Policy',
      myData: 'Your Rights',
      cookieListDescription:
        'Transparent overview of all cookies used on this website, including duration and purpose.',
      gdprRights:
        'Under GDPR Articles 15–21, you have the right to access, rectify, erase, and withdraw consent at any time.',
      requestData: 'View Consent Proof',
      cookiePolicyDescription:
        'This Cookie Policy explains how cookies and similar storage technologies are used on this website.',
      cookieDescription:
        'Essential cookies support core functionality. Optional categories only activate after your explicit consent.',
      performanceDescription:
        'Help us understand aggregated page performance and visitor journeys.',
      functionalDescription:
        'Enable enhanced features such as saved preferences and embedded media.',
      advertisingDescription:
        'Used to measure campaign effectiveness and deliver relevant messaging.',
    },
    fr: {
      language: 'Français',
      bannerMessage:
        'Nous utilisons des cookies pour assurer le bon fonctionnement du site et, avec votre accord, analyser son utilisation.',
      acceptAllLabel: 'Tout accepter',
      denyAllLabel: 'Tout refuser',
      settingsLabel: 'Personnaliser',
      saveLabel: 'Enregistrer',
      weUseCookies: 'Paramètres de confidentialité',
      customize: 'Personnaliser',
      reject: 'Tout refuser',
      acceptAll: 'Tout accepter',
      necessary: 'Nécessaire',
      performance: 'Statistiques',
      functional: 'Fonctionnel',
      advertising: 'Marketing',
      privacyTerms: 'Confidentialité · Mentions',
      settings: 'Paramètres',
      cookies: 'Cookies',
      cookiePolicy: 'Politique',
      myData: 'Vos droits',
      cookieListDescription:
        'Liste détaillée de tous les cookies utilisés sur ce site, leur durée et leur finalité.',
      gdprRights:
        'Conformément au RGPD, vous disposez d’un droit d’accès, de rectification, d’effacement et de retrait.',
      requestData: 'Voir la preuve de consentement',
      cookiePolicyDescription:
        'Cette politique explique comment nous utilisons les cookies sur ce site.',
      cookieDescription:
        'Les cookies nécessaires assurent le fonctionnement technique. Les autres requièrent votre accord.',
      performanceDescription:
        'Nous aident à mesurer les performances et la fréquentation de manière anonyme.',
      functionalDescription:
        'Permettent des fonctionnalités avancées et la mémorisation de vos préférences.',
      advertisingDescription:
        'Utilisés pour mesurer la portée des campagnes et proposer des contenus pertinents.',
    },
  },
};

function sanitizeLocale(
  base: TranslationLocale,
  override?: Partial<TranslationLocale>
): TranslationLocale {
  const merged: Record<string, string> = {};
  (Object.keys(base) as Array<keyof TranslationLocale>).forEach((key) => {
    merged[key] = String(override?.[key] ?? base[key] ?? '').slice(0, 2000);
  });
  return merged as unknown as TranslationLocale;
}

export function sanitizeSafeUrl(rawUrl: unknown, fallback = ''): string {
  const val = String(rawUrl || '').trim().slice(0, 500);
  if (!val) return fallback;
  if (val.startsWith('/')) return val;
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return val;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function sanitizeCustomCss(rawCss: unknown): string {
  return String(rawCss || '')
    .replace(/<\/style/gi, '')
    .replace(/<script/gi, '')
    .replace(/expression\s*\(/gi, '')
    .replace(/javascript\s*:/gi, '')
    .slice(0, 4000);
}

export function sanitizeSettingsForFirestore(raw: BannerSettings): BannerSettings {
  return {
    bannerMessage: String(raw.bannerMessage || '').slice(0, 2000),
    acceptAllLabel: String(raw.acceptAllLabel || 'Accept All').slice(0, 100),
    denyAllLabel: String(raw.denyAllLabel || 'Reject All').slice(0, 100),
    settingsLabel: String(raw.settingsLabel || 'Preferences').slice(0, 100),
    saveLabel: String(raw.saveLabel || 'Save Settings').slice(0, 100),
    consentLifetime: Math.max(
      0,
      Math.min(
        315360000,
        Math.round(
          Number.isFinite(Number(raw.consentLifetime)) ? Number(raw.consentLifetime) : 31536000
        )
      )
    ),
    categories: Array.isArray(raw.categories) && raw.categories.length > 0
      ? raw.categories.slice(0, 6).map((c) => String(c))
      : ['necessary'],
    bannerPosition: String(raw.bannerPosition || 'center').slice(0, 32),
    bannerStyle: String(raw.bannerStyle || 'side').slice(0, 32),
    bannerLayout: String(raw.bannerLayout || 'modal').slice(0, 32),
    borderStyle: String(raw.borderStyle || 'hairline').slice(0, 32),
    borderColor: String(raw.borderColor || '#d1d5db').slice(0, 32),
    borderWidth: Math.max(
      0,
      Math.min(8, Math.round(Number.isFinite(Number(raw.borderWidth)) ? Number(raw.borderWidth) : 1))
    ),
    bannerBgColor: String(raw.bannerBgColor || '#ffffff').slice(0, 32),
    bannerTextColor: String(raw.bannerTextColor || '#111827').slice(0, 32),
    buttonBgColor: String(raw.buttonBgColor || '#0f1115').slice(0, 32),
    buttonTextColor: String(raw.buttonTextColor || '#ffffff').slice(0, 32),
    linkColor: String(raw.linkColor || '#1d4ed8').slice(0, 32),
    activeColor: String(raw.activeColor || '#1d4ed8').slice(0, 32),
    overlayBgColor: String(raw.overlayBgColor || 'rgba(15, 17, 21, 0.5)').slice(0, 64),
    overlayBlur: Boolean(raw.overlayBlur),
    equalButtons: Boolean(raw.equalButtons),
    googleConsentMode: Boolean(raw.googleConsentMode),
    fontFamily: String(raw.fontFamily || 'DM Sans, sans-serif').slice(0, 100),
    fontSize: Math.max(
      12,
      Math.min(22, Math.round(Number.isFinite(Number(raw.fontSize)) ? Number(raw.fontSize) : 14))
    ),
    buttonBorderRadius: Math.max(
      0,
      Math.min(
        32,
        Math.round(
          Number.isFinite(Number(raw.buttonBorderRadius)) ? Number(raw.buttonBorderRadius) : 6
        )
      )
    ),
    bannerAnimation: String(raw.bannerAnimation || 'fade').slice(0, 32),
    animationSpeed: String(raw.animationSpeed || 'normal').slice(0, 20),
    forcedLang: String(raw.forcedLang || '').slice(0, 10),
    settingsTabLabel: String(raw.settingsTabLabel || 'Settings').slice(0, 100),
    cookiesTabLabel: String(raw.cookiesTabLabel || 'Cookies').slice(0, 100),
    policyTabLabel: String(raw.policyTabLabel || 'Policy').slice(0, 100),
    myDataTabLabel: String(raw.myDataTabLabel || 'Your Rights').slice(0, 100),
    cookiePolicyText: String(raw.cookiePolicyText || '').slice(0, 4000),
    cookieDescriptionText: String(raw.cookieDescriptionText || '').slice(0, 4000),
    privacyUrl: sanitizeSafeUrl(raw.privacyUrl, '/datenschutz'),
    imprintUrl: sanitizeSafeUrl(raw.imprintUrl, '/impressum'),
    showFloatButton: raw.showFloatButton !== undefined ? Boolean(raw.showFloatButton) : true,
    floatButtonPosition: String(raw.floatButtonPosition || 'bottom-left').slice(0, 32),
    floatButtonStyle: String(raw.floatButtonStyle || 'shield').slice(0, 32),
    floatButtonLabel: String(raw.floatButtonLabel || 'Cookie Settings').slice(0, 60),
    backendSyncEnabled: Boolean(raw.backendSyncEnabled),
    backendApiKey: String(raw.backendApiKey || '').slice(0, 128),
    backendEndpoint: String(raw.backendEndpoint || '/api').slice(0, 300),
    bannerLogoUrl: sanitizeSafeUrl(raw.bannerLogoUrl, ''),
    hideBranding: Boolean(raw.hideBranding),
    customCss: sanitizeCustomCss(raw.customCss),
    complianceFramework: (['gdpr', 'tdddg', 'revdsg', 'ccpa', 'lgpd'].includes(
      String(raw.complianceFramework || 'gdpr')
    )
      ? String(raw.complianceFramework)
      : 'gdpr'
    ).slice(0, 24),
    consentVersion: Math.max(
      1,
      Math.min(
        9999,
        Math.round(Number.isFinite(Number(raw.consentVersion)) ? Number(raw.consentVersion) : 1)
      )
    ),
    geoTargetingEnabled: Boolean(raw.geoTargetingEnabled),
    geoTargetingMode: (['all', 'eu-eea-ch', 'hide-non-eu', 'ccpa-optout'].includes(
      String(raw.geoTargetingMode || 'all')
    )
      ? String(raw.geoTargetingMode)
      : 'all'
    ).slice(0, 32),
    geoEndpoint: String(raw.geoEndpoint || '/api/location').slice(0, 300),
    cookieDomain: String(raw.cookieDomain || '').trim().slice(0, 253),
    crossDomainEnabled: Boolean(raw.crossDomainEnabled),
    crossDomainTargets: Array.isArray(raw.crossDomainTargets)
      ? raw.crossDomainTargets
          .map((d) => String(d || '').trim().slice(0, 253))
          .filter(Boolean)
          .slice(0, 10)
      : [],
    contentBlockerEnabled:
      raw.contentBlockerEnabled !== undefined ? Boolean(raw.contentBlockerEnabled) : true,
    contentBlockerServices: Array.isArray(raw.contentBlockerServices)
      ? raw.contentBlockerServices
          .map((s) => String(s || '').trim().slice(0, 60))
          .filter(Boolean)
          .slice(0, 12)
      : ['youtube', 'vimeo', 'google-maps', 'spotify'],
    contentBlockerTitle: String(
      raw.contentBlockerTitle || 'External media blocked for your privacy'
    ).slice(0, 140),
    contentBlockerText: String(
      raw.contentBlockerText ||
        'Loading this embedded content transfers data to third-party servers.'
    ).slice(0, 400),
    contentBlockerButtonLabel: String(
      raw.contentBlockerButtonLabel || 'Load Content & Consent'
    ).slice(0, 80),
    abTestEnabled: Boolean(raw.abTestEnabled),
    abTestName: String(raw.abTestName || 'Headline & CTA Contrast Test').slice(0, 80),
    abVariantBMessage: String(raw.abVariantBMessage || '').slice(0, 2000),
    abVariantBAcceptLabel: String(raw.abVariantBAcceptLabel || 'Allow Selected & All').slice(
      0,
      100
    ),
    abVariantBDenyLabel: String(raw.abVariantBDenyLabel || 'Essential Only').slice(0, 100),
    abVariantBButtonBg: String(raw.abVariantBButtonBg || '#1d4ed8').slice(0, 32),
    abVariantBButtonText: String(raw.abVariantBButtonText || '#ffffff').slice(0, 32),
    cookies: Array.isArray(raw.cookies)
      ? raw.cookies.slice(0, 30).map((c) => ({
          name: String(c.name || '').slice(0, 80),
          provider: String(c.provider || '').slice(0, 80),
          category: (['necessary', 'performance', 'functional', 'advertising'].includes(c.category)
            ? c.category
            : 'necessary') as CookieInventoryItem['category'],
          duration: String(c.duration || '').slice(0, 60),
          purpose: String(c.purpose || '').slice(0, 240),
        }))
      : [],
    translations: {
      de: sanitizeLocale(DEFAULT_BANNER_SETTINGS.translations.de, raw.translations?.de),
      en: sanitizeLocale(DEFAULT_BANNER_SETTINGS.translations.en, raw.translations?.en),
      fr: sanitizeLocale(DEFAULT_BANNER_SETTINGS.translations.fr, raw.translations?.fr),
    },
  };
}

export async function ensureUserProfiles(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const uid = user.uid;
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Studio User').slice(0, 100);
  const email = (user.email || '').slice(0, 254);

  const publicRef = doc(db, 'users', uid, 'public', 'profile');
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  try {
    const publicSnap = await getDoc(publicRef);
    if (!publicSnap.exists()) {
      await setDoc(publicRef, {
        uid,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/public/profile`);
  }

  try {
    const privateSnap = await getDoc(privateRef);
    if (!privateSnap.exists() && email.length >= 3) {
      await setDoc(privateRef, {
        uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/info`);
  }
}

export async function listUserBanners(uid: string): Promise<BannerProject[]> {
  const path = 'banners';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: data.ownerId,
        name: data.name,
        domain: data.domain || '',
        settings: {
          ...DEFAULT_BANNER_SETTINGS,
          ...(data.settings || {}),
          translations: {
            de: { ...DEFAULT_BANNER_SETTINGS.translations.de, ...(data.settings?.translations?.de || {}) },
            en: { ...DEFAULT_BANNER_SETTINGS.translations.en, ...(data.settings?.translations?.en || {}) },
            fr: { ...DEFAULT_BANNER_SETTINGS.translations.fr, ...(data.settings?.translations?.fr || {}) },
          },
        },
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createBannerConfig(
  uid: string,
  payload: { name: string; domain: string; settings: BannerSettings }
): Promise<BannerProject> {
  const safeId = `banner_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `banners/${safeId}`;
  const cleanName = (payload.name || '').trim().slice(0, 100) || 'Standard Banner';
  const cleanDomain = (payload.domain || '').trim().slice(0, 253);
  const cleanSettings = sanitizeSettingsForFirestore(payload.settings);

  try {
    await setDoc(doc(db, 'banners', safeId), {
      ownerId: uid,
      name: cleanName,
      domain: cleanDomain,
      settings: cleanSettings,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: safeId,
      ownerId: uid,
      name: cleanName,
      domain: cleanDomain,
      settings: cleanSettings,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateBannerConfig(
  bannerId: string,
  payload: { name: string; domain: string; settings: BannerSettings }
): Promise<void> {
  const path = `banners/${bannerId}`;
  const cleanName = (payload.name || '').trim().slice(0, 100) || 'Standard Banner';
  const cleanDomain = (payload.domain || '').trim().slice(0, 253);
  const cleanSettings = sanitizeSettingsForFirestore(payload.settings);

  try {
    await updateDoc(doc(db, 'banners', bannerId), {
      name: cleanName,
      domain: cleanDomain,
      settings: cleanSettings,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteBannerConfig(bannerId: string): Promise<void> {
  const path = `banners/${bannerId}`;
  try {
    await deleteDoc(doc(db, 'banners', bannerId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
