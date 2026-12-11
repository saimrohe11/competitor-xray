/**
 * Design Token & Visual Brand DNA Extractor.
 * Parses inline <style> blocks and up to 3 same-origin stylesheets to extract CSS custom properties,
 * color palette frequencies, font families, favicons/OG images, and dark/light theme cues.
 */

import {
  parseHtml,
  findByTag,
  getAttr,
  getRawText,
  resolveUrl
} from './html-tokenizer.mjs';
import { normalizeHost } from '../crawler/page-discoverer.mjs';
import { fetchTextResource } from '../crawler/fetcher.mjs';

const HEX_COLOR_RE = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
const RGB_COLOR_RE = /\brgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*[\d.]+)?\s*\)/gi;
const HSL_COLOR_RE = /\bhsla?\(\s*\d{1,3}(?:deg)?\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%(?:\s*,\s*[\d.]+)?\s*\)/gi;
const CSS_VAR_RE = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;}{]+);/g;
const FONT_FAMILY_RE = /font-family\s*:\s*([^;}{]+);/gi;

const GENERIC_FONTS = new Set([
  'sans-serif', 'serif', 'monospace', 'system-ui', '-apple-system',
  'blinkmacsystemfont', 'inherit', 'initial', 'unset', 'ui-sans-serif',
  'ui-monospace', 'segoe ui', 'arial', 'helvetica', 'helvetica neue'
]);

/**
 * Normalize 3-digit hex to lowercase 6-digit hex for clean frequency aggregation.
 * @param {string} color
 * @returns {string}
 */
function normalizeColorToken(color) {
  const lower = color.toLowerCase().trim();
  if (/^#[0-9a-f]{3}$/.test(lower)) {
    return `#${lower[1]}${lower[1]}${lower[2]}${lower[2]}${lower[3]}${lower[3]}`;
  }
  return lower;
}

/**
 * Check if a hex color represents a dark background tone (luminance < 0.12).
 * @param {string} hex
 * @returns {boolean}
 */
function isDarkHex(hex) {
  const clean = normalizeColorToken(hex);
  if (!/^#[0-9a-f]{6}$/.test(clean)) return false;
  const r = Number.parseInt(clean.slice(1, 3), 16) / 255;
  const g = Number.parseInt(clean.slice(3, 5), 16) / 255;
  const b = Number.parseInt(clean.slice(5, 7), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.12;
}

/**
 * Extract CSS variables, top colors, and font families from CSS text.
 * @param {string} cssText
 */
export function parseCssTokens(cssText) {
  const cssVariables = {};
  const colorCounts = new Map();
  const fontCounts = new Map();

  let m;
  CSS_VAR_RE.lastIndex = 0;
  while ((m = CSS_VAR_RE.exec(cssText)) !== null) {
    const varName = m[1].trim();
    const varVal = m[2].trim();
    if (varName && varVal && varVal.length <= 140) {
      cssVariables[varName] = varVal;
    }
  }

  const addColor = (token) => {
    const norm = normalizeColorToken(token);
    colorCounts.set(norm, (colorCounts.get(norm) || 0) + 1);
  };

  for (const hex of cssText.match(HEX_COLOR_RE) || []) addColor(hex);
  for (const rgb of cssText.match(RGB_COLOR_RE) || []) addColor(rgb);
  for (const hsl of cssText.match(HSL_COLOR_RE) || []) addColor(hsl);

  FONT_FAMILY_RE.lastIndex = 0;
  while ((m = FONT_FAMILY_RE.exec(cssText)) !== null) {
    const families = m[1]
      .split(',')
      .map((f) => f.replace(/["']/g, '').trim())
      .filter((f) => f && !f.startsWith('var('));
    for (const f of families) {
      if (!GENERIC_FONTS.has(f.toLowerCase())) {
        fontCounts.set(f, (fontCounts.get(f) || 0) + 1);
      }
    }
  }

  const topColors = Array.from(colorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([color, count]) => ({ color, count }));

  const fontFamilies = Array.from(fontCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([font]) => font);

  return { cssVariables, topColors, fontFamilies };
}

/**
 * Extract design tokens, brand fonts, icons, and theme cues from HTML + optional external stylesheets.
 * @param {string|any} htmlOrRoot
 * @param {string} [pageUrl='https://example.com/']
 * @param {{ fetchStylesheets?: boolean, timeoutMs?: number, userAgent?: string, inlineCssOverride?: string[] }} [options]
 */
export async function extractDesignTokens(htmlOrRoot, pageUrl = 'https://example.com/', options = {}) {
  const root = typeof htmlOrRoot === 'string' ? parseHtml(htmlOrRoot) : htmlOrRoot;
  const pageHost = (() => {
    try {
      return normalizeHost(new URL(pageUrl).hostname);
    } catch {
      return '';
    }
  })();

  const inlineCss = findByTag(root, 'style').map((s) => getRawText(s));
  const externalCssUrls = [];
  const googleFontFamilies = [];
  const favicons = [];
  const ogImages = [];

  for (const link of findByTag(root, 'link')) {
    const rel = (getAttr(link, 'rel') || '').toLowerCase();
    const href = getAttr(link, 'href');
    if (!href) continue;

    if (/fonts\.googleapis\.com/i.test(href)) {
      const famMatches = [...href.matchAll(/family=([^:&]+)/gi)];
      for (const fm of famMatches) {
        googleFontFamilies.push(decodeURIComponent(fm[1]).replace(/\+/g, ' '));
      }
    }

    const resolved = resolveUrl(href, pageUrl);
    if (!resolved) continue;

    if (rel.includes('stylesheet')) {
      try {
        if (normalizeHost(new URL(resolved).hostname) === pageHost) {
          externalCssUrls.push(resolved);
        }
      } catch {
        // Ignore invalid stylesheet URL
      }
    }

    if (rel.includes('icon')) {
      favicons.push(resolved);
    }
  }

  for (const meta of findByTag(root, 'meta')) {
    const prop = (getAttr(meta, 'property') || '').toLowerCase();
    if (prop === 'og:image' || prop === 'twitter:image') {
      const resolved = resolveUrl(getAttr(meta, 'content'), pageUrl);
      if (resolved) ogImages.push(resolved);
    }
  }

  const fetchedStylesheets = [];
  if (options.fetchStylesheets !== false && externalCssUrls.length > 0) {
    for (const cssUrl of externalCssUrls.slice(0, 3)) {
      const res = await fetchTextResource(cssUrl, {
        timeoutMs: options.timeoutMs ?? 6000,
        maxBytes: 1024 * 1024,
        userAgent: options.userAgent
      });
      if (res.ok && res.body) {
        fetchedStylesheets.push({ url: cssUrl, bytes: res.payloadBytes });
        inlineCss.push(res.body);
      }
    }
  }

  if (Array.isArray(options.inlineCssOverride)) {
    inlineCss.push(...options.inlineCssOverride);
  }

  const combinedCss = inlineCss.join('\n');
  const parsed = parseCssTokens(combinedCss);
  const allFonts = [...new Set([...googleFontFamilies, ...parsed.fontFamilies])];

  // Detect dark-mode cues
  const htmlEl = findByTag(root, 'html')[0];
  const bodyEl = findByTag(root, 'body')[0];
  const rootClasses = `${getAttr(htmlEl, 'class') || ''} ${getAttr(bodyEl, 'class') || ''}`.toLowerCase();
  const rootTheme = `${getAttr(htmlEl, 'data-theme') || ''} ${getAttr(bodyEl, 'data-theme') || ''}`.toLowerCase();

  const hasDarkMediaQuery = /prefers-color-scheme:\s*dark/i.test(combinedCss);
  const hasDarkClass = /\bdark\b|theme-dark|dark-mode/.test(rootClasses) || rootTheme === 'dark';
  const hasDarkPrimaryColor = parsed.topColors.slice(0, 4).some((c) => isDarkHex(c.color));

  return {
    stylesheetsInspected: fetchedStylesheets,
    cssVariables: parsed.cssVariables,
    cssVariableCount: Object.keys(parsed.cssVariables).length,
    topColors: parsed.topColors,
    fontFamilies: allFonts,
    favicons: [...new Set(favicons)],
    ogImages: [...new Set(ogImages)],
    darkModeCues: {
      detected: hasDarkMediaQuery || hasDarkClass || hasDarkPrimaryColor,
      hasDarkMediaQuery,
      hasDarkClass,
      hasDarkPrimaryColor
    }
  };
}
