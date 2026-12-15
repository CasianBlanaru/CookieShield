'use client';

export interface ConsentAuditEntry {
  id: string;
  visitorId: string;
  action: 'accept_all' | 'deny' | 'update' | 'withdraw' | string;
  preferences: {
    necessary: boolean;
    performance: boolean;
    functional: boolean;
    advertising: boolean;
  };
  abVariant: 'A' | 'B';
  framework: string;
  consentVersion: number;
  country: string;
  lang: string;
  timestamp: string;
  source: 'preview' | 'backend';
}

const LOCAL_AUDIT_KEY = 'pixelcoda_shield_audit_logs_v1';

export function loadLocalAuditLogs(): ConsentAuditEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_AUDIT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendLocalAuditLog(
  entry: Omit<ConsentAuditEntry, 'id' | 'timestamp' | 'source'>
): ConsentAuditEntry[] {
  const nextEntry: ConsentAuditEntry = {
    ...entry,
    id: `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    source: 'preview',
  };
  const current = loadLocalAuditLogs();
  const updated = [nextEntry, ...current].slice(0, 200);
  try {
    localStorage.setItem(LOCAL_AUDIT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues
  }
  return updated;
}

export function clearLocalAuditLogs(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LOCAL_AUDIT_KEY);
  } catch {
    // Ignore
  }
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportAuditLogsCsv(entries: ConsentAuditEntry[]): string {
  const headers = [
    'ID',
    'Timestamp',
    'Visitor ID',
    'Action',
    'Necessary',
    'Performance',
    'Functional',
    'Advertising',
    'A/B Variant',
    'Framework',
    'Version',
    'Country',
    'Language',
    'Source',
  ];
  const rows = entries.map((e) =>
    [
      e.id,
      e.timestamp,
      e.visitorId,
      e.action,
      e.preferences?.necessary ?? true,
      e.preferences?.performance ?? false,
      e.preferences?.functional ?? false,
      e.preferences?.advertising ?? false,
      e.abVariant || 'A',
      e.framework || 'gdpr',
      e.consentVersion || 1,
      e.country || 'DE',
      e.lang || 'en',
      e.source || 'preview',
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function computeConsentStats(entries: ConsentAuditEntry[]) {
  const total = entries.length;
  const acceptAll = entries.filter((e) => e.action === 'accept_all').length;
  const deny = entries.filter((e) => e.action === 'deny').length;
  const custom = entries.filter((e) => e.action === 'update').length;
  const withdraw = entries.filter((e) => e.action === 'withdraw').length;

  const variantA = entries.filter((e) => (e.abVariant || 'A') === 'A');
  const variantB = entries.filter((e) => e.abVariant === 'B');
  const rate = (list: ConsentAuditEntry[]) =>
    list.length === 0
      ? 0
      : Math.round(
          (list.filter((e) => e.action === 'accept_all').length / list.length) * 100
        );

  return {
    total,
    acceptAll,
    deny,
    custom,
    withdraw,
    acceptRate: total === 0 ? 0 : Math.round((acceptAll / total) * 100),
    rejectRate: total === 0 ? 0 : Math.round((deny / total) * 100),
    customRate: total === 0 ? 0 : Math.round((custom / total) * 100),
    ab: {
      aCount: variantA.length,
      aAcceptRate: rate(variantA),
      bCount: variantB.length,
      bAcceptRate: rate(variantB),
    },
  };
}
