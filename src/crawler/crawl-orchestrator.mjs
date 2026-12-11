/**
 * Multi-page ethical crawler orchestrator.
 * Respects robots.txt, enforces polite delays, discovers high-value CRO funnel pages
 * via sitemaps and internal links, detects CSR/SPAs with optional Playwright fallback,
 * and runs all 8 forensic extractors per page.
 */

import { DEFAULT_USER_AGENT, fetchPage } from './fetcher.mjs';
import { fetchRobotsAndSitemaps } from './robots-sitemap.mjs';
import {
  classifyPageUrl,
  discoverInternalLinks,
  normalizeUrl,
  shouldSkipUrl
} from './page-discoverer.mjs';
import { renderWithPlaywright } from './playwright-bridge.mjs';
import { parseHtml } from '../extractors/html-tokenizer.mjs';
import { extractCopy } from '../extractors/copy-extractor.mjs';
import { extractConversion } from '../extractors/conversion-extractor.mjs';
import { extractPricing } from '../extractors/pricing-extractor.mjs';
import { extractSocialProof } from '../extractors/social-proof-extractor.mjs';
import { extractMartech } from '../extractors/martech-extractor.mjs';
import { extractSeoGeo } from '../extractors/seo-geo-extractor.mjs';
import { extractDesignTokens } from '../extractors/design-token-extractor.mjs';
import { extractHydration } from '../extractors/hydration-extractor.mjs';

const sleep = (ms) => (ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve());

/**
 * Detect whether a page looks like a client-rendered SPA shell with sparse static HTML.
 * @param {string} html
 * @param {string} visibleText
 * @param {number} scriptCount
 * @returns {boolean}
 */
export function detectSpaShell(html, visibleText, scriptCount) {
  if ((visibleText || '').length >= 250) return false;
  const hasMountNode = /<div[^>]+id=["'](root|app|__next|__nuxt)["']/i.test(html || '');
  return hasMountNode || scriptCount >= 2;
}

/**
 * Crawl a competitor website politely and execute full 8-layer forensic extraction.
 * @param {string} rawEntryUrl
 * @param {{
 *   maxPages?: number,
 *   delayMs?: number,
 *   timeoutMs?: number,
 *   concurrency?: number,
 *   ignoreRobots?: boolean,
 *   render?: boolean,
 *   userAgent?: string,
 *   onProgress?: (event: any) => void
 * }} [options]
 */
export async function crawlCompetitorSite(rawEntryUrl, options = {}) {
  const entryNormalized = normalizeUrl(
    /^https?:\/\//i.test(rawEntryUrl) ? rawEntryUrl : `https://${rawEntryUrl}`
  );
  if (!entryNormalized) {
    throw new Error(`Invalid target URL: ${rawEntryUrl}`);
  }

  const entryParsed = new URL(entryNormalized);
  const rootOrigin = entryParsed.origin;
  const maxPages = Math.max(1, options.maxPages ?? 12);
  const baseDelayMs = Math.max(0, options.delayMs ?? 400);
  const timeoutMs = Math.max(1000, options.timeoutMs ?? 12000);
  const concurrency = Math.max(1, Math.min(4, options.concurrency ?? 1));
  const ignoreRobots = Boolean(options.ignoreRobots);
  const render = Boolean(options.render);
  const userAgent = options.userAgent || DEFAULT_USER_AGENT;
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : () => {};

  const warnings = [];
  if (ignoreRobots) {
    warnings.push(
      'WARNING: --ignore-robots enabled. Standard robots.txt Disallow rules were bypassed at user request.'
    );
  }

  const crawlStartMs = Date.now();

  // 1. Discover robots.txt, sitemap.xml, and llms.txt
  onProgress({ phase: 'discovery', message: `Inspecting robots.txt, sitemap & llms.txt on ${rootOrigin}` });
  const siteFiles = await fetchRobotsAndSitemaps(rootOrigin, { timeoutMs, userAgent });

  const effectiveDelayMs =
    !ignoreRobots && typeof siteFiles.robots.crawlDelayMs === 'number'
      ? Math.max(baseDelayMs, siteFiles.robots.crawlDelayMs)
      : baseDelayMs;

  if (siteFiles.robots.crawlDelayMs && !ignoreRobots && siteFiles.robots.crawlDelayMs > baseDelayMs) {
    warnings.push(
      `Honoring robots.txt Crawl-delay of ${siteFiles.robots.crawlDelayMs}ms (overriding --delay ${baseDelayMs}ms).`
    );
  }

  // 2. Seed prioritized URL queue
  /** @type {Map<string, { url: string, bucket: string, priority: number, source: string }>} */
  const queueMap = new Map();
  const visited = new Set();
  const skippedDisallowed = [];
  const skippedOther = [];
  let blogPagesQueued = 0;

  const enqueueCandidate = (candidateUrl, anchorText = '', source = 'link') => {
    const norm = normalizeUrl(candidateUrl);
    if (!norm || visited.has(norm) || queueMap.has(norm)) return;

    const skipCheck = shouldSkipUrl(norm, rootOrigin);
    if (skipCheck.skip) {
      skippedOther.push({ url: norm, reason: skipCheck.reason });
      return;
    }

    if (!ignoreRobots && !siteFiles.robots.isAllowed(norm)) {
      skippedDisallowed.push(norm);
      return;
    }

    const classified = classifyPageUrl(norm, anchorText);
    if (classified.bucket === 'blog_content') {
      if (blogPagesQueued >= 2) return;
      blogPagesQueued += 1;
    }

    queueMap.set(norm, {
      url: norm,
      bucket: classified.bucket,
      priority: classified.priority,
      source
    });
  };

  enqueueCandidate(entryNormalized, 'Home', 'entry');
  for (const smEntry of siteFiles.sitemap.urls) {
    enqueueCandidate(smEntry.url, '', 'sitemap');
  }

  const popNextBatch = (count) => {
    const sorted = Array.from(queueMap.values()).sort((a, b) => b.priority - a.priority);
    const batch = sorted.slice(0, count);
    for (const item of batch) {
      queueMap.delete(item.url);
    }
    return batch;
  };

  const pages = [];
  let designTokens = null;
  let lastRequestTs = 0;
  let playwrightNoticeEmitted = false;

  // 3. Crawl loop up to maxPages
  while (queueMap.size > 0 && pages.length < maxPages) {
    const remainingSlots = maxPages - pages.length;
    const batch = popNextBatch(Math.min(concurrency, remainingSlots));
    if (batch.length === 0) break;

    for (const target of batch) {
      if (pages.length >= maxPages) break;
      visited.add(target.url);

      const now = Date.now();
      const elapsed = now - lastRequestTs;
      if (lastRequestTs > 0 && elapsed < effectiveDelayMs) {
        await sleep(effectiveDelayMs - elapsed);
      }
      lastRequestTs = Date.now();

      onProgress({
        phase: 'crawl',
        index: pages.length + 1,
        maxPages,
        bucket: target.bucket,
        url: target.url
      });

      const res = await fetchPage(target.url, { timeoutMs, userAgent });

      if (res.finalUrl) {
        const normFinal = normalizeUrl(res.finalUrl);
        if (normFinal) visited.add(normFinal);
      }

      if (res.error || !res.ok || res.skippedBinary || !res.body) {
        pages.push({
          url: target.url,
          finalUrl: res.finalUrl,
          bucket: target.bucket,
          source: target.source,
          status: res.status,
          ok: false,
          ttfbMs: res.ttfbMs,
          totalMs: res.totalMs,
          payloadBytes: res.payloadBytes,
          error: res.error || (res.skippedBinary ? 'skipped_binary' : `HTTP ${res.status}`),
          spaDetected: false,
          renderedWithPlaywright: false
        });
        continue;
      }

      let activeHtml = res.body;
      let activeCookies = res.setCookies;
      let renderedWithPlaywright = false;

      let rootNode = parseHtml(activeHtml);
      let copyData = extractCopy(rootNode);
      let martechData = extractMartech(activeHtml, {
        headers: res.headers,
        setCookies: activeCookies,
        rootNode
      });

      const spaDetected = detectSpaShell(
        activeHtml,
        copyData.visibleText,
        martechData.scriptCount
      );

      if (spaDetected && render) {
        const pwResult = await renderWithPlaywright(res.finalUrl || target.url, {
          timeoutMs,
          userAgent
        });
        if (pwResult.rendered && pwResult.html) {
          activeHtml = pwResult.html;
          activeCookies = [...activeCookies, ...pwResult.cookies];
          renderedWithPlaywright = true;
          rootNode = parseHtml(activeHtml);
          copyData = extractCopy(rootNode);
          martechData = extractMartech(activeHtml, {
            headers: res.headers,
            setCookies: activeCookies,
            rootNode
          });
        } else if (pwResult.hint && !playwrightNoticeEmitted) {
          warnings.push(pwResult.hint);
          playwrightNoticeEmitted = true;
        }
      } else if (spaDetected && !render) {
        warnings.push(
          `SPA/CSR shell detected on ${target.url} (${copyData.visibleText.length} static chars). Pass --render if Playwright is installed.`
        );
      }

      const finalPageUrl = res.finalUrl || target.url;
      const conversionData = extractConversion(rootNode, finalPageUrl);
      const pricingData = extractPricing(rootNode, finalPageUrl);
      const socialProofData = extractSocialProof(rootNode);
      const seoGeoData = extractSeoGeo(rootNode, finalPageUrl, {
        headers: res.headers,
        llmsTxtPresent: siteFiles.llmsTxt.present,
        llmsFullTxtPresent: siteFiles.llmsFullTxt.present
      });
      const hydrationData = extractHydration(rootNode);

      // Extract design tokens from homepage (or first successful HTML page)
      if (!designTokens) {
        designTokens = await extractDesignTokens(rootNode, finalPageUrl, {
          fetchStylesheets: true,
          timeoutMs,
          userAgent
        });
      }

      // Discover internal links and push into queue
      const discoveredLinks = discoverInternalLinks(rootNode, finalPageUrl, rootOrigin);
      for (const link of discoveredLinks) {
        enqueueCandidate(link.url, link.anchorText, 'link');
      }

      pages.push({
        url: target.url,
        finalUrl: finalPageUrl,
        redirectChain: res.redirectChain,
        bucket: target.bucket,
        source: target.source,
        status: res.status,
        ok: true,
        ttfbMs: res.ttfbMs,
        totalMs: res.totalMs,
        payloadBytes: res.payloadBytes,
        headers: res.headers,
        spaDetected,
        renderedWithPlaywright,
        copy: copyData,
        conversion: conversionData,
        pricing: pricingData,
        socialProof: socialProofData,
        martech: martechData,
        seoGeo: seoGeoData,
        hydration: hydrationData
      });
    }
  }

  return {
    meta: {
      entryUrl: entryNormalized,
      origin: rootOrigin,
      domain: entryParsed.host,
      crawledAt: new Date().toISOString(),
      durationMs: Date.now() - crawlStartMs,
      config: {
        maxPages,
        delayMs: effectiveDelayMs,
        timeoutMs,
        ignoreRobots,
        render,
        userAgent
      }
    },
    siteFiles: {
      robots: {
        url: siteFiles.robots.url,
        status: siteFiles.robots.status,
        present: siteFiles.robots.present,
        crawlDelayMs: siteFiles.robots.crawlDelayMs,
        sitemaps: siteFiles.robots.sitemaps,
        rulesCount: siteFiles.robots.rulesCount,
        rules: siteFiles.robots.rules
      },
      sitemap: {
        present: siteFiles.sitemap.present,
        visitedSitemaps: siteFiles.sitemap.visitedSitemaps,
        discoveredCount: siteFiles.sitemap.urls.length
      },
      llmsTxt: siteFiles.llmsTxt,
      llmsFullTxt: siteFiles.llmsFullTxt
    },
    designTokens: designTokens || {
      stylesheetsInspected: [],
      cssVariables: {},
      cssVariableCount: 0,
      topColors: [],
      fontFamilies: [],
      favicons: [],
      ogImages: [],
      darkModeCues: { detected: false }
    },
    crawlSummary: {
      pagesCrawled: pages.length,
      pagesSucceeded: pages.filter((p) => p.ok).length,
      pagesFailed: pages.filter((p) => !p.ok).length,
      skippedDisallowedCount: skippedDisallowed.length,
      skippedDisallowed,
      queuedRemaining: queueMap.size,
      warnings: [...new Set(warnings)]
    },
    pages
  };
}
