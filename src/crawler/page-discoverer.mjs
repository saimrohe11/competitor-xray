/**
 * High-value funnel URL classifier, canonical URL normalizer, and crawl queue prioritizer.
 */

import { findByTag, getAttr, getTextContent, resolveUrl } from '../extractors/html-tokenizer.mjs';

const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico', '.bmp', '.avif',
  '.pdf', '.zip', '.tar', '.gz', '.rar', '.7z', '.woff', '.woff2', '.ttf',
  '.eot', '.otf', '.mp4', '.webm', '.mov', '.mp3', '.wav', '.ogg', '.css',
  '.js', '.mjs', '.map', '.json', '.xml', '.rss', '.atom', '.csv', '.xlsx'
]);

const SKIP_PATH_PATTERNS = [
  /\/wp-json(\/|$)/i,
  /\/wp-admin(\/|$)/i,
  /\/wp-login/i,
  /\/xmlrpc\.php/i,
  /\/(feed|rss|atom)(\/|$)/i,
  /\/calendar(\/|$)/i,
  /\/(login|signin|sign-in|logout|log-out|signout|cart|checkout\/success|my-account|account|admin)(\/|$)/i,
  /\/(cdn-cgi|_next\/static|_next\/image|static\/assets)(\/|$)/i,
  /\/20\d{2}\/\d{2}\/\d{2}\//
];

const TRACKING_QUERY_PARAMS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'gclid', 'fbclid', 'msclkid', 'ttclid', 'li_fat_id', 'ref', 'mc_cid', 'mc_eid'
];

const BUCKET_RULES = [
  {
    bucket: 'pricing',
    priority: 95,
    pathRe: /^\/(pricing|plans|packages|cost|tiers|billing|subscribe)(\b|\/|\.html|$)/i,
    textRe: /\b(pricing|plans|packages)\b/i
  },
  {
    bucket: 'comparison',
    priority: 90,
    pathRe: /^\/(vs|compare|comparison|alternative|alternatives|switch|migrate)(\b|[-/]|$)/i,
    textRe: /\b(compare|vs\.?|alternative)\b/i
  },
  {
    bucket: 'product_features',
    priority: 85,
    pathRe: /^\/(features|product|platform|solutions|how-it-works|capabilities|use-cases|integrations|tour|demo)(\b|[-/]|$)/i,
    textRe: /\b(features|platform|solutions|how it works|integrations)\b/i
  },
  {
    bucket: 'social_proof',
    priority: 80,
    pathRe: /^\/(customers|case-studies|case-study|reviews|testimonials|stories|wall-of-love|results)(\b|[-/]|$)/i,
    textRe: /\b(customers|case studies|testimonials|reviews)\b/i
  },
  {
    bucket: 'faq_objections',
    priority: 75,
    pathRe: /^\/(faq|faqs|help|security|enterprise|trust|compliance|privacy|sla)(\b|[-/]|$)/i,
    textRe: /\b(faq|security|enterprise|trust)\b/i
  },
  {
    bucket: 'about_brand',
    priority: 65,
    pathRe: /^\/(about|about-us|story|company|mission|team|careers|contact)(\b|[-/]|$)/i,
    textRe: /\b(about us|our story|company)\b/i
  },
  {
    bucket: 'blog_content',
    priority: 40,
    pathRe: /^\/(blog|resources|guides|academy|insights|articles|learn|changelog)(\b|[-/]|$)/i,
    textRe: /\b(blog|resources|guides|insights)\b/i
  }
];

/**
 * Normalize hostname stripping optional www. prefix for same-site comparison.
 * @param {string} hostname
 * @returns {string}
 */
export function normalizeHost(hostname) {
  return (hostname || '').toLowerCase().replace(/^www\./, '');
}

/**
 * Normalize a URL by stripping hash fragments, tracking params, and duplicate trailing slashes.
 * @param {string} urlStr
 * @returns {string|null}
 */
export function normalizeUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    u.hash = '';
    for (const key of TRACKING_QUERY_PARAMS) {
      u.searchParams.delete(key);
    }
    if (u.pathname.length > 1 && u.pathname.endsWith('/')) {
      u.pathname = u.pathname.slice(0, -1);
    }
    if (u.pathname === '/index.html' || u.pathname === '/index.htm') {
      u.pathname = '/';
    }
    return u.toString();
  } catch {
    return null;
  }
}

/**
 * Determine if a URL should be skipped (external host, asset file, pagination loop, or non-marketing endpoint).
 * @param {string} urlStr
 * @param {string} rootOrigin
 * @returns {{ skip: boolean, reason?: string }}
 */
export function shouldSkipUrl(urlStr, rootOrigin) {
  let u;
  let root;
  try {
    u = new URL(urlStr);
    root = new URL(rootOrigin);
  } catch {
    return { skip: true, reason: 'invalid_url' };
  }

  if (normalizeHost(u.hostname) !== normalizeHost(root.hostname)) {
    return { skip: true, reason: 'external_domain' };
  }

  const lowerPath = u.pathname.toLowerCase();
  const dotIdx = lowerPath.lastIndexOf('.');
  if (dotIdx !== -1) {
    const ext = lowerPath.slice(dotIdx);
    if (BINARY_EXTENSIONS.has(ext) && ext !== '.html' && ext !== '.htm') {
      return { skip: true, reason: `asset_extension:${ext}` };
    }
  }

  for (const pat of SKIP_PATH_PATTERNS) {
    if (pat.test(lowerPath)) {
      return { skip: true, reason: 'low_value_endpoint' };
    }
  }

  if (u.search) {
    const params = u.searchParams;
    if (
      params.has('page') ||
      params.has('paged') ||
      params.has('sort') ||
      params.has('filter') ||
      params.has('replytocom') ||
      params.has('share') ||
      params.has('s')
    ) {
      return { skip: true, reason: 'query_pagination_or_filter' };
    }
  }

  return { skip: false };
}

/**
 * Classify an internal URL into a strategic CRO funnel bucket with priority score.
 * @param {string} urlStr
 * @param {string} [anchorText='']
 * @returns {{ bucket: string, priority: number }}
 */
export function classifyPageUrl(urlStr, anchorText = '') {
  let pathname = '/';
  try {
    pathname = new URL(urlStr).pathname.toLowerCase();
  } catch {
    pathname = '/';
  }

  if (pathname === '/' || pathname === '' || pathname === '/index.html' || pathname === '/index.htm') {
    return { bucket: 'homepage', priority: 100 };
  }

  const cleanPath = pathname.replace(/\.html?$/i, '');

  for (const rule of BUCKET_RULES) {
    if (rule.pathRe.test(cleanPath) || rule.pathRe.test(pathname)) {
      return { bucket: rule.bucket, priority: rule.priority };
    }
  }

  const trimmedAnchor = (anchorText || '').trim();
  if (trimmedAnchor) {
    for (const rule of BUCKET_RULES) {
      if (rule.textRe.test(trimmedAnchor)) {
        return { bucket: rule.bucket, priority: Math.max(50, rule.priority - 10) };
      }
    }
  }

  // Prefer shallow marketing pages over deep nested paths
  const depth = cleanPath.split('/').filter(Boolean).length;
  return { bucket: 'other', priority: depth <= 1 ? 55 : 25 };
}

/**
 * Discover and classify internal links from a parsed HTML document.
 * @param {any} rootNode
 * @param {string} pageUrl
 * @param {string} rootOrigin
 * @returns {Array<{ url: string, bucket: string, priority: number, anchorText: string }>}
 */
export function discoverInternalLinks(rootNode, pageUrl, rootOrigin) {
  const anchors = findByTag(rootNode, 'a');
  const seen = new Map();

  for (const a of anchors) {
    const href = getAttr(a, 'href');
    const resolved = resolveUrl(href, pageUrl);
    if (!resolved) continue;

    const normalized = normalizeUrl(resolved);
    if (!normalized) continue;

    const skipCheck = shouldSkipUrl(normalized, rootOrigin);
    if (skipCheck.skip) continue;

    const anchorText = getTextContent(a).slice(0, 120);
    const classified = classifyPageUrl(normalized, anchorText);

    const existing = seen.get(normalized);
    if (!existing || classified.priority > existing.priority) {
      seen.set(normalized, {
        url: normalized,
        bucket: classified.bucket,
        priority: classified.priority,
        anchorText
      });
    }
  }

  return Array.from(seen.values()).sort((a, b) => b.priority - a.priority);
}
