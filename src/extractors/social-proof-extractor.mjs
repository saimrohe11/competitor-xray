/**
 * Social Proof, Trust & Credibility Extractor.
 * Extracts customer logo names, attributed testimonials, claimed numeric proof stats,
 * third-party review platform ratings, and security/compliance certifications.
 */

import {
  parseHtml,
  findElements,
  findByTag,
  getAttr,
  hasClass,
  getTextContent
} from './html-tokenizer.mjs';

const REVIEW_PLATFORMS = [
  { name: 'G2', regex: /\bG2\b/i },
  { name: 'Trustpilot', regex: /\bTrustpilot\b/i },
  { name: 'Capterra', regex: /\bCapterra\b/i },
  { name: 'Product Hunt', regex: /\bProduct\s*Hunt\b/i },
  { name: 'Gartner', regex: /\bGartner\b/i },
  { name: 'Forrester', regex: /\bForrester\b/i },
  { name: 'Google Reviews', regex: /\bGoogle\s+Reviews?\b/i },
  { name: 'TrustRadius', regex: /\bTrustRadius\b/i }
];

const CERTIFICATIONS = [
  { name: 'SOC 2 Type II', regex: /\bSOC\s*2\s*Type\s*(II|2)\b/i },
  { name: 'SOC 2', regex: /\bSOC\s*2\b/i },
  { name: 'GDPR', regex: /\bGDPR\b/i },
  { name: 'HIPAA', regex: /\bHIPAA\b/i },
  { name: 'ISO 27001', regex: /\bISO\s*27001\b/i },
  { name: 'PCI DSS', regex: /\bPCI[- ]?DSS\b/i },
  { name: 'CCPA', regex: /\bCCPA\b/i },
  { name: 'FedRAMP', regex: /\bFedRAMP\b/i },
  { name: 'SSL/TLS', regex: /\b(256[- ]bit\s+SSL|TLS\s+1\.[23]|SSL\s+encrypted)\b/i }
];

const GENERIC_LOGO_WORDS = /^(logo|icon|brand|company|partner|customer|avatar|image|badge|star|stars)$/i;

/**
 * Extract clean customer/partner logo names from logo-strip containers.
 * @param {any} body
 * @returns {string[]}
 */
function extractCustomerLogos(body) {
  const logoContainers = findElements(
    body,
    (el) =>
      hasClass(el, /logo[-_ ]?(strip|bar|grid|wall|cloud|marquee)|trusted[-_ ]by|customer[-_ ]logos|partner[-_ ]logos/) ||
      /logo[-_ ]?(strip|bar|grid|wall)|trusted|customers/i.test(getAttr(el, 'id') || '') ||
      /trusted by|used by|customer logos/i.test(getAttr(el, 'aria-label') || '')
  );

  const names = new Set();
  for (const container of logoContainers) {
    for (const img of findByTag(container, 'img')) {
      const alt = (getAttr(img, 'alt') || '').replace(/\blogo\b/gi, '').trim();
      if (alt && alt.length >= 2 && alt.length <= 45 && !GENERIC_LOGO_WORDS.test(alt)) {
        names.add(alt);
      }
    }
    for (const svg of findByTag(container, 'svg')) {
      const aria = (getAttr(svg, 'aria-label') || '').replace(/\blogo\b/gi, '').trim();
      if (aria && aria.length >= 2 && aria.length <= 45 && !GENERIC_LOGO_WORDS.test(aria)) {
        names.add(aria);
      }
    }
  }

  return [...names];
}

/**
 * Extract testimonial quotes and attributed authors/roles.
 * @param {any} body
 */
function extractTestimonials(body) {
  const blocks = findElements(
    body,
    (el) =>
      el.tag === 'blockquote' ||
      hasClass(el, /testimonial|quote[-_ ]card|review[-_ ]card|customer[-_ ]quote/)
  );

  const results = [];
  const seenQuotes = new Set();

  for (const block of blocks) {
    // Avoid nesting duplicate blockquote inside a testimonial card
    if (block.tag !== 'blockquote' && findByTag(block, 'blockquote').length > 0) {
      const innerBq = findByTag(block, 'blockquote')[0];
      const quoteText = getTextContent(innerBq).replace(/^[“"]|[”"]$/g, '').trim();
      if (quoteText.length >= 20 && !seenQuotes.has(quoteText.toLowerCase())) {
        seenQuotes.add(quoteText.toLowerCase());
        const citeEl = findElements(
          block,
          (el) => el.tag === 'cite' || el.tag === 'figcaption' || hasClass(el, /author|name|attribution|role|reviewer/)
        )[0];
        results.push({
          quote: quoteText.slice(0, 400),
          attribution: citeEl ? getTextContent(citeEl).trim() : null
        });
      }
      continue;
    }

    const pEl = findByTag(block, 'p')[0];
    const citeEl = findElements(
      block,
      (el) => el.tag === 'cite' || el.tag === 'figcaption' || hasClass(el, /author|name|attribution|role/)
    )[0];

    const rawText = pEl ? getTextContent(pEl) : getTextContent(block);
    const quoteText = rawText.replace(/^[“"]|[”"]$/g, '').trim();
    if (quoteText.length < 20 || quoteText.length > 500) continue;
    if (seenQuotes.has(quoteText.toLowerCase())) continue;
    seenQuotes.add(quoteText.toLowerCase());

    results.push({
      quote: quoteText,
      attribution: citeEl ? getTextContent(citeEl).trim() : null
    });
  }

  return results;
}

/**
 * Extract claimed numeric metrics (ratings, user counts, speed/revenue lift).
 * @param {string} text
 */
function extractNumericMetrics(text) {
  const metrics = [];
  const seen = new Set();

  const patterns = [
    /\b(\d{1,3}(?:,\d{3})+\+?|\d+(?:\.\d+)?[KMB]\+?)\s+(teams|companies|customers|users|businesses|brands|developers|agencies|reviews|stores)\b/gi,
    /\b(\d\.\d\s*\/\s*5(?:\.0)?)\s*(stars?|rating|on\s+G2|on\s+Trustpilot|on\s+Capterra)?/gi,
    /\b(\d+(?:\.\d+)?x\s+(?:faster|more|higher|ROI|lift|return)|up\s+to\s+\d{1,3}%\s+(?:faster|reduction|increase|lift|more|savings)|\d{1,3}%\s+(?:faster|increase|reduction|improvement|uptime|accuracy))\b/gi
  ];

  for (const re of patterns) {
    let m;
    while ((m = re.exec(text)) !== null) {
      const matchStr = m[0].trim();
      const key = matchStr.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const start = Math.max(0, m.index - 35);
      const end = Math.min(text.length, m.index + m[0].length + 40);
      metrics.push({
        metric: matchStr,
        snippet: text.slice(start, end).replace(/\s+/g, ' ').trim()
      });
    }
  }

  return metrics.slice(0, 25);
}

/**
 * Extract social proof, trust badges, third-party reviews, and numeric claims.
 * @param {string|any} htmlOrRoot
 */
export function extractSocialProof(htmlOrRoot) {
  const root = typeof htmlOrRoot === 'string' ? parseHtml(htmlOrRoot) : htmlOrRoot;
  const body = findByTag(root, 'body')[0] || root;
  const text = getTextContent(body);

  const customerLogos = extractCustomerLogos(body);
  const testimonials = extractTestimonials(body);
  const numericMetrics = extractNumericMetrics(text);

  const reviewPlatforms = [];
  for (const plat of REVIEW_PLATFORMS) {
    if (plat.regex.test(text)) {
      const ratingRe = new RegExp(`(\\d\\.\\d(?:\\s*\\/\\s*5)?)[^.\\n]{0,40}${plat.name}|${plat.name}[^.\\n]{0,40}(\\d\\.\\d(?:\\s*\\/\\s*5)?)`, 'i');
      const rMatch = ratingRe.exec(text);
      reviewPlatforms.push({
        platform: plat.name,
        rating: rMatch ? (rMatch[1] || rMatch[2]).trim() : null
      });
    }
  }

  const certifications = [];
  for (const cert of CERTIFICATIONS) {
    if (cert.regex.test(text)) {
      // Avoid double counting SOC 2 if SOC 2 Type II already matched
      if (cert.name === 'SOC 2' && certifications.includes('SOC 2 Type II')) continue;
      certifications.push(cert.name);
    }
  }

  return {
    customerLogos,
    testimonials,
    numericMetrics,
    reviewPlatforms,
    certifications,
    proofCountTotal:
      customerLogos.length +
      testimonials.length +
      numericMetrics.length +
      reviewPlatforms.length +
      certifications.length
  };
}
