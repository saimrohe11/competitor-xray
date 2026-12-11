/**
 * Client-Side Hydration State Extractor.
 * Safely extracts JSON state from __NEXT_DATA__, __NUXT_DATA__, Remix/Astro/Shopify
 * JSON script payloads strictly using JSON.parse (never eval or Function).
 */

import {
  parseHtml,
  findByTag,
  getAttr,
  getRawText
} from './html-tokenizer.mjs';

/**
 * Recursively summarize object keys up to depth 2 to avoid bloating dossiers.
 * @param {any} obj
 * @param {number} [depth=0]
 */
function summarizeKeys(obj, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 2) return null;
  if (Array.isArray(obj)) return `[Array(${obj.length})]`;
  const summary = {};
  for (const key of Object.keys(obj).slice(0, 25)) {
    const val = obj[key];
    if (val && typeof val === 'object') {
      summary[key] = depth < 2 ? summarizeKeys(val, depth + 1) : Array.isArray(val) ? `[Array(${val.length})]` : '{Object}';
    } else {
      summary[key] = typeof val;
    }
  }
  return summary;
}

/**
 * Extract pricing, plan names, or route paths hidden inside hydration JSON payloads.
 * @param {any} payload
 * @param {string[]} foundPlans
 * @param {string[]} foundRoutes
 * @param {number} [depth=0]
 */
function scanHydrationInsights(payload, foundPlans, foundRoutes, depth = 0) {
  if (!payload || typeof payload !== 'object' || depth > 5) return;

  if (Array.isArray(payload)) {
    for (const item of payload.slice(0, 30)) {
      scanHydrationInsights(item, foundPlans, foundRoutes, depth + 1);
    }
    return;
  }

  for (const [k, v] of Object.entries(payload)) {
    const lk = k.toLowerCase();
    if ((lk === 'price' || lk === 'monthlyprice' || lk === 'amount') && (typeof v === 'number' || typeof v === 'string')) {
      const planLabel = payload.name || payload.title || payload.tier || 'plan';
      foundPlans.push(`${planLabel}: ${v}`);
    }
    if ((lk === 'slug' || lk === 'route' || lk === 'path') && typeof v === 'string' && v.startsWith('/')) {
      foundRoutes.push(v);
    }
    if (v && typeof v === 'object') {
      scanHydrationInsights(v, foundPlans, foundRoutes, depth + 1);
    }
  }
}

/**
 * Extract hydration state payloads safely using JSON.parse only.
 * @param {string|any} htmlOrRoot
 */
export function extractHydration(htmlOrRoot) {
  const root = typeof htmlOrRoot === 'string' ? parseHtml(htmlOrRoot) : htmlOrRoot;
  const scripts = findByTag(root, 'script');

  let nextData = null;
  let nuxtData = null;
  const jsonBlocks = [];
  const discoveredPlans = [];
  const discoveredRoutes = [];

  for (const script of scripts) {
    const id = getAttr(script, 'id') || '';
    const type = (getAttr(script, 'type') || '').toLowerCase();
    const raw = getRawText(script).trim();
    if (!raw) continue;

    if (id === '__NEXT_DATA__') {
      try {
        const parsed = JSON.parse(raw);
        nextData = {
          page: parsed.page || null,
          buildId: parsed.buildId || null,
          locale: parsed.locale || null,
          pagePropsKeys: parsed?.props?.pageProps ? Object.keys(parsed.props.pageProps) : [],
          structure: summarizeKeys(parsed.props?.pageProps || parsed)
        };
        scanHydrationInsights(parsed.props?.pageProps, discoveredPlans, discoveredRoutes);
      } catch {
        nextData = { parseError: true };
      }
      continue;
    }

    if (id === '__NUXT_DATA__' || id === '__NUXT__') {
      try {
        const parsed = JSON.parse(raw);
        nuxtData = {
          isArrayPayload: Array.isArray(parsed),
          itemCount: Array.isArray(parsed) ? parsed.length : Object.keys(parsed || {}).length
        };
        scanHydrationInsights(parsed, discoveredPlans, discoveredRoutes);
      } catch {
        nuxtData = { parseError: true };
      }
      continue;
    }

    if (type === 'application/json') {
      try {
        const parsed = JSON.parse(raw);
        jsonBlocks.push({
          id: id || null,
          dataAttribute: getAttr(script, 'data-product-json') !== null ? 'product-json' : null,
          structure: summarizeKeys(parsed)
        });
        scanHydrationInsights(parsed, discoveredPlans, discoveredRoutes);
      } catch {
        // Ignore non-JSON script blocks
      }
    }
  }

  const frameworks = [];
  if (nextData) frameworks.push('Next.js (__NEXT_DATA__)');
  if (nuxtData) frameworks.push('Nuxt (__NUXT_DATA__)');
  if (jsonBlocks.length > 0) frameworks.push(`Embedded JSON (${jsonBlocks.length})`);

  return {
    hasHydrationState: Boolean(nextData || nuxtData || jsonBlocks.length > 0),
    frameworks,
    nextData,
    nuxtData,
    jsonBlocksCount: jsonBlocks.length,
    jsonBlocks: jsonBlocks.slice(0, 10),
    discoveredPlans: [...new Set(discoveredPlans)].slice(0, 15),
    discoveredRoutes: [...new Set(discoveredRoutes)].slice(0, 20)
  };
}
