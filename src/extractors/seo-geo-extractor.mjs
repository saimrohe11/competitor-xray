/**
 * Technical SEO & Generative Engine Optimization (GEO / AI-Search Readiness) Extractor.
 * Audits title/meta hygiene, OpenGraph/Twitter cards, canonical/hreflang, JSON-LD @graph schemas,
 * image alt coverage, link graph, HTTPS & security headers, and computes 0-100 GEO readiness score.
 */

import {
  parseHtml,
  findByTag,
  getAttr,
  getTextContent,
  getRawText,
  resolveUrl
} from './html-tokenizer.mjs';
import { normalizeHost } from '../crawler/page-discoverer.mjs';

/**
 * Safely extract and flatten JSON-LD blocks including @graph arrays.
 * @param {any} root
 */
function extractJsonLd(root) {
  const schemas = [];
  const entityTypes = [];
  let parseErrors = 0;

  for (const script of findByTag(root, 'script')) {
    if ((getAttr(script, 'type') || '').toLowerCase() !== 'application/ld+json') continue;
    const raw = getRawText(script).trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      schemas.push(parsed);
      const items = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.['@graph'])
          ? parsed['@graph']
          : [parsed];
      for (const item of items) {
        if (item && typeof item === 'object' && item['@type']) {
          const types = Array.isArray(item['@type']) ? item['@type'] : [item['@type']];
          for (const t of types) {
            if (typeof t === 'string') entityTypes.push(t);
          }
        }
      }
    } catch {
      parseErrors += 1;
    }
  }

  return {
    blockCount: schemas.length,
    parseErrors,
    entityTypes: [...new Set(entityTypes)],
    schemas
  };
}

/**
 * Extract Technical SEO & GEO (AI-Search Readiness) metrics for a page.
 * @param {string|any} htmlOrRoot
 * @param {string} pageUrl
 * @param {{ headers?: Record<string, string>, llmsTxtPresent?: boolean, llmsFullTxtPresent?: boolean }} [context]
 */
export function extractSeoGeo(htmlOrRoot, pageUrl = 'https://example.com/', context = {}) {
  const root = typeof htmlOrRoot === 'string' ? parseHtml(htmlOrRoot) : htmlOrRoot;
  const headers = context.headers || {};

  const titleEl = findByTag(root, 'title')[0];
  const title = titleEl ? getTextContent(titleEl) : null;
  const titleLength = title ? title.length : 0;

  const metaTags = findByTag(root, 'meta');
  const openGraph = {};
  const twitterCard = {};
  let metaDescription = null;
  let robotsMeta = null;

  for (const meta of metaTags) {
    const name = (getAttr(meta, 'name') || '').toLowerCase();
    const property = (getAttr(meta, 'property') || '').toLowerCase();
    const content = getAttr(meta, 'content') || '';

    if (name === 'description') metaDescription = content;
    if (name === 'robots') robotsMeta = content;
    if (property.startsWith('og:')) openGraph[property] = content;
    if (name.startsWith('twitter:') || property.startsWith('twitter:')) {
      twitterCard[name || property] = content;
    }
  }

  const linkTags = findByTag(root, 'link');
  let canonicalUrl = null;
  const hreflangs = [];
  for (const link of linkTags) {
    const rel = (getAttr(link, 'rel') || '').toLowerCase().split(/\s+/);
    const href = getAttr(link, 'href');
    if (rel.includes('canonical') && href) {
      canonicalUrl = resolveUrl(href, pageUrl) || href;
    }
    if (rel.includes('alternate') && getAttr(link, 'hreflang') && href) {
      hreflangs.push({
        hreflang: getAttr(link, 'hreflang'),
        href: resolveUrl(href, pageUrl) || href
      });
    }
  }

  const jsonLd = extractJsonLd(root);

  // Image alt coverage
  const images = findByTag(root, 'img');
  const imagesWithAlt = images.filter((img) => {
    const alt = getAttr(img, 'alt');
    return alt !== null && alt.trim().length > 0;
  }).length;
  const altCoveragePct =
    images.length > 0 ? Math.round((imagesWithAlt / images.length) * 100) : 100;

  // Link graph
  const pageHost = (() => {
    try {
      return normalizeHost(new URL(pageUrl).hostname);
    } catch {
      return '';
    }
  })();

  let internalLinks = 0;
  let externalLinks = 0;
  let emptyOrHashLinks = 0;
  for (const a of findByTag(root, 'a')) {
    const rawHref = (getAttr(a, 'href') || '').trim();
    if (!rawHref || rawHref === '#') {
      emptyOrHashLinks += 1;
      continue;
    }
    const resolved = resolveUrl(rawHref, pageUrl);
    if (!resolved) continue;
    try {
      const targetHost = normalizeHost(new URL(resolved).hostname);
      if (targetHost === pageHost) internalLinks += 1;
      else externalLinks += 1;
    } catch {
      // Ignore malformed resolved link
    }
  }

  // Heading structure check
  const h1Count = findByTag(root, 'h1').length;
  const h2Count = findByTag(root, 'h2').length;
  const h3Count = findByTag(root, 'h3').length;

  // HTTPS & security headers
  const isHttps = pageUrl.startsWith('https://');
  const securityHeaders = {
    hsts: Boolean(headers['strict-transport-security']),
    csp: Boolean(headers['content-security-policy']),
    xFrameOptions: Boolean(headers['x-frame-options']),
    xContentTypeOptions: Boolean(headers['x-content-type-options']),
    referrerPolicy: Boolean(headers['referrer-policy'])
  };
  const securityHeaderCount = Object.values(securityHeaders).filter(Boolean).length;

  // Deterministic 0-100 Technical SEO & GEO Score
  let score = 0;
  // 1. Meta & Title Hygiene (20)
  if (title && titleLength >= 20 && titleLength <= 70) score += 10;
  else if (title) score += 5;
  const descLen = metaDescription ? metaDescription.length : 0;
  if (metaDescription && descLen >= 80 && descLen <= 170) score += 10;
  else if (metaDescription) score += 5;

  // 2. Structured Data / JSON-LD Density (25)
  if (jsonLd.blockCount > 0) score += 10;
  score += Math.min(15, jsonLd.entityTypes.length * 5);

  // 3. GEO / AI-Search Readiness (20)
  if (context.llmsTxtPresent) score += 10;
  if (context.llmsFullTxtPresent) score += 4;
  if (jsonLd.entityTypes.some((t) => ['Organization', 'SoftwareApplication', 'Product', 'FAQPage', 'HowTo'].includes(t))) {
    score += 6;
  }

  // 4. Heading & Alt Hygiene (20)
  if (h1Count === 1) score += 8;
  else if (h1Count > 1) score += 3;
  if (h2Count >= 2) score += 5;
  score += Math.round((altCoveragePct / 100) * 7);

  // 5. Canonical, OG & Security (15)
  if (canonicalUrl) score += 4;
  if (Object.keys(openGraph).length >= 3) score += 4;
  if (isHttps) score += 3;
  score += Math.min(4, securityHeaderCount);

  return {
    title,
    titleLength,
    metaDescription,
    metaDescriptionLength: descLen,
    canonicalUrl,
    robotsMeta,
    hreflangs,
    openGraph,
    twitterCard,
    jsonLd,
    headingsSummary: { h1Count, h2Count, h3Count },
    images: { total: images.length, withAlt: imagesWithAlt, altCoveragePct },
    links: { internalLinks, externalLinks, emptyOrHashLinks },
    isHttps,
    securityHeaders,
    seoGeoReadinessScore: Math.max(0, Math.min(100, score))
  };
}
