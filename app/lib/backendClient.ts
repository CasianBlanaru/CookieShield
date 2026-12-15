'use client';

import type { BannerSettings } from './bannerService';

export interface BackendHealthResult {
  ok: boolean;
  message: string;
}

export interface BackendConsentRecord {
  id?: string | number;
  api_key: string;
  visitor_id: string;
  action: 'accept_all' | 'deny' | 'update' | 'withdraw' | string;
  preferences?: Record<string, boolean>;
  config_version?: string;
  visitor_country?: string | null;
  visitor_region?: string | null;
  consent_timestamp?: string;
  url?: string | null;
}

function resolveApiBase(customEndpoint?: string): string {
  const cleaned = (customEndpoint || '/api').trim().replace(/\/+$/, '');
  if (!cleaned) return '/api';
  if (cleaned.startsWith('/')) return cleaned;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return cleaned;
    }
  } catch {
    return '/api';
  }
  return '/api';
}

export function buildBackendConfigPayload(
  apiKey: string,
  settings: BannerSettings,
  domain: string
) {
  const scripts: Array<{ name: string; category: string; provider: string; duration: string }> =
    (settings.cookies || []).map((c) => ({
      name: c.name,
      category: c.category,
      provider: c.provider,
      duration: c.duration,
    }));

  return {
    api_key: apiKey.trim(),
    version: '2.1.0',
    consent_type: 'opt-in',
    consent_lifetime: Number(settings.consentLifetime || 31536000),
    is_granular_policy: true,
    google_consent_mode_enabled: Boolean(settings.googleConsentMode),
    microsoft_consent_mode_enabled: Boolean(settings.googleConsentMode),
    bulk_consent: domain ? { primary_domain: domain } : {},
    categories: settings.categories || ['necessary', 'performance', 'functional', 'advertising'],
    scripts,
    translations: settings.translations,
  };
}

export async function checkBackendHealth(endpoint?: string): Promise<BackendHealthResult> {
  const base = resolveApiBase(endpoint);
  try {
    const res = await fetch(`${base}/test`, { method: 'GET', cache: 'no-store' });
    if (!res.ok) {
      return { ok: false, message: `HTTP ${res.status}` };
    }
    const data = await res.json();
    return { ok: true, message: data?.message || 'Connected' };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Backend unreachable',
    };
  }
}

export async function fetchBackendLocation(endpoint?: string): Promise<{
  country?: string;
  region?: string;
} | null> {
  const base = resolveApiBase(endpoint);
  try {
    const res = await fetch(`${base}/location`, { method: 'GET', cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function syncConfigToBackend(
  apiKey: string,
  settings: BannerSettings,
  domain: string,
  endpoint?: string
) {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('API key is required');
  }
  const base = resolveApiBase(endpoint);
  const res = await fetch(`${base}/prod/config`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(buildBackendConfigPayload(cleanKey, settings, domain)),
  });
  if (!res.ok) {
    throw new Error(`Backend responded with HTTP ${res.status}`);
  }
  return await res.json();
}

export async function fetchConfigFromBackend(apiKey: string, endpoint?: string) {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('API key is required');
  }
  const base = resolveApiBase(endpoint);
  const url = `${base}/prod/config.json?apiKey=${encodeURIComponent(cleanKey)}&v=2.1.0`;
  const res = await fetch(url, { method: 'GET', cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Backend responded with HTTP ${res.status}`);
  }
  return await res.json();
}

export async function fetchConsentsByApiKey(
  apiKey: string,
  endpoint?: string
): Promise<BackendConsentRecord[]> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('API key is required');
  }
  const base = resolveApiBase(endpoint);
  const res = await fetch(`${base}/admin/consents/api-key/${encodeURIComponent(cleanKey)}`, {
    method: 'GET',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Backend responded with HTTP ${res.status}`);
  }
  const json = await res.json();
  return Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
}
