/**
 * Ethical robots.txt parser, sitemap.xml / sitemapindex parser, and llms.txt detector.
 * Implements standard wildcard (*) and end-anchor ($) matching plus longest-rule precedence.
 */

import { fetchTextResource } from './fetcher.mjs';
import { decodeHtmlEntities } from '../extractors/html-tokenizer.mjs';

/**
 * Compile a robots.txt path pattern into a RegExp.
 * Supports `*` wildcards and `$` end-of-URL anchor.
 * @param {string} pattern
 * @returns {RegExp}
 */
function compileRobotsPattern(pattern) {
  let regexStr = '^';
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    if (ch === '*') {
      regexStr += '.*';
    } else if (ch === '$' && i === pattern.length - 1) {
      regexStr += '$';
    } else {
      regexStr += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp(regexStr);
}

/**
 * Parse a robots.txt body into structured rules and an evaluator function.
 * @param {string} content
 * @param {string} [crawlerToken='competitorxray']
 */
export function parseRobotsTxt(content, crawlerToken = 'competitorxray') {
  const sitemaps = [];
  const groups = [];
  let currentAgents = [];
  let currentRules = [];
  let currentDelaySec = null;
  let seenDirectiveInGroup = false;

  const commitGroup = () => {
    if (currentAgents.length > 0) {
      groups.push({
        agents: currentAgents,
        rules: currentRules,
        crawlDelayMs:
          currentDelaySec !== null && Number.isFinite(currentDelaySec)
            ? Math.round(currentDelaySec * 1000)
            : null
      });
    }
    currentAgents = [];
    currentRules = [];
    currentDelaySec = null;
    seenDirectiveInGroup = false;
  };

  const lines = (content || '').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) {
      commitGroup();
      continue;
    }

    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;

    const field = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (field === 'sitemap') {
      if (value) sitemaps.push(value);
      continue;
    }

    if (field === 'user-agent') {
      if (seenDirectiveInGroup) {
        commitGroup();
      }
      if (value) currentAgents.push(value.toLowerCase());
      continue;
    }

    if (currentAgents.length === 0) continue;
    seenDirectiveInGroup = true;

    if (field === 'allow' || field === 'disallow') {
      if (value === '' && field === 'disallow') {
        // Empty Disallow means allow all for this group
        currentRules.push({ type: 'allow', pattern: '/', length: 0, regex: /^/ });
      } else if (value) {
        currentRules.push({
          type: field,
          pattern: value,
          length: value.replace(/\*|\$$/g, '').length,
          regex: compileRobotsPattern(value)
        });
      }
    } else if (field === 'crawl-delay') {
      const parsed = Number.parseFloat(value);
      if (Number.isFinite(parsed) && parsed >= 0) {
        currentDelaySec = parsed;
      }
    }
  }
  commitGroup();

  const token = crawlerToken.toLowerCase();
  const specificGroups = groups.filter((g) =>
    g.agents.some((a) => a !== '*' && (token.includes(a) || a.includes(token)))
  );
  const wildcardGroups = groups.filter((g) => g.agents.includes('*'));

  const selectedGroups = specificGroups.length > 0 ? specificGroups : wildcardGroups;
  const activeRules = selectedGroups.flatMap((g) => g.rules);
  const delays = selectedGroups
    .map((g) => g.crawlDelayMs)
    .filter((d) => typeof d === 'number');
  const crawlDelayMs = delays.length > 0 ? Math.max(...delays) : null;

  /**
   * Evaluate whether a URL or path is allowed by the active robots.txt group.
   * Longest matching rule wins; Allow wins ties with Disallow.
   * @param {string} urlOrPath
   * @returns {boolean}
   */
  const isAllowed = (urlOrPath) => {
    if (activeRules.length === 0) return true;
    let pathAndQuery = urlOrPath;
    if (/^https?:\/\//i.test(urlOrPath)) {
      try {
        const u = new URL(urlOrPath);
        pathAndQuery = `${u.pathname}${u.search}`;
      } catch {
        return true;
      }
    }

    let bestMatch = null;
    for (const rule of activeRules) {
      if (rule.regex.test(pathAndQuery)) {
        if (
          !bestMatch ||
          rule.pattern.length > bestMatch.pattern.length ||
          (rule.pattern.length === bestMatch.pattern.length && rule.type === 'allow')
        ) {
          bestMatch = rule;
        }
      }
    }

    return bestMatch ? bestMatch.type === 'allow' : true;
  };

  return {
    present: Boolean(content && content.trim().length > 0),
    sitemaps: [...new Set(sitemaps)],
    crawlDelayMs,
    rules: activeRules.map((r) => ({ type: r.type, pattern: r.pattern })),
    isAllowed
  };
}

/**
 * Parse XML <urlset> or <sitemapindex> cleanly without external XML dependencies.
 * @param {string} xmlText
 */
export function parseSitemapXml(xmlText) {
  if (!xmlText || typeof xmlText !== 'string') {
    return { type: 'unknown', urls: [], childSitemaps: [] };
  }

  const extractLocs = (blockRegex) => {
    const results = [];
    let match;
    while ((match = blockRegex.exec(xmlText)) !== null) {
      const inner = match[1];
      const locMatch = /<loc[^>]*>([\s\S]*?)<\/loc>/i.exec(inner);
      if (locMatch) {
        const cleanUrl = decodeHtmlEntities(locMatch[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim());
        if (cleanUrl) {
          const lastmodMatch = /<lastmod[^>]*>([\s\S]*?)<\/lastmod>/i.exec(inner);
          const priorityMatch = /<priority[^>]*>([\s\S]*?)<\/priority>/i.exec(inner);
          results.push({
            url: cleanUrl,
            lastmod: lastmodMatch ? lastmodMatch[1].trim() : null,
            priority: priorityMatch ? Number.parseFloat(priorityMatch[1].trim()) : null
          });
        }
      }
    }
    return results;
  };

  if (/<sitemapindex[\s>]/i.test(xmlText)) {
    const childSitemaps = extractLocs(/<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/gi).map((s) => s.url);
    return { type: 'sitemapindex', urls: [], childSitemaps };
  }

  if (/<urlset[\s>]/i.test(xmlText) || /<url\b[^>]*>/i.test(xmlText)) {
    const urls = extractLocs(/<url\b[^>]*>([\s\S]*?)<\/url>/gi);
    return { type: 'urlset', urls, childSitemaps: [] };
  }

  return { type: 'unknown', urls: [], childSitemaps: [] };
}

/**
 * Verify that an llms.txt response is genuine plain text/markdown and not an HTML SPA fallback.
 * @param {any} res
 * @returns {boolean}
 */
function isGenuineLlmsTxt(res) {
  if (!res || !res.ok || !res.body) return false;
  const ct = (res.contentType || '').toLowerCase();
  if (ct.includes('text/html')) return false;
  const trimmed = res.body.trim().slice(0, 200).toLowerCase();
  if (trimmed.startsWith('<!doctype html') || trimmed.startsWith('<html')) return false;
  return trimmed.length > 0;
}

/**
 * Fetch robots.txt, sitemap(s), and llms.txt / llms-full.txt for a target origin.
 * @param {string} originUrl
 * @param {{ timeoutMs?: number, userAgent?: string, maxChildSitemaps?: number, maxSitemapUrls?: number }} [options]
 */
export async function fetchRobotsAndSitemaps(originUrl, options = {}) {
  const origin = new URL(originUrl).origin;
  const timeoutMs = options.timeoutMs ?? 8000;
  const maxChildSitemaps = options.maxChildSitemaps ?? 5;
  const maxSitemapUrls = options.maxSitemapUrls ?? 400;

  const [robotsRes, llmsRes, llmsFullRes] = await Promise.all([
    fetchTextResource(`${origin}/robots.txt`, { timeoutMs, userAgent: options.userAgent }),
    fetchTextResource(`${origin}/llms.txt`, { timeoutMs, userAgent: options.userAgent }),
    fetchTextResource(`${origin}/llms-full.txt`, { timeoutMs, userAgent: options.userAgent })
  ]);

  const robots = robotsRes.ok && !/<!doctype html/i.test(robotsRes.body.slice(0, 120))
    ? parseRobotsTxt(robotsRes.body)
    : parseRobotsTxt('');

  const rawCandidates =
    robots.sitemaps.length > 0 ? robots.sitemaps : [`${origin}/sitemap.xml`];
  const sitemapCandidates = [];
  for (const cand of rawCandidates) {
    try {
      sitemapCandidates.push(new URL(cand, origin).toString());
    } catch {
      // Skip malformed sitemap URL
    }
  }
  if (!sitemapCandidates.includes(`${origin}/sitemap.xml`)) {
    sitemapCandidates.push(`${origin}/sitemap.xml`);
  }

  const discoveredUrls = [];
  const seenSitemaps = new Set();
  const visitedSitemaps = [];

  for (const smUrl of sitemapCandidates.slice(0, maxChildSitemaps)) {
    if (seenSitemaps.has(smUrl)) continue;
    seenSitemaps.add(smUrl);

    const smRes = await fetchTextResource(smUrl, { timeoutMs, userAgent: options.userAgent });
    if (!smRes.ok || !smRes.body) continue;

    visitedSitemaps.push(smUrl);
    const parsed = parseSitemapXml(smRes.body);
    for (const item of parsed.urls) {
      try {
        const resolvedLoc = new URL(item.url, origin).toString();
        discoveredUrls.push({ ...item, url: resolvedLoc });
      } catch {
        // Skip invalid <loc>
      }
      if (discoveredUrls.length >= maxSitemapUrls) break;
    }

    if (parsed.type === 'sitemapindex' && discoveredUrls.length < maxSitemapUrls) {
      for (const rawChildUrl of parsed.childSitemaps.slice(0, maxChildSitemaps)) {
        let childUrl;
        try {
          childUrl = new URL(rawChildUrl, origin).toString();
        } catch {
          continue;
        }
        if (seenSitemaps.has(childUrl)) continue;
        seenSitemaps.add(childUrl);
        const childRes = await fetchTextResource(childUrl, { timeoutMs, userAgent: options.userAgent });
        if (!childRes.ok || !childRes.body) continue;
        visitedSitemaps.push(childUrl);
        const childParsed = parseSitemapXml(childRes.body);
        for (const item of childParsed.urls) {
          try {
            const resolvedLoc = new URL(item.url, origin).toString();
            discoveredUrls.push({ ...item, url: resolvedLoc });
          } catch {
            // Skip invalid <loc>
          }
          if (discoveredUrls.length >= maxSitemapUrls) break;
        }
        if (discoveredUrls.length >= maxSitemapUrls) break;
      }
    }
    if (discoveredUrls.length >= maxSitemapUrls) break;
  }

  const llmsTxtPresent = isGenuineLlmsTxt(llmsRes);
  const llmsFullTxtPresent = isGenuineLlmsTxt(llmsFullRes);

  return {
    robots: {
      url: `${origin}/robots.txt`,
      status: robotsRes.status,
      present: robots.present,
      crawlDelayMs: robots.crawlDelayMs,
      sitemaps: robots.sitemaps,
      rulesCount: robots.rules.length,
      rules: robots.rules,
      isAllowed: robots.isAllowed
    },
    sitemap: {
      visitedSitemaps,
      present: visitedSitemaps.length > 0,
      urls: discoveredUrls
    },
    llmsTxt: {
      present: llmsTxtPresent,
      url: `${origin}/llms.txt`,
      bytes: llmsTxtPresent ? llmsRes.payloadBytes : 0,
      preview: llmsTxtPresent ? llmsRes.body.slice(0, 600) : null
    },
    llmsFullTxt: {
      present: llmsFullTxtPresent,
      url: `${origin}/llms-full.txt`,
      bytes: llmsFullTxtPresent ? llmsFullRes.payloadBytes : 0
    }
  };
}
