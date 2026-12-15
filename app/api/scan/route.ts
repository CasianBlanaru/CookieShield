import { NextResponse } from 'next/server';
import dns from 'node:dns/promises';
import net from 'node:net';
import { SERVICE_CATALOG } from '../../lib/cookieCatalog';
import type { CookieInventoryItem } from '../../lib/bannerService';

const MAX_BODY_BYTES = 1_500_000;
const REQUEST_TIMEOUT_MS = 8_000;

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.toLowerCase().trim();
  if (normalized.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(normalized.slice(7));
  }
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    if (normalized.startsWith('fe80') || normalized.startsWith('ff')) return true;
    return false;
  }
  return true;
}

async function assertPublicTargetUrl(rawUrl: string): Promise<URL> {
  const trimmed = rawUrl.trim();
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withProto);
  } catch {
    throw new Error('INVALID_URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('UNSUPPORTED_PROTOCOL');
  }
  if (parsed.username || parsed.password) {
    throw new Error('CREDENTIALS_NOT_ALLOWED');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    throw new Error('BLOCKED_HOST');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('BLOCKED_IP');
    }
    return parsed;
  }

  const records = await dns.lookup(host, { all: true, verbatim: true });
  if (!records || records.length === 0) {
    throw new Error('DNS_RESOLUTION_FAILED');
  }
  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error('BLOCKED_IP');
    }
  }

  return parsed;
}

function parseSetCookieHeaders(headers: Headers): CookieInventoryItem[] {
  const rawList: string[] = [];
  const getSetCookie = (headers as unknown as { getSetCookie?: () => string[] }).getSetCookie;
  if (typeof getSetCookie === 'function') {
    rawList.push(...getSetCookie.call(headers));
  } else {
    const single = headers.get('set-cookie');
    if (single) rawList.push(single);
  }

  const items: CookieInventoryItem[] = [];
  const seen = new Set<string>();

  for (const headerLine of rawList) {
    const segments = headerLine.split(';').map((s) => s.trim());
    const [nameVal] = segments;
    if (!nameVal || !nameVal.includes('=')) continue;
    const cookieName = nameVal.split('=')[0].trim().slice(0, 80);
    if (!cookieName || seen.has(cookieName)) continue;
    seen.add(cookieName);

    const maxAgeSeg = segments.find((s) => /^max-age=/i.test(s));
    const expiresSeg = segments.find((s) => /^expires=/i.test(s));
    let duration = 'Session';
    if (maxAgeSeg) {
      const secs = Number(maxAgeSeg.split('=')[1]);
      if (Number.isFinite(secs) && secs > 0) {
        const days = Math.round(secs / 86400);
        duration = days >= 1 ? `${days} days` : `${secs}s`;
      }
    } else if (expiresSeg) {
      duration = 'Persistent';
    }

    const lowerName = cookieName.toLowerCase();
    const inferredCategory: CookieInventoryItem['category'] =
      lowerName.includes('session') || lowerName.includes('csrf') || lowerName.includes('xsrf')
        ? 'necessary'
        : lowerName.startsWith('_ga') || lowerName.startsWith('_pk') || lowerName.startsWith('_hj')
          ? 'performance'
          : lowerName.startsWith('_fbp') || lowerName.startsWith('_gcl')
            ? 'advertising'
            : 'functional';

    items.push({
      name: cookieName,
      provider: 'HTTP Set-Cookie',
      category: inferredCategory,
      duration,
      purpose: 'Detected directly from HTTP response Set-Cookie header.',
    });
  }

  return items;
}

async function readLimitedText(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        chunks.push(value.subarray(0, value.byteLength - (total - MAX_BODY_BYTES)));
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
  }

  const merged = new Uint8Array(chunks.reduce((acc, c) => acc + c.byteLength, 0));
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged);
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const rawUrl = typeof body?.url === 'string' ? body.url : '';
    if (!rawUrl || rawUrl.length > 500) {
      return NextResponse.json({ error: 'Please provide a valid website URL.' }, { status: 400 });
    }

    const targetUrl = await assertPublicTargetUrl(rawUrl);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(targetUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'PixelCodaShield-Scanner/2.1 (+https://shield.pixelcoda.com)',
          Accept: 'text/html,application/xhtml+xml',
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (location) {
          const redirectedUrl = new URL(location, targetUrl);
          await assertPublicTargetUrl(redirectedUrl.toString());
          response = await fetch(redirectedUrl.toString(), {
            method: 'GET',
            redirect: 'manual',
            signal: controller.signal,
            headers: {
              'User-Agent': 'PixelCodaShield-Scanner/2.1 (+https://shield.pixelcoda.com)',
              Accept: 'text/html,application/xhtml+xml',
            },
          });
        }
      }
    } finally {
      clearTimeout(timer);
    }

    const httpCookies = parseSetCookieHeaders(response.headers);
    const html = await readLimitedText(response);
    const htmlLower = html.toLowerCase();

    const matchedServices = SERVICE_CATALOG.filter((svc) => {
      const hasScript = svc.scriptPatterns.some((pat) => htmlLower.includes(pat.toLowerCase()));
      const hasIframe = (svc.iframePatterns || []).some((pat) => htmlLower.includes(pat.toLowerCase()));
      return hasScript || hasIframe;
    }).map((svc) => ({
      id: svc.id,
      name: svc.name,
      provider: svc.provider,
      category: svc.category,
      duration: svc.duration,
      purposeEn: svc.purposeEn,
      purposeDe: svc.purposeDe,
      cookies: svc.cookies,
      isIframeService: Boolean(svc.isIframeService),
    }));

    const scriptMatches = Array.from(
      html.matchAll(/<script[^>]+src=["']([^"']+)["'][^>]*>/gi)
    )
      .map((m) => m[1])
      .filter((src) => /^https?:\/\//i.test(src) || src.startsWith('//'))
      .slice(0, 25);

    const iframeMatches = Array.from(
      html.matchAll(/<iframe[^>]+src=["']([^"']+)["'][^>]*>/gi)
    )
      .map((m) => m[1])
      .slice(0, 15);

    return NextResponse.json({
      scannedUrl: targetUrl.toString(),
      status: response.status,
      scannedAt: new Date().toISOString(),
      httpCookies,
      matchedServices,
      externalScriptsCount: scriptMatches.length,
      externalScriptsSample: scriptMatches.slice(0, 8),
      iframesCount: iframeMatches.length,
      iframesSample: iframeMatches.slice(0, 8),
    });
  } catch (err) {
    const code = err instanceof Error ? err.message : 'SCAN_FAILED';
    const isClientBlocked = [
      'INVALID_URL',
      'UNSUPPORTED_PROTOCOL',
      'CREDENTIALS_NOT_ALLOWED',
      'BLOCKED_HOST',
      'BLOCKED_IP',
      'DNS_RESOLUTION_FAILED',
    ].includes(code);

    return NextResponse.json(
      {
        error: isClientBlocked
          ? 'Target URL is invalid or points to a restricted network address.'
          : 'Could not reach the target website within the scan timeout.',
        code,
      },
      { status: isClientBlocked ? 400 : 502 }
    );
  }
}
