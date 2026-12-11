/**
 * Resilient HTTP fetcher built exclusively on Node.js native fetch.
 * Handles timeouts, redirect chains, TTFB timing, response header capture,
 * content-type guards, payload limits, and charset-aware text decoding.
 */

export const DEFAULT_USER_AGENT =
  'CompetitorXRay/1.0 (+https://github.com/saimrohe11/competitor-xray; ethical-osint-research)';

const TEXT_CONTENT_TYPES = [
  'text/',
  'application/xhtml+xml',
  'application/xml',
  'application/json',
  'application/ld+json',
  'application/javascript',
  'application/x-javascript'
];

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

/**
 * Determine whether a Content-Type header represents text-safe content.
 * @param {string} contentType
 * @returns {boolean}
 */
export function isTextContentType(contentType) {
  if (!contentType) return true;
  const lower = contentType.split(';')[0].trim().toLowerCase();
  return TEXT_CONTENT_TYPES.some((prefix) => lower.startsWith(prefix));
}

/**
 * Extract charset from Content-Type header, defaulting to utf-8.
 * @param {string} contentType
 * @returns {string}
 */
function parseCharset(contentType) {
  if (!contentType) return 'utf-8';
  const match = /charset\s*=\s*["']?([^;"'\s]+)/i.exec(contentType);
  if (!match) return 'utf-8';
  const raw = match[1].toLowerCase();
  if (raw === 'latin1' || raw === 'iso-8859-1') return 'iso-8859-1';
  if (raw === 'utf8' || raw === 'utf-8') return 'utf-8';
  return raw;
}

/**
 * Decode a Uint8Array response body using the declared charset with UTF-8 fallback.
 * @param {Uint8Array} bytes
 * @param {string} charset
 * @returns {string}
 */
function decodeBytes(bytes, charset) {
  try {
    return new TextDecoder(charset, { fatal: false }).decode(bytes);
  } catch {
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  }
}

/**
 * Convert Fetch Headers object into lowercased plain object + raw Set-Cookie array.
 * @param {Headers} headersObj
 * @returns {{ headers: Record<string, string>, setCookies: string[] }}
 */
function normalizeHeaders(headersObj) {
  const headers = {};
  for (const [key, value] of headersObj.entries()) {
    headers[key.toLowerCase()] = value;
  }
  let setCookies = [];
  if (typeof headersObj.getSetCookie === 'function') {
    setCookies = headersObj.getSetCookie();
  } else if (headers['set-cookie']) {
    setCookies = [headers['set-cookie']];
  }
  return { headers, setCookies };
}

/**
 * Fetch a URL with redirect tracking, TTFB timing, timeout, and binary guard.
 * @param {string} targetUrl
 * @param {{
 *   timeoutMs?: number,
 *   maxRedirects?: number,
 *   maxBytes?: number,
 *   userAgent?: string,
 *   accept?: string
 * }} [options]
 */
export async function fetchPage(targetUrl, options = {}) {
  const timeoutMs = options.timeoutMs ?? 12000;
  const maxRedirects = options.maxRedirects ?? 6;
  const maxBytes = options.maxBytes ?? 5 * 1024 * 1024;
  const userAgent = options.userAgent || DEFAULT_USER_AGENT;
  const accept =
    options.accept ||
    'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.5';

  let parsed;
  try {
    parsed = new URL(targetUrl);
  } catch (err) {
    return {
      requestedUrl: targetUrl,
      finalUrl: targetUrl,
      redirectChain: [],
      status: 0,
      ok: false,
      ttfbMs: 0,
      totalMs: 0,
      headers: {},
      setCookies: [],
      contentType: '',
      payloadBytes: 0,
      body: '',
      skippedBinary: false,
      error: `Invalid URL: ${err.message}`
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      requestedUrl: targetUrl,
      finalUrl: targetUrl,
      redirectChain: [],
      status: 0,
      ok: false,
      ttfbMs: 0,
      totalMs: 0,
      headers: {},
      setCookies: [],
      contentType: '',
      payloadBytes: 0,
      body: '',
      skippedBinary: false,
      error: `Unsupported protocol: ${parsed.protocol}`
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs);
  const startNs = process.hrtime.bigint();
  const redirectChain = [];
  let currentUrl = parsed.toString();

  try {
    let response = null;
    for (let hop = 0; hop <= maxRedirects; hop += 1) {
      response = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': userAgent,
          Accept: accept,
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });

      if (REDIRECT_STATUSES.has(response.status)) {
        const location = response.headers.get('location');
        try {
          await response.body?.cancel();
        } catch {
          // Ignore stream cancel errors on redirect
        }
        if (!location) break;
        const nextUrl = new URL(location, currentUrl);
        if (nextUrl.protocol !== 'http:' && nextUrl.protocol !== 'https:') {
          return {
            requestedUrl: targetUrl,
            finalUrl: currentUrl,
            redirectChain,
            status: response.status,
            ok: false,
            ttfbMs: Number((process.hrtime.bigint() - startNs) / 1000000n),
            totalMs: Number((process.hrtime.bigint() - startNs) / 1000000n),
            headers: {},
            setCookies: [],
            contentType: '',
            payloadBytes: 0,
            body: '',
            skippedBinary: false,
            error: `Blocked redirect to non-HTTP protocol: ${nextUrl.protocol}`
          };
        }
        redirectChain.push({
          from: currentUrl,
          to: nextUrl.toString(),
          status: response.status
        });
        currentUrl = nextUrl.toString();
        continue;
      }
      break;
    }

    const ttfbMs = Number((process.hrtime.bigint() - startNs) / 1000000n);
    const { headers, setCookies } = normalizeHeaders(response.headers);
    const contentType = headers['content-type'] || '';

    if (!isTextContentType(contentType)) {
      try {
        await response.body?.cancel();
      } catch {
        // Ignore stream cancel error
      }
      const totalMs = Number((process.hrtime.bigint() - startNs) / 1000000n);
      return {
        requestedUrl: targetUrl,
        finalUrl: currentUrl,
        redirectChain,
        status: response.status,
        ok: response.ok,
        ttfbMs,
        totalMs,
        headers,
        setCookies,
        contentType,
        payloadBytes: Number.parseInt(headers['content-length'] || '0', 10) || 0,
        body: '',
        skippedBinary: true,
        error: null
      };
    }

    // Stream body up to maxBytes cap
    const reader = response.body?.getReader();
    const chunks = [];
    let totalBytes = 0;
    let truncated = false;

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (totalBytes + value.byteLength > maxBytes) {
          const remaining = maxBytes - totalBytes;
          if (remaining > 0) {
            chunks.push(value.subarray(0, remaining));
            totalBytes += remaining;
          }
          truncated = true;
          try {
            await reader.cancel();
          } catch {
            // Ignore cancel error
          }
          break;
        }
        chunks.push(value);
        totalBytes += value.byteLength;
      }
    }

    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const charset = parseCharset(contentType);
    const body = decodeBytes(merged, charset);
    const totalMs = Number((process.hrtime.bigint() - startNs) / 1000000n);

    return {
      requestedUrl: targetUrl,
      finalUrl: currentUrl,
      redirectChain,
      status: response.status,
      ok: response.ok,
      ttfbMs,
      totalMs,
      headers,
      setCookies,
      contentType,
      payloadBytes: totalBytes,
      truncated,
      body,
      skippedBinary: false,
      error: null
    };
  } catch (err) {
    const totalMs = Number((process.hrtime.bigint() - startNs) / 1000000n);
    const msg =
      err?.name === 'AbortError'
        ? `Request timed out after ${timeoutMs}ms`
        : err?.message || 'Unknown fetch error';

    return {
      requestedUrl: targetUrl,
      finalUrl: currentUrl,
      redirectChain,
      status: 0,
      ok: false,
      ttfbMs: totalMs,
      totalMs,
      headers: {},
      setCookies: [],
      contentType: '',
      payloadBytes: 0,
      body: '',
      skippedBinary: false,
      error: msg
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Convenience helper to fetch plain-text / XML / CSS resources.
 * @param {string} url
 * @param {{ timeoutMs?: number, maxBytes?: number, userAgent?: string }} [options]
 */
export async function fetchTextResource(url, options = {}) {
  return fetchPage(url, {
    timeoutMs: options.timeoutMs ?? 8000,
    maxBytes: options.maxBytes ?? 2 * 1024 * 1024,
    userAgent: options.userAgent,
    accept: 'text/plain,text/css,application/xml,text/xml,*/*;q=0.5'
  });
}
