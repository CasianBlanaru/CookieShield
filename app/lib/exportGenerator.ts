import type { BannerSettings } from './bannerService';
import { sanitizeCustomCss, sanitizeSafeUrl } from './bannerService';

function escapeJsString(str: string): string {
  return JSON.stringify(str);
}

export function buildExportConfig(settings: BannerSettings, domain: string) {
  return {
    version: '2.2.0',
    domain: domain || 'example.com',
    complianceFramework: settings.complianceFramework || 'gdpr',
    consentVersion: Number(settings.consentVersion || 1),
    cookieDomain: (settings.cookieDomain || '').trim(),
    layout: settings.bannerLayout,
    position: settings.bannerPosition,
    style: settings.bannerStyle,
    forcedLang: settings.forcedLang || 'auto',
    consentLifetime: settings.consentLifetime,
    categories: settings.categories,
    equalButtons: settings.equalButtons,
    googleConsentMode: settings.googleConsentMode,
    privacyUrl: sanitizeSafeUrl(settings.privacyUrl, '/datenschutz'),
    imprintUrl: sanitizeSafeUrl(settings.imprintUrl, '/impressum'),
    branding: {
      logoUrl: sanitizeSafeUrl(settings.bannerLogoUrl, ''),
      hideBranding: Boolean(settings.hideBranding),
    },
    geoTargeting: {
      enabled: Boolean(settings.geoTargetingEnabled),
      mode: settings.geoTargetingMode || 'all',
      endpoint: (settings.geoEndpoint || '/api/location').replace(/\/+$/, ''),
    },
    crossDomain: {
      enabled: Boolean(settings.crossDomainEnabled),
      targets: Array.isArray(settings.crossDomainTargets) ? settings.crossDomainTargets : [],
    },
    contentBlocker: {
      enabled: settings.contentBlockerEnabled !== undefined ? Boolean(settings.contentBlockerEnabled) : true,
      services: Array.isArray(settings.contentBlockerServices)
        ? settings.contentBlockerServices
        : ['youtube', 'vimeo', 'google-maps', 'spotify'],
      title: settings.contentBlockerTitle || 'External media blocked for your privacy',
      text:
        settings.contentBlockerText ||
        'Loading this embedded content transfers data to third-party servers.',
      buttonLabel: settings.contentBlockerButtonLabel || 'Load Content & Consent',
    },
    abTest: {
      enabled: Boolean(settings.abTestEnabled),
      name: settings.abTestName || 'Headline & CTA Contrast Test',
      variantB: {
        message: settings.abVariantBMessage || settings.bannerMessage,
        acceptAllLabel: settings.abVariantBAcceptLabel || settings.acceptAllLabel,
        denyAllLabel: settings.abVariantBDenyLabel || settings.denyAllLabel,
        buttonBg: settings.abVariantBButtonBg || settings.buttonBgColor,
        buttonText: settings.abVariantBButtonText || settings.buttonTextColor,
      },
    },
    floatButton: {
      enabled: settings.showFloatButton !== undefined ? Boolean(settings.showFloatButton) : true,
      position: settings.floatButtonPosition || 'bottom-left',
      style: settings.floatButtonStyle || 'shield',
      label: settings.floatButtonLabel || 'Cookie Settings',
    },
    backend: {
      enabled: Boolean(settings.backendSyncEnabled),
      endpoint: (settings.backendEndpoint || '/api').replace(/\/+$/, ''),
      apiKey: settings.backendApiKey || '',
    },
    theme: {
      bg: settings.bannerBgColor,
      text: settings.bannerTextColor,
      buttonBg: settings.buttonBgColor,
      buttonText: settings.buttonTextColor,
      link: settings.linkColor,
      accent: settings.activeColor,
      overlayBg: settings.overlayBgColor,
      overlayBlur: settings.overlayBlur,
      borderStyle: settings.borderStyle,
      borderColor: settings.borderColor || '#d1d5db',
      borderWidth: Number(settings.borderWidth ?? 1),
      radius: Number(settings.buttonBorderRadius),
      fontFamily: settings.fontFamily,
      fontSize: Number(settings.fontSize),
      animation: settings.bannerAnimation,
      animationSpeed: settings.animationSpeed,
      customCss: sanitizeCustomCss(settings.customCss),
    },
    cookies: settings.cookies,
    translations: settings.translations,
    texts: {
      bannerMessage: settings.bannerMessage,
      acceptAllLabel: settings.acceptAllLabel,
      denyAllLabel: settings.denyAllLabel,
      settingsLabel: settings.settingsLabel,
      saveLabel: settings.saveLabel,
      cookiePolicyText: settings.cookiePolicyText,
      cookieDescriptionText: settings.cookieDescriptionText,
    },
  };
}

/**
 * Generates a 100% self-contained, zero-dependency, BITV 2.0 / WCAG 2.1 AA+ compliant
 * JavaScript module with Shadow DOM, 2-Click Content Blocker, Geo-Targeting,
 * Consent Versioning, Subdomain/Cross-Domain Transfer, A/B Testing, and Consent Mode v2.
 */
export function generateStandaloneScript(settings: BannerSettings, domain: string): string {
  const cfgJson = JSON.stringify(buildExportConfig(settings, domain));
  return `/*!
 * PixelCoda Shield Standalone Runtime v2.2 (BITV 2.0 / WCAG 2.1 AA / GDPR / TDDDG / revDSG / CCPA)
 * Author: Casian Blanaru (PixelCoda Shield)
 * Zero external dependencies · Shadow DOM · 2-Click Content Blocker · Geo-Targeting · A/B Testing
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.__pixelCodaShieldInit) return;
  window.__pixelCodaShieldInit = true;

  var CONFIG = ${cfgJson};
  var STORAGE_KEY = 'pixelcoda_shield_consent_v2';
  var AB_KEY = 'pixelcoda_shield_ab_variant';
  var EU_EEA_CH = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','CH','GB'];

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url, fallback) {
    var s = String(url || '').trim();
    if (!s) return fallback || '';
    if (s.charAt(0) === '/') return s;
    if (/^https?:\\/\\//i.test(s)) return s;
    return fallback || '';
  }

  function getAbVariant() {
    if (!CONFIG.abTest || !CONFIG.abTest.enabled) return 'A';
    try {
      var saved = localStorage.getItem(AB_KEY);
      if (saved === 'A' || saved === 'B') return saved;
      var assigned = Math.random() < 0.5 ? 'A' : 'B';
      localStorage.setItem(AB_KEY, assigned);
      return assigned;
    } catch (e) {
      return 'A';
    }
  }

  var ACTIVE_VARIANT = getAbVariant();

  function importCrossDomainConsent() {
    if (!CONFIG.crossDomain || !CONFIG.crossDomain.enabled) return null;
    try {
      var hash = window.location.hash || '';
      var match = hash.match(/cs_consent=([^&]+)/);
      if (!match) return null;
      var decoded = JSON.parse(decodeURIComponent(match[1]));
      if (decoded && decoded.consentVersion === CONFIG.consentVersion && (!decoded.expiresAt || Date.now() < decoded.expiresAt)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(decoded));
        return decoded;
      }
    } catch (e) {}
    return null;
  }

  function getSavedConsent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return importCrossDomainConsent();
      var parsed = JSON.parse(raw);
      if (!parsed) return null;
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      if (Number(parsed.consentVersion || 1) !== Number(CONFIG.consentVersion || 1)) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function updateGoogleConsent(choices) {
    if (!CONFIG.googleConsentMode || typeof window.gtag !== 'function') return;
    window.gtag('consent', 'update', {
      analytics_storage: choices.performance ? 'granted' : 'denied',
      functionality_storage: choices.functional ? 'granted' : 'denied',
      ad_storage: choices.advertising ? 'granted' : 'denied',
      ad_user_data: choices.advertising ? 'granted' : 'denied',
      ad_personalization: choices.advertising ? 'granted' : 'denied'
    });
  }

  function activateDeferredScripts(choices) {
    var nodes = document.querySelectorAll('script[type="text/plain"][data-cookiecategory]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var cat = el.getAttribute('data-cookiecategory');
      if (cat === 'necessary' || choices[cat]) {
        var s = document.createElement('script');
        if (el.src) s.src = el.src;
        if (el.textContent) s.textContent = el.textContent;
        if (el.async) s.async = true;
        if (el.defer) s.defer = true;
        el.parentNode && el.parentNode.replaceChild(s, el);
      }
    }
  }

  function processContentBlockers(choices) {
    var cb = CONFIG.contentBlocker || {};
    if (cb.enabled === false) return;
    var iframes = document.querySelectorAll('iframe[data-cookiecategory][data-src]');
    for (var i = 0; i < iframes.length; i++) {
      var frame = iframes[i];
      var cat = frame.getAttribute('data-cookiecategory') || 'functional';
      var targetSrc = safeUrl(frame.getAttribute('data-src'), '');
      if (!targetSrc) continue;
      if (cat === 'necessary' || (choices && choices[cat])) {
        if (!frame.src) frame.src = targetSrc;
        frame.style.display = '';
        var ph = frame.previousElementSibling;
        if (ph && ph.classList && ph.classList.contains('cs-embed-placeholder')) {
          ph.remove();
        }
      } else if (!frame.previousElementSibling || !frame.previousElementSibling.classList.contains('cs-embed-placeholder')) {
        frame.style.display = 'none';
        var box = document.createElement('div');
        box.className = 'cs-embed-placeholder';
        var th = CONFIG.theme || {};
        box.style.cssText = 'border:1px solid rgba(15,17,21,0.16);border-radius:' + (th.radius || 8) + 'px;padding:24px;text-align:center;background:' + (th.bg || '#ffffff') + ';color:' + (th.text || '#111827') + ';font-family:' + (th.fontFamily || 'system-ui,sans-serif') + ';margin:12px 0;';
        var serviceLabel = frame.getAttribute('data-service') || 'External Media';
        box.innerHTML =
          '<p style="margin:0 0 6px;font-weight:700;font-size:15px;">' + esc(cb.title || 'External media blocked') + ' (' + esc(serviceLabel) + ')</p>' +
          '<p style="margin:0 0 14px;font-size:13px;opacity:0.8;">' + esc(cb.text || '') + '</p>' +
          '<button type="button" class="cs-unblock-btn" style="min-height:42px;padding:8px 16px;border-radius:' + (th.radius || 6) + 'px;border:0;background:' + (th.buttonBg || '#0f1115') + ';color:' + (th.buttonText || '#ffffff') + ';font-weight:600;font-size:13px;cursor:pointer;">' + esc(cb.buttonLabel || 'Load Content & Consent') + '</button>';
        frame.parentNode && frame.parentNode.insertBefore(box, frame);
        (function (categoryName, buttonEl) {
          buttonEl.addEventListener('click', function () {
            var next = Object.assign({}, currentChoices);
            next[categoryName] = true;
            currentChoices = next;
            saveConsent(next, 'update');
          });
        })(cat, box.querySelector('.cs-unblock-btn'));
      }
    }
  }

  function getVisitorId() {
    try {
      var vid = localStorage.getItem('pixelcoda_shield_visitor_id');
      if (vid) return vid;
      vid = 'v-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      localStorage.setItem('pixelcoda_shield_visitor_id', vid);
      return vid;
    } catch (e) {
      return 'v-' + Date.now().toString(36);
    }
  }

  function syncBackendConsent(payload, actionName) {
    var b = CONFIG.backend;
    if (!b || !b.enabled || !b.apiKey) return;
    var base = (b.endpoint || '/api').replace(/\\/+$/, '');
    try {
      fetch(base + '/prod/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          api_key: b.apiKey,
          visitor_id: getVisitorId(),
          preferences: {
            necessary: true,
            performance: !!payload.performance,
            functional: !!payload.functional,
            advertising: !!payload.advertising
          },
          action: actionName || 'update',
          ab_variant: ACTIVE_VARIANT,
          config_version: CONFIG.version || '2.2.0',
          consent_version: Number(CONFIG.consentVersion || 1),
          consent_policy: String(CONFIG.complianceFramework || 'GDPR').toUpperCase(),
          url: window.location.href
        }),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  function saveConsent(choices, actionName) {
    var payload = {
      necessary: true,
      performance: !!choices.performance,
      functional: !!choices.functional,
      advertising: !!choices.advertising,
      abVariant: ACTIVE_VARIANT,
      consentVersion: Number(CONFIG.consentVersion || 1),
      framework: CONFIG.complianceFramework || 'gdpr',
      timestamp: new Date().toISOString(),
      expiresAt: Date.now() + (Number(CONFIG.consentLifetime || 31536000) * 1000)
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      var domainAttr = CONFIG.cookieDomain ? '; domain=' + CONFIG.cookieDomain : '';
      document.cookie = 'cookie_consent=' + encodeURIComponent(JSON.stringify({
        n: 1,
        p: payload.performance ? 1 : 0,
        f: payload.functional ? 1 : 0,
        a: payload.advertising ? 1 : 0,
        v: payload.consentVersion
      })) + '; path=/' + domainAttr + '; max-age=' + (CONFIG.consentLifetime || 31536000) + '; SameSite=Lax';
    } catch (e) {}
    updateGoogleConsent(payload);
    activateDeferredScripts(payload);
    processContentBlockers(payload);
    syncBackendConsent(payload, actionName);
    window.dispatchEvent(new CustomEvent('pixelcodashield:consent', { detail: payload }));
    return payload;
  }

  function resolveLang() {
    if (CONFIG.forcedLang && CONFIG.forcedLang !== 'auto' && CONFIG.translations[CONFIG.forcedLang]) {
      return CONFIG.forcedLang;
    }
    var nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return CONFIG.translations[nav] ? nav : 'en';
  }

  var existing = getSavedConsent();
  if (CONFIG.googleConsentMode && typeof window.gtag === 'function' && !existing) {
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      functionality_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      wait_for_update: 500
    });
  }
  if (existing) {
    updateGoogleConsent(existing);
    activateDeferredScripts(existing);
  }

  var host = null;
  var floatHost = null;
  var shadow = null;
  var lastFocused = null;
  var currentChoices = existing || { necessary: true, performance: false, functional: false, advertising: false };

  function removeFloatButton() {
    if (floatHost) {
      floatHost.remove();
      floatHost = null;
    }
  }

  function mountFloatButton() {
    var fb = CONFIG.floatButton || {};
    if (fb.enabled === false) return;
    removeFloatButton();

    floatHost = document.createElement('div');
    floatHost.id = 'pixelcoda-shield-float-root';
    var fShadow = floatHost.attachShadow({ mode: 'open' });
    var th = CONFIG.theme || {};
    var isRight = fb.position === 'bottom-right';
    var styleMode = fb.style || 'shield';
    var label = esc(fb.label || 'Cookie Settings');
    var posCss = isRight ? 'right:18px;bottom:18px;' : 'left:18px;bottom:18px;';

    var btnBg = styleMode === 'minimal' ? (th.bg || '#ffffff') : (th.buttonBg || '#0f1115');
    var btnColor = styleMode === 'minimal' ? (th.text || '#0f1115') : (th.buttonText || '#ffffff');
    var btnBorder = styleMode === 'minimal' ? '1px solid rgba(15,17,21,0.2)' : '1px solid rgba(255,255,255,0.16)';
    var shapeCss = styleMode === 'shield'
      ? 'width:48px;height:48px;border-radius:999px;padding:0;'
      : styleMode === 'pill'
        ? 'min-height:44px;border-radius:999px;padding:0 16px;'
        : 'min-height:44px;border-radius:' + (th.radius || 8) + 'px;padding:0 14px;';

    var shieldSvg =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 2.5L4.5 5.8V11.4C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.4V5.8L12 2.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M9.5 12L11.2 13.7L14.8 10.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';

    fShadow.innerHTML =
      '<style>' +
      ':host{all:initial;font-family:' + (th.fontFamily || 'system-ui,sans-serif') + ';}' +
      '.cs-fab{position:fixed;z-index:2147483639;' + posCss + shapeCss +
      'display:inline-flex;align-items:center;justify-content:center;gap:8px;' +
      'background:' + btnBg + ';color:' + btnColor + ';border:' + btnBorder + ';' +
      'font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 10px 28px -6px rgba(15,17,21,0.28);' +
      'transition:transform 180ms cubic-bezier(0.16,1,0.3,1),opacity 180ms ease;}' +
      '.cs-fab:hover{transform:translateY(-2px);}' +
      '.cs-fab:focus-visible{outline:2px solid ' + (th.accent || '#1d4ed8') + ';outline-offset:3px;}' +
      '@media(prefers-reduced-motion:reduce){.cs-fab{transition:none;}}' +
      '</style>' +
      '<button type="button" class="cs-fab" id="cs-reopen-btn" aria-label="' + label + '" title="' + label + '">' +
      shieldSvg +
      (styleMode === 'shield' ? '' : '<span>' + label + '</span>') +
      '</button>';

    document.body.appendChild(floatHost);
    var btn = fShadow.getElementById('cs-reopen-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        mountBanner(true);
      });
    }
  }

  function mountBanner(openDetailed) {
    removeFloatButton();
    if (host) host.remove();
    lastFocused = document.activeElement;
    host = document.createElement('div');
    host.id = 'pixelcoda-shield-root';
    shadow = host.attachShadow({ mode: 'open' });

    var lang = resolveLang();
    var tr = CONFIG.translations[lang] || CONFIG.translations.en;
    var isVariantB = ACTIVE_VARIANT === 'B' && CONFIG.abTest && CONFIG.abTest.enabled;
    var variantB = (CONFIG.abTest && CONFIG.abTest.variantB) || {};
    var th = CONFIG.theme || {};
    var activeBtnBg = isVariantB && variantB.buttonBg ? variantB.buttonBg : th.buttonBg;
    var activeBtnText = isVariantB && variantB.buttonText ? variantB.buttonText : th.buttonText;
    var bannerCopy = isVariantB && variantB.message ? variantB.message : tr.bannerMessage;
    var acceptCopy = isVariantB && variantB.acceptAllLabel ? variantB.acceptAllLabel : tr.acceptAllLabel;
    var denyCopy = isVariantB && variantB.denyAllLabel ? variantB.denyAllLabel : tr.denyAllLabel;

    var requiredTag = lang === 'de' ? ' (Erforderlich)' : lang === 'fr' ? ' (Requis)' : ' (Required)';
    var privacyLabel = lang === 'de' ? 'Datenschutz' : lang === 'fr' ? 'Confidentialité' : 'Privacy Policy';
    var imprintLabel = lang === 'de' ? 'Impressum' : lang === 'fr' ? 'Mentions légales' : 'Imprint';
    var pos = CONFIG.position || 'center';
    var alignCss = pos === 'left' || pos === 'bottom-left' ? 'justify-content:flex-start;align-items:flex-end;'
      : pos === 'right' || pos === 'bottom-right' ? 'justify-content:flex-end;align-items:flex-end;'
      : pos === 'bottom-center' || pos === 'bottom-bar' ? 'justify-content:center;align-items:flex-end;'
      : pos === 'top-bar' ? 'justify-content:center;align-items:flex-start;'
      : 'justify-content:center;align-items:center;';
    var maxW = CONFIG.layout === 'bar' ? '960px' : CONFIG.layout === 'floating-card' ? '390px' : '460px';
    var logoUrl = CONFIG.branding ? safeUrl(CONFIG.branding.logoUrl, '') : '';
    var hideBranding = CONFIG.branding && CONFIG.branding.hideBranding;
    var customCss = String(th.customCss || '').replace(/<\\/style/gi, '');
    var borderW = th.borderWidth !== undefined ? Number(th.borderWidth) : (th.borderStyle === 'high-contrast' ? 2 : 1);
    var borderC = th.borderColor || (th.borderStyle === 'high-contrast' ? th.text : 'rgba(15,17,21,0.14)');

    shadow.innerHTML =
      '<style>' +
      ':host{all:initial;font-family:' + th.fontFamily + ';font-size:' + th.fontSize + 'px;}' +
      '.cs-backdrop{position:fixed;inset:0;z-index:2147483640;display:flex;padding:16px;' + alignCss +
      'background:' + (openDetailed ? th.overlayBg : 'rgba(15,17,21,0.32)') + ';' +
      (th.overlayBlur ? 'backdrop-filter:blur(4px);' : '') + '}' +
      '.cs-dialog{width:100%;max-width:' + maxW + ';background:' + th.bg + ';color:' + th.text + ';' +
      'border-radius:12px;border:' + borderW + 'px solid ' + borderC + ';box-shadow:' + (th.borderStyle === 'high-contrast' ? 'none' : '0 24px 50px -12px rgba(0,0,0,0.3)') + ';overflow:hidden;}' +
      '.cs-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid rgba(15,17,21,0.08);}' +
      '.cs-title{margin:0;font-size:1.05em;font-weight:700;line-height:1.3;}' +
      '.cs-logo{max-height:26px;width:auto;object-fit:contain;}' +
      '.cs-body{padding:18px 20px;line-height:1.55;}' +
      '.cs-cats{display:grid;gap:10px;margin:14px 0;padding:12px 0;border-top:1px solid rgba(15,17,21,0.08);border-bottom:1px solid rgba(15,17,21,0.08);}' +
      '.cs-cat{display:flex;justify-content:space-between;align-items:center;gap:12px;}' +
      '.cs-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;}' +
      '.cs-btn{flex:1;min-height:44px;padding:10px 14px;border-radius:' + th.radius + 'px;font-size:0.9em;font-weight:600;cursor:pointer;border:1px solid transparent;}' +
      '.cs-btn:focus-visible,.cs-switch:focus-visible,.cs-link:focus-visible{outline:2px solid ' + th.accent + ';outline-offset:2px;}' +
      '.cs-btn-primary{background:' + activeBtnBg + ';color:' + activeBtnText + ';}' +
      '.cs-btn-reject{background:' + (CONFIG.equalButtons ? activeBtnBg : '#18181b') + ';color:' + (CONFIG.equalButtons ? activeBtnText : '#ffffff') + ';}' +
      '.cs-btn-outline{background:transparent;color:' + th.accent + ';border-color:' + th.accent + ';}' +
      '.cs-switch{width:42px;height:24px;border-radius:999px;border:0;position:relative;cursor:pointer;background:rgba(15,17,21,0.2);}' +
      '.cs-switch[aria-checked="true"]{background:' + th.accent + ';}' +
      '.cs-switch::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform 160ms ease;}' +
      '.cs-switch[aria-checked="true"]::after{transform:translateX(18px);}' +
      '.cs-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:0.82em;margin-top:12px;}' +
      '.cs-links{display:flex;gap:12px;}' +
      '.cs-link{color:' + th.link + ';text-decoration:underline;}' +
      '.cs-brand{opacity:0.55;font-size:0.9em;}' +
      '@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;}}' +
      customCss +
      '</style>' +
      '<div class="cs-backdrop">' +
        '<div class="cs-dialog" role="dialog" aria-modal="true" aria-labelledby="cs-title" aria-describedby="cs-desc">' +
          '<div class="cs-head">' +
            '<h2 id="cs-title" class="cs-title">' + esc(tr.weUseCookies) + '</h2>' +
            (logoUrl ? '<img class="cs-logo" src="' + esc(logoUrl) + '" alt="Brand Logo" />' : '') +
          '</div>' +
          '<div class="cs-body">' +
            '<p id="cs-desc" style="margin:0;">' + esc(bannerCopy) + '</p>' +
            '<div class="cs-cats">' +
              CONFIG.categories.map(function (cat) {
                var locked = cat === 'necessary';
                var label = esc(tr[cat] || cat);
                var checked = locked || !!currentChoices[cat];
                return '<div class="cs-cat"><span>' + label + (locked ? requiredTag : '') + '</span>' +
                  '<button type="button" role="switch" class="cs-switch" data-cat="' + esc(cat) + '" aria-checked="' + checked + '"' + (locked ? ' disabled aria-disabled="true"' : '') + ' aria-label="' + label + '"></button></div>';
              }).join('') +
            '</div>' +
            '<div class="cs-actions">' +
              '<button type="button" class="cs-btn cs-btn-outline" id="cs-save">' + esc(tr.saveLabel) + '</button>' +
              '<button type="button" class="cs-btn cs-btn-reject" id="cs-reject">' + esc(denyCopy) + '</button>' +
              '<button type="button" class="cs-btn cs-btn-primary" id="cs-accept">' + esc(acceptCopy) + '</button>' +
            '</div>' +
            '<div class="cs-foot">' +
              '<div class="cs-links">' +
                '<a class="cs-link" href="' + esc(safeUrl(CONFIG.privacyUrl, '/datenschutz')) + '">' + privacyLabel + '</a>' +
                '<a class="cs-link" href="' + esc(safeUrl(CONFIG.imprintUrl, '/impressum')) + '">' + imprintLabel + '</a>' +
              '</div>' +
              (hideBranding ? '' : '<span class="cs-brand">PixelCoda Shield</span>') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(host);

    var switches = shadow.querySelectorAll('.cs-switch');
    for (var j = 0; j < switches.length; j++) {
      switches[j].addEventListener('click', function () {
        var c = this.getAttribute('data-cat');
        if (c === 'necessary') return;
        currentChoices[c] = !currentChoices[c];
        this.setAttribute('aria-checked', String(!!currentChoices[c]));
      });
    }

    function close() {
      if (host) { host.remove(); host = null; }
      mountFloatButton();
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    shadow.getElementById('cs-accept').addEventListener('click', function () {
      saveConsent({ necessary: true, performance: true, functional: true, advertising: true }, 'accept_all');
      close();
    });
    shadow.getElementById('cs-reject').addEventListener('click', function () {
      saveConsent({ necessary: true, performance: false, functional: false, advertising: false }, 'deny');
      close();
    });
    shadow.getElementById('cs-save').addEventListener('click', function () {
      saveConsent(currentChoices, 'update');
      close();
    });

    shadow.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') close();
    });

    var firstBtn = shadow.getElementById('cs-accept');
    if (firstBtn) firstBtn.focus();
  }

  window.PixelCodaShield = {
    openPreferences: function () { mountBanner(true); },
    getConsent: getSavedConsent,
    getAbVariant: function () { return ACTIVE_VARIANT; },
    hasConsent: function (cat) {
      if (cat === 'necessary') return true;
      var c = getSavedConsent();
      return !!(c && c[cat]);
    },
    getCrossDomainUrl: function (targetUrl) {
      var c = getSavedConsent();
      if (!c) return targetUrl;
      var token = encodeURIComponent(JSON.stringify(c));
      return targetUrl.split('#')[0] + '#cs_consent=' + token;
    },
    resetConsent: function () {
      var prev = getSavedConsent();
      if (prev) syncBackendConsent(prev, 'withdraw');
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      mountBanner(false);
    },
    eraseBackendConsent: function () {
      var b = CONFIG.backend;
      if (!b || !b.enabled || !b.apiKey) return Promise.resolve(false);
      var base = (b.endpoint || '/api').replace(/\\/+$/, '');
      return fetch(base + '/prod/consent/' + encodeURIComponent(getVisitorId()) + '?apiKey=' + encodeURIComponent(b.apiKey), {
        method: 'DELETE'
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
    }
  };

  function boot() {
    processContentBlockers(existing);
    if (existing) {
      mountFloatButton();
      return;
    }
    var geo = CONFIG.geoTargeting || {};
    if (geo.enabled && geo.mode === 'hide-non-eu' && geo.endpoint) {
      fetch(geo.endpoint, { method: 'GET', cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (loc) {
          var cc = loc && loc.country ? String(loc.country).toUpperCase() : '';
          if (cc && EU_EEA_CH.indexOf(cc) === -1) {
            var autoAllow = { necessary: true, performance: true, functional: true, advertising: true };
            updateGoogleConsent(autoAllow);
            activateDeferredScripts(autoAllow);
            processContentBlockers(autoAllow);
            return;
          }
          mountBanner(false);
        })
        .catch(function () { mountBanner(false); });
      return;
    }
    mountBanner(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
`;
}

export function generateHtmlHeadSnippet(settings: BannerSettings, domain: string): string {
  const cfg = JSON.stringify(buildExportConfig(settings, domain), null, 2);
  return `<!-- 1. Save pixelcoda-shield.js in /public/pixelcoda-shield.js (non-blocking defer for 100% Lighthouse Performance) -->
<script>
  window.PixelCodaShieldConfig = ${cfg};
</script>
<script src="/pixelcoda-shield.js" defer></script>

<!-- 2. Gate third-party scripts until consent is granted -->
<!--
<script type="text/plain" data-cookiecategory="performance">
  console.log('Analytics activated only after user consent');
</script>
-->

<!-- 3. Optional 2-Click Content Blocker for YouTube / Google Maps / Vimeo -->
<!--
<iframe
  data-cookiecategory="functional"
  data-service="YouTube"
  data-src="https://www.youtube-nocookie.com/embed/VIDEO_ID"
  width="560"
  height="315"
  title="Embedded Video"
  allowfullscreen>
</iframe>
-->`;
}

export function generateGtmTemplateExport(settings: BannerSettings, domain: string): string {
  const cfg = buildExportConfig(settings, domain);
  return JSON.stringify(
    {
      exportFormatVersion: 2,
      containerVersion: {
        name: `PixelCoda Shield (${domain || 'example.com'})`,
        tag: [
          {
            name: 'PixelCoda Shield — Consent Banner & Mode v2',
            type: 'html',
            parameter: [
              {
                type: 'TEMPLATE',
                key: 'html',
                value: `<script>\nwindow.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('consent', 'default', {\n  'ad_storage': 'denied',\n  'ad_user_data': 'denied',\n  'ad_personalization': 'denied',\n  'analytics_storage': 'denied',\n  'functionality_storage': 'denied',\n  'wait_for_update': 500\n});\nwindow.PixelCodaShieldConfig = ${JSON.stringify(cfg)};\n</script>\n<script src="/pixelcoda-shield.js" defer></script>`,
              },
              { type: 'BOOLEAN', key: 'supportDocumentWrite', value: 'false' },
            ],
            firingTriggerId: ['2147479553'],
            tagFiringOption: 'ONCE_PER_PAGE',
          },
        ],
        trigger: [
          {
            triggerId: '2147479553',
            name: 'Consent Initialization - All Pages',
            type: 'CONSENT_INIT',
          },
        ],
      },
    },
    null,
    2
  );
}

export function generateWordPressPluginExport(settings: BannerSettings, domain: string): string {
  const cfg = JSON.stringify(buildExportConfig(settings, domain));
  return `<?php
/**
 * Plugin Name: PixelCoda Shield Consent (${domain || 'Site'})
 * Description: BITV 2.0, GDPR & TDDDG compliant Cookie Consent Banner with 2-Click Content Blocker and Consent Mode v2.
 * Version: 2.2.0
 * Author: Casian Blanaru · PixelCoda Shield
 * License: MIT
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

add_action( 'wp_head', function() {
    $config_json = ${JSON.stringify(cfg)};
    echo '<script>window.PixelCodaShieldConfig = ' . $config_json . ';</script>' . "\\n";
}, 1 );

add_action( 'wp_enqueue_scripts', function() {
    wp_enqueue_script(
        'pixelcoda-shield',
        plugin_dir_url( __FILE__ ) . 'pixelcoda-shield.js',
        array(),
        '2.2.0',
        array( 'strategy' => 'defer', 'in_footer' => false )
    );
} );
`;
}

export function generateReactComponentExport(
  settings: BannerSettings,
  domain: string,
  exportLang: 'en' | 'de' | 'fr' = 'en'
): string {
  const tr = settings.translations[exportLang] || settings.translations.en;
  return `'use client';

import { useEffect, useState } from 'react';

// Generated by PixelCoda Shield Studio for ${domain || 'your-domain.com'}
// 100% BITV 2.0 / WCAG 2.1 AA compliant Consent Banner + Floating Reopen Button
const BANNER_CONFIG = ${escapeJsString(JSON.stringify({
    lifetime: settings.consentLifetime,
    consentVersion: Number(settings.consentVersion || 1),
    framework: settings.complianceFramework || 'gdpr',
    categories: settings.categories,
    bg: settings.bannerBgColor,
    text: settings.bannerTextColor,
    buttonBg: settings.buttonBgColor,
    buttonText: settings.buttonTextColor,
    accent: settings.activeColor,
    borderColor: settings.borderColor || '#d1d5db',
    borderWidth: Number(settings.borderWidth ?? 1),
    radius: settings.buttonBorderRadius,
    equalButtons: settings.equalButtons,
    showFloatButton: settings.showFloatButton ?? true,
    floatButtonPosition: settings.floatButtonPosition || 'bottom-left',
    floatButtonStyle: settings.floatButtonStyle || 'shield',
    floatButtonLabel: settings.floatButtonLabel || 'Cookie Settings',
    backendSyncEnabled: Boolean(settings.backendSyncEnabled),
    backendApiKey: settings.backendApiKey || '',
    backendEndpoint: (settings.backendEndpoint || '/api').replace(/\/+$/, ''),
    headline: tr.weUseCookies,
    message: tr.bannerMessage,
    acceptAll: tr.acceptAllLabel,
    rejectAll: tr.denyAllLabel,
    save: tr.saveLabel,
  }))};

export default function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [choices, setChoices] = useState({
    necessary: true,
    performance: false,
    functional: false,
    advertising: false,
  });

  const cfg = JSON.parse(BANNER_CONFIG);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('pixelcoda_shield_consent_v2');
      if (!raw) {
        setOpen(true);
        return;
      }
      const parsed = JSON.parse(raw);
      if (Number(parsed?.consentVersion || 1) !== Number(cfg.consentVersion || 1)) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, [cfg.consentVersion]);

  const persist = (next: typeof choices, action: 'accept_all' | 'deny' | 'update' = 'update') => {
    localStorage.setItem(
      'pixelcoda_shield_consent_v2',
      JSON.stringify({
        ...next,
        consentVersion: cfg.consentVersion,
        framework: cfg.framework,
        timestamp: new Date().toISOString(),
      })
    );
    if (cfg.backendSyncEnabled && cfg.backendApiKey) {
      let visitorId = localStorage.getItem('pixelcoda_shield_visitor_id');
      if (!visitorId) {
        visitorId = 'v-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        localStorage.setItem('pixelcoda_shield_visitor_id', visitorId);
      }
      fetch(\`\${cfg.backendEndpoint}/prod/consent\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: cfg.backendApiKey,
          visitor_id: visitorId,
          preferences: next,
          action,
          consent_version: cfg.consentVersion,
          config_version: '2.2.0',
          consent_policy: String(cfg.framework || 'GDPR').toUpperCase(),
          url: window.location.href,
        }),
        keepalive: true,
      }).catch(() => {});
    }
    setOpen(false);
  };

  if (!open) {
    if (!cfg.showFloatButton) return null;
    const isRight = cfg.floatButtonPosition === 'bottom-right';
    const isMinimal = cfg.floatButtonStyle === 'minimal';
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={cfg.floatButtonLabel}
        title={cfg.floatButtonLabel}
        className={\`fixed bottom-5 z-40 inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 shadow-lg transition-transform hover:-translate-y-0.5 \${
          isRight ? 'right-5' : 'left-5'
        } \${cfg.floatButtonStyle === 'shield' ? 'h-12 w-12 rounded-full' : 'rounded-full px-4 text-xs font-semibold'}\`}
        style={{
          backgroundColor: isMinimal ? cfg.bg : cfg.buttonBg,
          color: isMinimal ? cfg.text : cfg.buttonText,
          border: isMinimal ? '1px solid rgba(15,17,21,0.2)' : '1px solid rgba(255,255,255,0.16)',
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5L4.5 5.8V11.4C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.4V5.8L12 2.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 12L11.2 13.7L14.8 10.1"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {cfg.floatButtonStyle !== 'shield' && <span>{cfg.floatButtonLabel}</span>}
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs-dialog-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 backdrop-blur-xs sm:items-center"
    >
      <div
        className="w-full max-w-md rounded-xl p-6 shadow-2xl"
        style={{
          backgroundColor: cfg.bg,
          color: cfg.text,
          borderStyle: 'solid',
          borderWidth: \`\${cfg.borderWidth ?? 1}px\`,
          borderColor: cfg.borderColor || '#d1d5db',
        }}
      >
        <h2 id="cs-dialog-title" className="text-base font-bold">
          {cfg.headline}
        </h2>
        <p className="mt-2 text-sm leading-relaxed opacity-85">{cfg.message}</p>

        <div className="my-4 divide-y divide-black/10 border-y border-black/10">
          {(cfg.categories as string[]).map((cat) => {
            const locked = cat === 'necessary';
            const checked = locked || choices[cat as keyof typeof choices];
            return (
              <div key={cat} className="flex items-center justify-between py-2.5 text-sm">
                <span className="capitalize">{cat}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  disabled={locked}
                  onClick={() =>
                    setChoices((prev) => ({
                      ...prev,
                      [cat]: !prev[cat as keyof typeof prev],
                    }))
                  }
                  className="h-6 w-11 rounded-full p-0.5 transition-colors"
                  style={{ backgroundColor: checked ? cfg.accent : '#cbd5e1' }}
                >
                  <span
                    className={\`block h-5 w-5 rounded-full bg-white transition-transform \${
                      checked ? 'translate-x-5' : 'translate-x-0'
                    }\`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => persist(choices, 'update')}
            className="min-h-[44px] flex-1 border px-4 py-2 text-xs font-semibold"
            style={{ borderColor: cfg.accent, color: cfg.accent, borderRadius: cfg.radius }}
          >
            {cfg.save}
          </button>
          <button
            type="button"
            onClick={() =>
              persist({ necessary: true, performance: false, functional: false, advertising: false }, 'deny')
            }
            className="min-h-[44px] flex-1 px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: cfg.equalButtons ? cfg.buttonBg : '#18181b',
              color: cfg.equalButtons ? cfg.buttonText : '#ffffff',
              borderRadius: cfg.radius,
            }}
          >
            {cfg.rejectAll}
          </button>
          <button
            type="button"
            onClick={() =>
              persist({ necessary: true, performance: true, functional: true, advertising: true }, 'accept_all')
            }
            className="min-h-[44px] flex-1 px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: cfg.buttonBg,
              color: cfg.buttonText,
              borderRadius: cfg.radius,
            }}
          >
            {cfg.acceptAll}
          </button>
        </div>
      </div>
    </div>
  );
}
`;
}
