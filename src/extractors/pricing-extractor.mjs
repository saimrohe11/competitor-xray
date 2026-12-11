/**
 * Pricing & Offer Intelligence Extractor.
 * Extracts pricing tiers, currencies, amounts, billing cadences, annual discounts,
 * free trials, and risk-reversal/guarantee clauses.
 */

import {
  parseHtml,
  findElements,
  findByTag,
  hasClass,
  getTextContent
} from './html-tokenizer.mjs';

const CURRENCY_SYMBOL_MAP = new Map([
  ['$', 'USD'],
  ['€', 'EUR'],
  ['£', 'GBP'],
  ['₹', 'INR'],
  ['usd', 'USD'],
  ['eur', 'EUR'],
  ['gbp', 'GBP'],
  ['inr', 'INR'],
  ['cad', 'CAD'],
  ['aud', 'AUD']
]);

const PRICE_REGEX =
  /(?:(CAD|AUD|USD|EUR|GBP|INR)\s*)?([$€£₹])\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)(?:\s*(?:\/|\bper\b)\s*(mo|month|yr|year|user|seat|wk|week|day|one[- ]time))?/gi;

const CADENCE_MAP = [
  { key: 'monthly', regex: /\b(\/mo|\/month|per month|billed monthly|monthly)\b/i },
  { key: 'annual', regex: /\b(\/yr|\/year|per year|billed annually|annual|yearly)\b/i },
  { key: 'usage_based', regex: /\b(per seat|\/seat|per user|\/user|per 1k|per api|usage[- ]based|pay as you go)\b/i },
  { key: 'one_time', regex: /\b(one[- ]time|lifetime|single payment)\b/i },
  { key: 'custom_enterprise', regex: /\b(custom pricing|contact sales|get a quote|talk to sales)\b/i }
];

const TIER_NAME_RE =
  /^(free|starter|basic|hobby|essential|essentials|core|plus|pro|professional|growth|standard|team|teams|business|scale|premium|enterprise|custom|agency)$/i;

/**
 * Extract pricing mentions from a string along with cadence context.
 * @param {string} text
 * @param {boolean} [isPricingContext=false]
 */
function extractPriceMentionsFromText(text, isPricingContext = false) {
  const mentions = [];
  const seen = new Set();
  let match;
  PRICE_REGEX.lastIndex = 0;

  while ((match = PRICE_REGEX.exec(text)) !== null) {
    const prefixCode = match[1];
    const symbol = match[2];
    const numRaw = match[3];
    const cadenceToken = match[4] || null;
    const amount = Number.parseFloat(numRaw.replace(/,/g, ''));
    if (!Number.isFinite(amount)) continue;

    const start = Math.max(0, match.index - 45);
    const end = Math.min(text.length, match.index + match[0].length + 55);
    const context = text.slice(start, end).replace(/\s+/g, ' ').trim();

    // Filter out non-pricing financial claims (e.g. "$4.2M saved", "$50M raised") unless clearly pricing context
    const afterChar = text.slice(match.index + match[0].length, match.index + match[0].length + 4);
    if (/^[MBK]\b/i.test(afterChar.trim()) && !cadenceToken) continue;

    const hasPricingCue =
      isPricingContext ||
      Boolean(cadenceToken) ||
      /\b(plan|tier|pricing|month|year|seat|user|billed|starts at|from)\b/i.test(context);

    if (!hasPricingCue) continue;

    const currency =
      (prefixCode ? CURRENCY_SYMBOL_MAP.get(prefixCode.toLowerCase()) : null) ||
      CURRENCY_SYMBOL_MAP.get(symbol) ||
      'USD';

    const dedupeKey = `${currency}:${amount}:${cadenceToken || ''}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    mentions.push({
      raw: match[0].trim(),
      currency,
      symbol,
      amount,
      cadence: cadenceToken ? cadenceToken.toLowerCase() : null,
      context
    });
  }

  return mentions;
}

/**
 * Extract structured pricing tiers from pricing card containers.
 * @param {any} body
 */
function extractPricingTiers(body) {
  const cardCandidates = findElements(
    body,
    (el) =>
      ['div', 'section', 'article', 'li'].includes(el.tag) &&
      hasClass(el, /tier|plan|pricing[-_ ]card|price[-_ ]card|package|plan[-_ ]box/)
  );

  const tiers = [];
  const seenNames = new Set();

  for (const card of cardCandidates) {
    const cardText = getTextContent(card);
    if (cardText.length < 15 || cardText.length > 2000) continue;

    const headingEl = findByTag(card, ['h2', 'h3', 'h4', 'strong'])[0];
    const headingText = headingEl ? getTextContent(headingEl).trim() : '';
    if (!headingText || headingText.length > 45) continue;

    const cleanName = headingText.replace(/\b(most popular|recommended|best value)\b/gi, '').trim();
    if (!cleanName || seenNames.has(cleanName.toLowerCase())) continue;

    const mentions = extractPriceMentionsFromText(cardText, true);
    const isCustom = /\b(custom|contact sales|talk to sales|quote)\b/i.test(cardText);
    const isFree = /\b(free forever|\$0|€0|£0|₹0)\b/i.test(cardText);
    if (mentions.length === 0 && !isCustom && !isFree && !TIER_NAME_RE.test(cleanName)) {
      continue;
    }

    seenNames.add(cleanName.toLowerCase());
    const highlighted =
      hasClass(card, /popular|featured|recommended|highlight|active/) ||
      /\b(most popular|recommended|best value)\b/i.test(cardText);
    const ctaEl = findByTag(card, ['a', 'button'])[0];
    const featureBullets = findByTag(card, 'li').map((li) => getTextContent(li)).filter(Boolean);

    tiers.push({
      name: cleanName,
      priceRaw: mentions[0]?.raw || (isCustom ? 'Custom' : isFree ? '$0' : null),
      amount: mentions[0]?.amount ?? (isFree ? 0 : null),
      currency: mentions[0]?.currency || null,
      cadence: mentions[0]?.cadence || (isCustom ? 'custom' : null),
      highlighted,
      featuresCount: featureBullets.length,
      ctaText: ctaEl ? getTextContent(ctaEl).trim() : null
    });
  }

  return tiers;
}

/**
 * Extract pricing, billing cadence, discount, trial, and guarantee intelligence.
 * @param {string|any} htmlOrRoot
 * @param {string} [pageUrl='']
 */
export function extractPricing(htmlOrRoot, pageUrl = '') {
  const root = typeof htmlOrRoot === 'string' ? parseHtml(htmlOrRoot) : htmlOrRoot;
  const body = findByTag(root, 'body')[0] || root;
  const visibleText = getTextContent(body);
  const isPricingPage = /\/(pricing|plans|packages|tiers|billing)/i.test(pageUrl);

  const tiers = extractPricingTiers(body);
  const priceMentions = extractPriceMentionsFromText(visibleText, isPricingPage);

  const currenciesFound = [
    ...new Set([
      ...tiers.map((t) => t.currency).filter(Boolean),
      ...priceMentions.map((m) => m.currency)
    ])
  ];

  const billingCadences = CADENCE_MAP.filter((c) => c.regex.test(visibleText)).map((c) => c.key);

  const annualDiscounts = [];
  const discountMatches = visibleText.match(
    /\b(save\s+\d{1,2}%[^.!\n]{0,40}|\d{1,2}%\s+off\s+(annual|yearly)[^.!\n]{0,30}|\d+\s+months?\s+free)\b/gi
  );
  if (discountMatches) {
    for (const d of discountMatches) {
      const pct = /(\d{1,2})%/.exec(d);
      annualDiscounts.push({
        text: d.trim(),
        discountPercent: pct ? Number.parseInt(pct[1], 10) : null
      });
    }
  }

  const trialMatches = visibleText.match(
    /\b(\d{1,2}[- ]day\s+free\s+trial|free\s+\d{1,2}[- ]day\s+trial|no\s+credit\s+card\s+required|free\s+forever\s+plan|start\s+for\s+free)\b/gi
  );
  const trials = trialMatches ? [...new Set(trialMatches.map((t) => t.trim()))] : [];

  const guaranteeMatches = visibleText.match(
    /\b(\d{1,3}[- ]day\s+money[- ]back\s+guarantee|money[- ]back\s+guarantee|full\s+refund\s+guarantee|cancel\s+anytime|no\s+lock[- ]in|risk[- ]free\s+trial|\d{2}(?:\.\d{1,2})?%\s+uptime\s+sla)\b/gi
  );
  const guarantees = guaranteeMatches ? [...new Set(guaranteeMatches.map((g) => g.trim()))] : [];

  const numericAmounts = [
    ...tiers.map((t) => t.amount).filter((n) => typeof n === 'number'),
    ...priceMentions.map((m) => m.amount)
  ];

  const hasTransparentPricing = tiers.some((t) => typeof t.amount === 'number') || priceMentions.length > 0;
  const isDemoGated = !hasTransparentPricing && /\b(contact sales|request a quote|book a demo|custom pricing)\b/i.test(visibleText);

  return {
    hasTransparentPricing,
    isDemoGated,
    currenciesFound,
    minPrice: numericAmounts.length > 0 ? Math.min(...numericAmounts) : null,
    maxPrice: numericAmounts.length > 0 ? Math.max(...numericAmounts) : null,
    billingCadences,
    tiers,
    priceMentions,
    annualDiscounts,
    trials,
    guarantees
  };
}
