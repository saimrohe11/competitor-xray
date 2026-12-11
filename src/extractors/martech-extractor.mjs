/**
 * MarTech, Ad-Pixel, Analytics, Framework, and Infrastructure Fingerprinting Engine.
 * Evaluates all 90 verified signatures across raw HTML, inline JS, external script URLs,
 * HTTP response headers, and Set-Cookie headers with exact evidence snippets.
 */

import { MARTECH_SIGNATURES, MARTECH_CATEGORIES } from './martech-signatures.mjs';
import { parseHtml, findByTag, getAttr } from './html-tokenizer.mjs';

/**
 * Truncate matched evidence snippet cleanly.
 * @param {string} raw
 * @returns {string}
 */
function cleanEvidence(raw) {
  return (raw || '').replace(/\s+/g, ' ').trim().slice(0, 140);
}

/**
 * Run all MarTech signatures against a crawled page's HTML, headers, and cookies.
 * @param {string} html
 * @param {{
 *   headers?: Record<string, string>,
 *   setCookies?: string[],
 *   rootNode?: any
 * }} [context]
 */
export function extractMartech(html, context = {}) {
  const safeHtml = html || '';
  const headers = context.headers || {};
  const setCookies = context.setCookies || [];
  const root = context.rootNode || parseHtml(safeHtml);

  const scriptSrcs = findByTag(root, 'script')
    .map((s) => getAttr(s, 'src'))
    .filter(Boolean);

  // Also inspect CSS link hrefs for Tailwind/framework signals
  const linkHrefs = findByTag(root, 'link')
    .map((l) => getAttr(l, 'href'))
    .filter(Boolean);

  const resourceUrls = [...scriptSrcs, ...linkHrefs];
  const detected = [];

  for (const sig of MARTECH_SIGNATURES) {
    let matched = false;
    let matchSource = null;
    let evidenceSnippet = null;

    // 1. Script/link URL patterns
    if (!matched && Array.isArray(sig.scriptPatterns)) {
      for (const src of resourceUrls) {
        for (const re of sig.scriptPatterns) {
          const m = re.exec(src);
          if (m) {
            matched = true;
            matchSource = 'script_src';
            evidenceSnippet = cleanEvidence(src);
            break;
          }
        }
        if (matched) break;
      }
    }

    // 2. HTML / inline JS patterns
    if (!matched && Array.isArray(sig.htmlPatterns)) {
      for (const re of sig.htmlPatterns) {
        const m = re.exec(safeHtml);
        if (m) {
          matched = true;
          matchSource = 'html_or_inline_js';
          const start = Math.max(0, m.index - 20);
          const end = Math.min(safeHtml.length, m.index + m[0].length + 40);
          evidenceSnippet = cleanEvidence(safeHtml.slice(start, end));
          break;
        }
      }
    }

    // 3. HTTP response headers
    if (!matched && Array.isArray(sig.headerPatterns)) {
      for (const hp of sig.headerPatterns) {
        const val = headers[hp.header.toLowerCase()];
        if (val && hp.regex.test(val)) {
          matched = true;
          matchSource = `http_header:${hp.header}`;
          evidenceSnippet = cleanEvidence(`${hp.header}: ${val}`);
          break;
        }
      }
    }

    // 4. Set-Cookie headers
    if (!matched && Array.isArray(sig.cookiePatterns)) {
      for (const cookieStr of setCookies) {
        for (const re of sig.cookiePatterns) {
          if (re.test(cookieStr)) {
            matched = true;
            matchSource = 'set_cookie';
            evidenceSnippet = cleanEvidence(cookieStr.split(';')[0]);
            break;
          }
        }
        if (matched) break;
      }
    }

    if (matched) {
      let extractedId = null;
      if (sig.idExtractor) {
        const idMatch = sig.idExtractor.exec(safeHtml);
        if (idMatch) {
          extractedId = idMatch[1] || idMatch[2] || null;
        }
      }

      detected.push({
        id: sig.id,
        name: sig.name,
        category: sig.category,
        matchSource,
        extractedId,
        evidenceSnippet,
        strategicSignal: sig.strategicSignal
      });
    }
  }

  const byCategory = {};
  for (const cat of MARTECH_CATEGORIES) {
    byCategory[cat] = detected.filter((d) => d.category === cat);
  }

  return {
    totalDetected: detected.length,
    catalogSize: MARTECH_SIGNATURES.length,
    detected,
    byCategory,
    scriptCount: scriptSrcs.length,
    externalScripts: scriptSrcs
  };
}
