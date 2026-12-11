/**
 * Intelligence Synthesizer & Competitor Vulnerability Scoring Engine.
 * Aggregates multi-page crawl forensics into a unified xray-report.json dossier
 * with composite 0-100 scores, inferred Schwartz market sophistication, traffic channels,
 * and ranked evidence-backed exploitable weaknesses.
 */

import { MARTECH_CATEGORIES } from '../extractors/martech-signatures.mjs';

/**
 * Clamp a numeric value cleanly to [0, 100] integer.
 * @param {number} n
 * @returns {number}
 */
function clamp100(n) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/**
 * Infer Eugene Schwartz Market Sophistication Level (1-5) from scraped messaging signals.
 * @param {{
 *   hasDirectSimpleClaim: boolean,
 *   hasMetricProofClaims: boolean,
 *   hasNamedMechanism: boolean,
 *   hasComparisonPages: boolean,
 *   slopDensity: number,
 *   competitorMentions: boolean
 * }} cues
 */
function inferMarketSophistication(cues) {
  if (cues.hasComparisonPages && cues.hasNamedMechanism && cues.hasMetricProofClaims) {
    return {
      level: 4,
      label: 'Stage 4 — Expanded Claims & Mechanism Battle',
      rationale:
        'Competitor maintains dedicated comparison pages, named product mechanisms, and quantified outcome claims, indicating buyers have already seen standard promises.'
    };
  }
  if (cues.hasComparisonPages || cues.competitorMentions || cues.hasNamedMechanism) {
    return {
      level: 3,
      label: 'Stage 3 — Mechanism Differentiation',
      rationale:
        'Competitor differentiates via workflow/feature mechanisms or explicit comparisons rather than pure category introduction.'
    };
  }
  if (cues.hasMetricProofClaims || cues.slopDensity > 4) {
    return {
      level: 4,
      label: 'Stage 4 — Crowded Claim Escalation (High Cliché Risk)',
      rationale:
        'Heavy reliance on generic superlatives or quantified claims signals a crowded market where buyers are skeptical of vague promises.'
    };
  }
  if (cues.hasDirectSimpleClaim) {
    return {
      level: 2,
      label: 'Stage 2 — Expanded Direct Benefit Claim',
      rationale:
        'Messaging leads with direct functional benefits without deep competitive comparison architecture.'
    };
  }
  return {
    level: 3,
    label: 'Stage 3 — Mechanism Differentiation (Default SaaS/B2B)',
    rationale: 'Standard competitive positioning combining benefit headline with feature proof.'
  };
}

/**
 * Infer active traffic acquisition channels from pixels, SEO footprint, and funnel structure.
 * @param {Array<any>} detectedMartech
 * @param {number} avgSeoGeoScore
 * @param {Array<any>} pages
 */
function inferTrafficChannels(detectedMartech, avgSeoGeoScore, pages) {
  const ids = new Set(detectedMartech.map((t) => t.id));
  const channels = [];

  if (ids.has('meta-pixel')) {
    channels.push({ channel: 'Meta Paid Social (FB/IG)', confidence: 'high', evidence: 'Meta Pixel detected' });
  }
  if (ids.has('google-ads')) {
    channels.push({ channel: 'Google Ads (Search/Display/YouTube)', confidence: 'high', evidence: 'Google Ads tag (AW-) detected' });
  }
  if (ids.has('linkedin-insight')) {
    channels.push({ channel: 'LinkedIn B2B / ABM Ads', confidence: 'high', evidence: 'LinkedIn Insight Tag detected' });
  }
  if (ids.has('tiktok-pixel')) {
    channels.push({ channel: 'TikTok Short-Form Paid Video', confidence: 'high', evidence: 'TikTok Pixel detected' });
  }
  if (ids.has('bing-uet')) {
    channels.push({ channel: 'Microsoft / Bing Search Ads', confidence: 'high', evidence: 'Bing UET tag detected' });
  }
  if (ids.has('reddit-pixel') || ids.has('x-twitter-pixel') || ids.has('quora-pixel')) {
    channels.push({ channel: 'Community / Niche Paid Social (X/Reddit/Quora)', confidence: 'high', evidence: 'Community ad pixel detected' });
  }

  const hasBlogOrCompare = pages.some((p) => p.bucket === 'blog_content' || p.bucket === 'comparison');
  if (avgSeoGeoScore >= 65 || hasBlogOrCompare) {
    channels.push({
      channel: 'Organic SEO & Comparison Capture',
      confidence: avgSeoGeoScore >= 75 ? 'high' : 'medium',
      evidence: `SEO/GEO score ${avgSeoGeoScore}/100${hasBlogOrCompare ? ' + comparison/content pages' : ''}`
    });
  }

  if (channels.length === 0) {
    channels.push({
      channel: 'Direct / Outbound / Undetected Tagging',
      confidence: 'low',
      evidence: 'No ad pixels observed in public HTML/scripts (may load post-consent or rely on outbound/organic).'
    });
  }

  return channels;
}

/**
 * Synthesize raw multi-page crawl data into a structured competitive intelligence dossier.
 * @param {any} crawlResult
 */
export function synthesizeIntelligence(crawlResult) {
  const okPages = (crawlResult.pages || []).filter((p) => p.ok);
  const homepage =
    okPages.find((p) => p.bucket === 'homepage') || okPages[0] || null;

  const bucketsVisited = [...new Set(okPages.map((p) => p.bucket))];
  const criticalBuckets = ['homepage', 'pricing', 'comparison', 'social_proof', 'faq_objections'];
  const missingCriticalBuckets = criticalBuckets.filter((b) => !bucketsVisited.includes(b));

  // Aggregate Copy Intelligence
  let totalWords = 0;
  let weightedGradeSum = 0;
  let totalYou = 0;
  let totalWe = 0;
  let totalSlopHits = 0;
  const slopMap = new Map();
  const allFaqs = [];
  const seenFaqQ = new Set();
  const allBullets = [];
  const allMicrocopy = [];
  const corpusChunks = [];

  for (const page of okPages) {
    const m = page.copy?.metrics;
    if (!m) continue;
    totalWords += m.wordCount;
    weightedGradeSum += m.fleschKincaidGrade * m.wordCount;
    totalYou += m.youCount;
    totalWe += m.weCount;
    totalSlopHits += m.slopHitCount;

    for (const hit of m.slopHits || []) {
      slopMap.set(hit.phrase, (slopMap.get(hit.phrase) || 0) + hit.count);
    }
    for (const faq of page.copy.faqs || []) {
      const k = faq.question.toLowerCase();
      if (!seenFaqQ.has(k)) {
        seenFaqQ.add(k);
        allFaqs.push({ ...faq, sourceUrl: page.finalUrl || page.url });
      }
    }
    for (const b of page.copy.bullets || []) {
      if (!allBullets.includes(b)) allBullets.push(b);
    }
    for (const mc of page.copy.microcopy || []) {
      if (!allMicrocopy.includes(mc)) allMicrocopy.push(mc);
    }
    if (page.copy.visibleText) {
      corpusChunks.push(page.copy.visibleText);
    }
  }

  const avgFleschKincaid =
    totalWords > 0 ? Number((weightedGradeSum / totalWords).toFixed(1)) : 0;
  const youWeRatio = Number((totalYou / Math.max(1, totalWe)).toFixed(2));
  const slopDensityPer1kWords =
    totalWords > 0 ? Number(((totalSlopHits / totalWords) * 1000).toFixed(2)) : 0;
  const topSlopPhrases = Array.from(slopMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([phrase, count]) => ({ phrase, count }));

  // Aggregate Conversion & Forms
  const ctasMap = new Map();
  const forms = [];
  const announcementBars = new Set();
  const checkoutSignals = new Set();

  for (const page of okPages) {
    const conv = page.conversion;
    if (!conv) continue;
    for (const cta of conv.ctas || []) {
      const k = `${cta.text.toLowerCase()}::${cta.intent}`;
      if (!ctasMap.has(k)) {
        ctasMap.set(k, { ...cta, sourceUrl: page.finalUrl || page.url });
      }
    }
    for (const form of conv.forms || []) {
      forms.push({ ...form, sourceUrl: page.finalUrl || page.url });
    }
    for (const bar of conv.announcementBars || []) announcementBars.add(bar);
    for (const sig of conv.checkoutSignals || []) checkoutSignals.add(sig);
  }

  const uniqueCtas = Array.from(ctasMap.values());
  const lowFrictionCtaCount = uniqueCtas.filter((c) => c.friction === 'low_friction_value').length;
  const highFrictionCtaCount = uniqueCtas.filter((c) => c.friction === 'generic_high_friction').length;
  const avgFormFrictionIndex =
    forms.length > 0
      ? Math.round(forms.reduce((sum, f) => sum + f.formFrictionIndex, 0) / forms.length)
      : 0;
  const maxFormFrictionIndex =
    forms.length > 0 ? Math.max(...forms.map((f) => f.formFrictionIndex)) : 0;

  // Aggregate Pricing
  const tierMap = new Map();
  const priceMentions = [];
  const currencies = new Set();
  const billingCadences = new Set();
  const annualDiscounts = [];
  const trialMap = new Map();
  const guaranteeMap = new Map();
  let anyTransparentPricing = false;
  let anyDemoGated = false;

  for (const page of okPages) {
    const pr = page.pricing;
    if (!pr) continue;
    if (pr.hasTransparentPricing) anyTransparentPricing = true;
    if (pr.isDemoGated) anyDemoGated = true;
    for (const c of pr.currenciesFound || []) currencies.add(c);
    for (const bc of pr.billingCadences || []) billingCadences.add(bc);
    for (const t of pr.trials || []) {
      const k = t.toLowerCase();
      if (!trialMap.has(k)) trialMap.set(k, t);
    }
    for (const g of pr.guarantees || []) {
      const k = g.toLowerCase();
      if (!guaranteeMap.has(k)) guaranteeMap.set(k, g);
    }
    for (const d of pr.annualDiscounts || []) {
      if (!annualDiscounts.some((x) => x.text.toLowerCase() === d.text.toLowerCase())) {
        annualDiscounts.push(d);
      }
    }
    for (const tier of pr.tiers || []) {
      const tk = tier.name.toLowerCase();
      if (!tierMap.has(tk)) {
        tierMap.set(tk, { ...tier, sourceUrl: page.finalUrl || page.url });
      }
    }
    for (const pm of pr.priceMentions || []) {
      priceMentions.push({ ...pm, sourceUrl: page.finalUrl || page.url });
    }
  }

  const trials = Array.from(trialMap.values());
  const guarantees = Array.from(guaranteeMap.values());
  const tiers = Array.from(tierMap.values());
  const numericAmounts = [
    ...tiers.map((t) => t.amount).filter((n) => typeof n === 'number'),
    ...priceMentions.map((m) => m.amount).filter((n) => typeof n === 'number')
  ];

  // Aggregate Social Proof
  const customerLogos = new Set();
  const testimonials = [];
  const seenQuotes = new Set();
  const numericMetrics = [];
  const seenMetric = new Set();
  const reviewPlatformMap = new Map();
  const certifications = new Set();

  for (const page of okPages) {
    const sp = page.socialProof;
    if (!sp) continue;
    for (const l of sp.customerLogos || []) customerLogos.add(l);
    for (const t of sp.testimonials || []) {
      const qk = t.quote.toLowerCase();
      if (!seenQuotes.has(qk)) {
        seenQuotes.add(qk);
        testimonials.push({ ...t, sourceUrl: page.finalUrl || page.url });
      }
    }
    for (const nm of sp.numericMetrics || []) {
      const mk = nm.metric.toLowerCase();
      if (!seenMetric.has(mk)) {
        seenMetric.add(mk);
        numericMetrics.push({ ...nm, sourceUrl: page.finalUrl || page.url });
      }
    }
    for (const rp of sp.reviewPlatforms || []) {
      if (!reviewPlatformMap.has(rp.platform)) {
        reviewPlatformMap.set(rp.platform, rp);
      }
    }
    for (const cert of sp.certifications || []) certifications.add(cert);
  }

  // Aggregate MarTech
  const martechMap = new Map();
  for (const page of okPages) {
    for (const tool of page.martech?.detected || []) {
      if (!martechMap.has(tool.id)) {
        martechMap.set(tool.id, { ...tool, seenOnPages: [page.url] });
      } else {
        const existing = martechMap.get(tool.id);
        if (!existing.extractedId && tool.extractedId) existing.extractedId = tool.extractedId;
        existing.seenOnPages.push(page.url);
      }
    }
  }

  const detectedMartech = Array.from(martechMap.values());
  const martechByCategory = {};
  for (const cat of MARTECH_CATEGORIES) {
    martechByCategory[cat] = detectedMartech.filter((t) => t.category === cat);
  }

  // Aggregate SEO & GEO
  let seoScoreWeightedSum = 0;
  let seoWeightTotal = 0;
  let ttfbSum = 0;
  const jsonLdEntityTypes = new Set();
  const missingMetaDescUrls = [];
  const h1IssueUrls = [];

  for (const page of okPages) {
    const sg = page.seoGeo;
    if (!sg) continue;
    const weight = page.bucket === 'homepage' ? 2 : 1;
    seoScoreWeightedSum += sg.seoGeoReadinessScore * weight;
    seoWeightTotal += weight;
    ttfbSum += page.ttfbMs || 0;
    for (const t of sg.jsonLd?.entityTypes || []) jsonLdEntityTypes.add(t);
    if (!sg.metaDescription) missingMetaDescUrls.push(page.url);
    if (sg.headingsSummary?.h1Count !== 1) h1IssueUrls.push(page.url);
  }

  const avgSeoGeoScore =
    seoWeightTotal > 0 ? clamp100(seoScoreWeightedSum / seoWeightTotal) : 0;
  const avgTtfbMs = okPages.length > 0 ? Math.round(ttfbSum / okPages.length) : 0;

  // Hydration summary
  const hydrationFrameworks = new Set();
  const hydrationPlans = new Set();
  for (const page of okPages) {
    for (const fw of page.hydration?.frameworks || []) hydrationFrameworks.add(fw);
    for (const p of page.hydration?.discoveredPlans || []) hydrationPlans.add(p);
  }

  // Compute Composite Scores (0-100)
  let copyScore = 58;
  if (youWeRatio >= 1.5) copyScore += 15;
  else if (youWeRatio >= 1.0) copyScore += 8;
  else if (youWeRatio < 0.6) copyScore -= 8;

  if (avgFleschKincaid > 0 && avgFleschKincaid <= 9.5) copyScore += 10;
  else if (avgFleschKincaid <= 12) copyScore += 5;
  else if (avgFleschKincaid > 14) copyScore -= 8;

  if (allFaqs.length >= 3) copyScore += 8;
  if (numericMetrics.length >= 2) copyScore += 7;
  if (!homepage?.copy?.hero?.h1) copyScore -= 12;
  if (!homepage?.copy?.hero?.subheadline) copyScore -= 6;
  copyScore -= Math.min(32, Math.round(slopDensityPer1kWords * 3.2));
  const copyStrengthScore = clamp100(copyScore);

  let convScore = 44;
  if (uniqueCtas.length > 0) {
    const lowRatio = lowFrictionCtaCount / uniqueCtas.length;
    convScore += Math.round(lowRatio * 22);
  } else {
    convScore -= 15;
  }
  if (anyTransparentPricing) convScore += 14;
  else if (anyDemoGated) convScore -= 8;
  if (trials.length > 0) convScore += 8;
  if (guarantees.length > 0) convScore += 8;
  if (checkoutSignals.size > 0) convScore += 6;
  if (forms.length > 0) {
    convScore -= Math.round(avgFormFrictionIndex * 0.34);
  }
  const conversionArchitectureScore = clamp100(convScore);

  const seoGeoReadinessScore = avgSeoGeoScore;

  // Vulnerability Score: higher = easier to out-convert via counter-positioning
  let vulnRaw =
    100 -
    (copyStrengthScore * 0.35 +
      conversionArchitectureScore * 0.4 +
      seoGeoReadinessScore * 0.25);
  if (guarantees.length === 0) vulnRaw += 5;
  if (martechByCategory['A/B Testing & Personalization'].length === 0) vulnRaw += 4;
  if (!crawlResult.siteFiles?.llmsTxt?.present) vulnRaw += 3;
  const vulnerabilityScore = clamp100(vulnRaw);

  // Build Ranked Exploitable Weaknesses (strictly evidence-backed with sourceUrl!)
  const weaknesses = [];
  const homeUrl = homepage?.finalUrl || homepage?.url || crawlResult.meta.entryUrl;

  if (slopDensityPer1kWords >= 2.0 && topSlopPhrases.length > 0) {
    weaknesses.push({
      id: 'high-ai-slop-cliches',
      severity: slopDensityPer1kWords >= 5 ? 'critical' : 'high',
      category: 'Copy & Positioning',
      finding: `Heavy AI/SaaS cliché usage (${totalSlopHits} occurrences; ${slopDensityPer1kWords}/1k words) erodes buyer trust.`,
      evidenceSnippet: topSlopPhrases.slice(0, 4).map((s) => `"${s.phrase}" (${s.count}x)`).join(', '),
      sourceUrl: homeUrl,
      counterPlay:
        'Replace abstract buzzwords with concrete customer workflow numbers, specific timeframes, and verifiable proof.'
    });
  }

  if (youWeRatio < 1.2) {
    weaknesses.push({
      id: 'vendor-centric-pronouns',
      severity: youWeRatio < 0.7 ? 'high' : 'medium',
      category: 'Copy & Positioning',
      finding: `Vendor-centric copy ("we/our" dominates "you/your" with ratio ${youWeRatio}:1 across ${totalWords} words).`,
      evidenceSnippet: `you/your: ${totalYou} vs. we/our: ${totalWe}`,
      sourceUrl: homeUrl,
      counterPlay:
        'Flip opening sections to lead with the buyer’s job-to-be-done, current operational pain, and measurable outcome.'
    });
  }

  const highFrictionForm = forms.slice().sort((a, b) => b.formFrictionIndex - a.formFrictionIndex)[0];
  if (highFrictionForm && highFrictionForm.formFrictionIndex >= 45) {
    weaknesses.push({
      id: 'high-friction-lead-form',
      severity: highFrictionForm.formFrictionIndex >= 65 ? 'critical' : 'high',
      category: 'Conversion & Friction',
      finding: `Lead capture form imposes high friction (Index ${highFrictionForm.formFrictionIndex}/100, ${highFrictionForm.visibleFieldCount} visible fields${highFrictionForm.asksPhone ? ', demands phone number' : ''}).`,
      evidenceSnippet: `Submit CTA: "${highFrictionForm.submitText}" | Fields: ${highFrictionForm.fields.filter((f) => !f.hidden).map((f) => f.label || f.name).join(', ')}`,
      sourceUrl: highFrictionForm.sourceUrl,
      counterPlay:
        'Offer a 1-field work-email interactive sandbox or self-serve trial with zero phone gate upfront.'
    });
  }

  if (!anyTransparentPricing || anyDemoGated) {
    const pricingPage = okPages.find((p) => p.bucket === 'pricing') || homepage;
    weaknesses.push({
      id: 'opaque-or-gated-pricing',
      severity: !anyTransparentPricing ? 'high' : 'medium',
      category: 'Pricing & Risk Reversal',
      finding: !anyTransparentPricing
        ? 'No transparent numeric pricing published; buyers face sales-gate friction before evaluating fit.'
        : 'Enterprise/high-tier pricing hides behind custom sales demo gates.',
      evidenceSnippet: anyDemoGated ? 'Detected "Contact Sales" / "Book a Demo" pricing gate' : 'Zero numeric tier prices extracted',
      sourceUrl: pricingPage?.finalUrl || homeUrl,
      counterPlay:
        'Publish crystal-clear anchor pricing or an instant ROI/cost calculator so evaluators can champion internally without a sales call.'
    });
  }

  if (guarantees.length === 0) {
    const pricingPage = okPages.find((p) => p.bucket === 'pricing') || homepage;
    weaknesses.push({
      id: 'missing-risk-reversal',
      severity: 'high',
      category: 'Pricing & Risk Reversal',
      finding: 'No explicit money-back guarantee, SLA, or risk-reversal terms found on crawled pages.',
      evidenceSnippet: '0 guarantee/refund clauses extracted across pricing & homepage copy',
      sourceUrl: pricingPage?.finalUrl || homeUrl,
      counterPlay:
        'De-risk buyer anxiety with a prominent 30-day unconditional guarantee, migration promise, or no-lock-in SLA.'
    });
  }

  if (highFrictionCtaCount > lowFrictionCtaCount) {
    weaknesses.push({
      id: 'generic-high-friction-ctas',
      severity: 'medium',
      category: 'Conversion & Friction',
      finding: `CTAs skew generic/high-friction (${highFrictionCtaCount} generic/demo CTAs vs. ${lowFrictionCtaCount} low-friction value CTAs).`,
      evidenceSnippet: uniqueCtas
        .filter((c) => c.friction === 'generic_high_friction')
        .slice(0, 4)
        .map((c) => `"${c.text}"`)
        .join(', '),
      sourceUrl: homeUrl,
      counterPlay:
        'Use value-specific CTAs tied to immediate micro-outcomes (e.g., "Audit My Funnel Free in 60s").'
    });
  }

  if (certifications.size === 0 || (testimonials.length === 0 && numericMetrics.length === 0)) {
    weaknesses.push({
      id: 'thin-trust-and-proof',
      severity: 'high',
      category: 'Social Proof & Trust',
      finding: `Proof gap detected (${testimonials.length} attributed testimonials, ${certifications.size} security certifications).`,
      evidenceSnippet: `Logos: ${customerLogos.size}, Testimonials: ${testimonials.length}, Certifications: ${certifications.size}`,
      sourceUrl: homeUrl,
      counterPlay:
        'Anchor every hero claim with an attributed customer metric quote and visible compliance badges (SOC 2 / GDPR).'
    });
  }

  if (!crawlResult.siteFiles?.llmsTxt?.present) {
    weaknesses.push({
      id: 'missing-llms-txt-geo-gap',
      severity: 'medium',
      category: 'SEO & GEO',
      finding: 'Missing /llms.txt AI-discovery manifest and/or thin structured AI-search schema.',
      evidenceSnippet: `/llms.txt absent | JSON-LD types: ${jsonLdEntityTypes.size > 0 ? [...jsonLdEntityTypes].join(', ') : 'none'}`,
      sourceUrl: `${crawlResult.meta.origin}/llms.txt`,
      counterPlay:
        'Publish /llms.txt + dense FAQPage/SoftwareApplication JSON-LD to capture ChatGPT, Perplexity, and Gemini citations first.'
    });
  }

  if (martechByCategory['A/B Testing & Personalization'].length === 0) {
    weaknesses.push({
      id: 'no-ab-testing-stack',
      severity: 'medium',
      category: 'MarTech & Experimentation',
      finding: 'No client-side A/B testing or personalization scripts detected — funnel copy is likely static.',
      evidenceSnippet: '0 experimentation tools matched out of Optimizely/VWO/Statsig/LaunchDarkly/Mutiny',
      sourceUrl: homeUrl,
      counterPlay:
        'Out-iterate the rival by launching rapid headline/offer tests around their unaddressed objections.'
    });
  }

  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  weaknesses.sort((a, b) => (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9));

  const marketSophistication = inferMarketSophistication({
    hasDirectSimpleClaim: Boolean(homepage?.copy?.hero?.h1),
    hasMetricProofClaims: numericMetrics.length >= 2,
    hasNamedMechanism: /\b(engine|framework|protocol|architecture|system|copilot|autopilot)\b/i.test(
      homepage?.copy?.hero?.subheadline || ''
    ),
    hasComparisonPages: bucketsVisited.includes('comparison'),
    slopDensity: slopDensityPer1kWords,
    competitorMentions: /\b(alternative|vs\.?|unlike|switch from)\b/i.test(corpusChunks.join(' '))
  });

  const inferredTrafficChannels = inferTrafficChannels(detectedMartech, avgSeoGeoScore, okPages);

  return {
    schemaVersion: '1.0.0',
    meta: {
      ...crawlResult.meta,
      pagesCrawled: crawlResult.crawlSummary.pagesCrawled,
      pagesSucceeded: okPages.length,
      pagesFailed: crawlResult.crawlSummary.pagesFailed,
      avgTtfbMs,
      bucketsVisited,
      missingCriticalBuckets
    },
    scores: {
      copyStrengthScore,
      conversionArchitectureScore,
      seoGeoReadinessScore,
      vulnerabilityScore
    },
    positioning: {
      homepageUrl: homeUrl,
      pageTitle: homepage?.seoGeo?.title || null,
      heroH1: homepage?.copy?.hero?.h1 || null,
      heroSubheadline: homepage?.copy?.hero?.subheadline || null,
      heroPrimaryCta: homepage?.copy?.hero?.primaryCtaText || null,
      marketSophistication,
      inferredTrafficChannels
    },
    copyIntelligence: {
      totalWords,
      avgFleschKincaid,
      youCount: totalYou,
      weCount: totalWe,
      youWeRatio,
      slopHitCount: totalSlopHits,
      slopDensityPer1kWords,
      topSlopPhrases,
      faqCount: allFaqs.length,
      faqs: allFaqs.slice(0, 20),
      keyBullets: allBullets.slice(0, 25),
      microcopy: allMicrocopy.slice(0, 15),
      corpusText: corpusChunks.join('\n\n')
    },
    conversionIntelligence: {
      ctaCount: uniqueCtas.length,
      lowFrictionCtaCount,
      highFrictionCtaCount,
      ctas: uniqueCtas.slice(0, 30),
      formCount: forms.length,
      avgFormFrictionIndex,
      maxFormFrictionIndex,
      forms,
      announcementBars: [...announcementBars],
      checkoutSignals: [...checkoutSignals]
    },
    pricingIntelligence: {
      hasTransparentPricing: anyTransparentPricing,
      isDemoGated: anyDemoGated,
      currenciesFound: [...currencies],
      minPrice: numericAmounts.length > 0 ? Math.min(...numericAmounts) : null,
      maxPrice: numericAmounts.length > 0 ? Math.max(...numericAmounts) : null,
      billingCadences: [...billingCadences],
      tiers,
      annualDiscounts,
      trials,
      guarantees
    },
    socialProofIntelligence: {
      customerLogos: [...customerLogos],
      testimonials: testimonials.slice(0, 15),
      numericMetrics: numericMetrics.slice(0, 15),
      reviewPlatforms: Array.from(reviewPlatformMap.values()),
      certifications: [...certifications]
    },
    martechIntelligence: {
      totalDetected: detectedMartech.length,
      catalogSize: crawlResult.pages.find((p) => p.martech)?.martech?.catalogSize || 90,
      detected: detectedMartech,
      byCategory: martechByCategory
    },
    seoGeoIntelligence: {
      seoGeoReadinessScore,
      llmsTxtPresent: Boolean(crawlResult.siteFiles?.llmsTxt?.present),
      llmsFullTxtPresent: Boolean(crawlResult.siteFiles?.llmsFullTxt?.present),
      sitemapPresent: Boolean(crawlResult.siteFiles?.sitemap?.present),
      sitemapUrlsDiscovered: crawlResult.siteFiles?.sitemap?.discoveredCount || 0,
      robotsPresent: Boolean(crawlResult.siteFiles?.robots?.present),
      jsonLdEntityTypes: [...jsonLdEntityTypes],
      missingMetaDescCount: missingMetaDescUrls.length,
      h1IssueCount: h1IssueUrls.length
    },
    designTokens: crawlResult.designTokens,
    hydrationIntelligence: {
      frameworks: [...hydrationFrameworks],
      discoveredPlans: [...hydrationPlans]
    },
    exploitableWeaknesses: weaknesses,
    pageInventory: (crawlResult.pages || []).map((p) => ({
      url: p.finalUrl || p.url,
      bucket: p.bucket,
      status: p.status,
      ok: p.ok,
      ttfbMs: p.ttfbMs,
      wordCount: p.copy?.metrics?.wordCount || 0,
      seoGeoScore: p.seoGeo?.seoGeoReadinessScore || 0,
      error: p.error || null
    })),
    warnings: crawlResult.crawlSummary.warnings || []
  };
}
