/**
 * Multi-Competitor Battlecard Diff Engine.
 * Compares 2 to 5 synthesized xray-report.json dossiers side-by-side to reveal
 * positioning collisions, pricing spread, MarTech/ad overlap, trust gaps, and
 * uncontested white-space opportunities.
 */

/**
 * Compare 2-5 competitor X-Ray reports and compute comparative battlecard intelligence.
 * @param {Array<any>} reports
 */
export function compareCompetitors(reports) {
  if (!Array.isArray(reports) || reports.length < 2) {
    throw new Error('compareCompetitors requires at least 2 competitor X-Ray reports.');
  }
  if (reports.length > 5) {
    throw new Error('compareCompetitors supports up to 5 competitors at a time.');
  }

  const competitors = reports.map((r) => ({
    domain: r.meta.domain,
    origin: r.meta.origin,
    scores: r.scores,
    heroH1: r.positioning.heroH1,
    heroSubheadline: r.positioning.heroSubheadline,
    heroPrimaryCta: r.positioning.heroPrimaryCta,
    sophisticationLevel: r.positioning.marketSophistication?.level || 3,
    sophisticationLabel: r.positioning.marketSophistication?.label || 'Stage 3',
    trafficChannels: (r.positioning.inferredTrafficChannels || []).map((c) => c.channel),
    youWeRatio: r.copyIntelligence.youWeRatio,
    avgFleschKincaid: r.copyIntelligence.avgFleschKincaid,
    slopDensityPer1kWords: r.copyIntelligence.slopDensityPer1kWords,
    avgFormFrictionIndex: r.conversionIntelligence.avgFormFrictionIndex,
    maxFormFrictionIndex: r.conversionIntelligence.maxFormFrictionIndex,
    hasTransparentPricing: r.pricingIntelligence.hasTransparentPricing,
    isDemoGated: r.pricingIntelligence.isDemoGated,
    minPrice: r.pricingIntelligence.minPrice,
    maxPrice: r.pricingIntelligence.maxPrice,
    currenciesFound: r.pricingIntelligence.currenciesFound,
    tiersCount: r.pricingIntelligence.tiers.length,
    trials: r.pricingIntelligence.trials,
    guarantees: r.pricingIntelligence.guarantees,
    logosCount: r.socialProofIntelligence.customerLogos.length,
    testimonialsCount: r.socialProofIntelligence.testimonials.length,
    metricsCount: r.socialProofIntelligence.numericMetrics.length,
    certifications: r.socialProofIntelligence.certifications,
    reviewPlatforms: r.socialProofIntelligence.reviewPlatforms,
    martechCount: r.martechIntelligence.totalDetected,
    llmsTxtPresent: r.seoGeoIntelligence.llmsTxtPresent,
    jsonLdEntityTypes: r.seoGeoIntelligence.jsonLdEntityTypes
  }));

  // 1. MarTech & Paid Ad Channel Overlap Matrix
  const allToolMap = new Map();
  for (const report of reports) {
    for (const tool of report.martechIntelligence.detected || []) {
      if (!allToolMap.has(tool.id)) {
        allToolMap.set(tool.id, {
          id: tool.id,
          name: tool.name,
          category: tool.category,
          usedByDomains: []
        });
      }
      allToolMap.get(tool.id).usedByDomains.push(report.meta.domain);
    }
  }

  const martechOverlap = Array.from(allToolMap.values()).sort(
    (a, b) => b.usedByDomains.length - a.usedByDomains.length || a.category.localeCompare(b.category)
  );

  // 2. Shared clichés across competitors (must-avoid list)
  const sharedSlopMap = new Map();
  for (const report of reports) {
    for (const s of report.copyIntelligence.topSlopPhrases || []) {
      sharedSlopMap.set(s.phrase, (sharedSlopMap.get(s.phrase) || 0) + s.count);
    }
  }
  const industryCliches = Array.from(sharedSlopMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([phrase, totalHits]) => ({ phrase, totalHits }));

  // 3. Pricing Spread Summary
  const allMinPrices = competitors.map((c) => c.minPrice).filter((n) => typeof n === 'number');
  const allMaxPrices = competitors.map((c) => c.maxPrice).filter((n) => typeof n === 'number');
  const pricingSpread = {
    lowestObservedPrice: allMinPrices.length > 0 ? Math.min(...allMinPrices) : null,
    highestObservedPrice: allMaxPrices.length > 0 ? Math.max(...allMaxPrices) : null,
    transparentCount: competitors.filter((c) => c.hasTransparentPricing).length,
    demoGatedCount: competitors.filter((c) => c.isDemoGated).length,
    withGuaranteesCount: competitors.filter((c) => c.guarantees.length > 0).length,
    withFreeTrialsCount: competitors.filter((c) => c.trials.length > 0).length
  };

  // 4. White-Space Opportunity Detection (gaps none or few competitors address)
  const whiteSpaceOpportunities = [];

  if (pricingSpread.withGuaranteesCount === 0) {
    whiteSpaceOpportunities.push({
      area: 'Risk Reversal & Guarantee Vacuum',
      gapStatus: 'UNCLAIMED (0/' + competitors.length + ' competitors)',
      opportunity:
        'None of the analyzed competitors offer a visible money-back guarantee or SLA risk-reversal. Leading with an explicit 30-day unconditional guarantee creates instant buyer safety.'
    });
  } else if (pricingSpread.withGuaranteesCount < competitors.length) {
    whiteSpaceOpportunities.push({
      area: 'Stronger Risk Reversal',
      gapStatus: `PARTIAL (${pricingSpread.withGuaranteesCount}/${competitors.length} competitors)`,
      opportunity:
        'Only part of the field offers explicit risk reversal; out-guarantee rivals on migration speed and refund clarity.'
    });
  }

  if (pricingSpread.transparentCount < competitors.length) {
    whiteSpaceOpportunities.push({
      area: 'Radical Pricing Transparency',
      gapStatus: `${competitors.length - pricingSpread.transparentCount}/${competitors.length} competitors hide or gate pricing`,
      opportunity:
        'Publish exact tier pricing + an interactive ROI calculator so buyers do not have to book a sales discovery call just to learn cost.'
    });
  }

  const llmsCount = competitors.filter((c) => c.llmsTxtPresent).length;
  if (llmsCount < competitors.length) {
    whiteSpaceOpportunities.push({
      area: 'AI-Search / GEO First-Mover Gap',
      gapStatus: `${competitors.length - llmsCount}/${competitors.length} competitors lack /llms.txt`,
      opportunity:
        'Deploy /llms.txt + rich FAQPage & SoftwareApplication JSON-LD to capture ChatGPT, Perplexity, and Gemini recommendation share before rivals catch up.'
    });
  }

  const highFrictionFormsCount = competitors.filter((c) => c.maxFormFrictionIndex >= 45).length;
  if (highFrictionFormsCount > 0) {
    whiteSpaceOpportunities.push({
      area: 'Zero-Friction Self-Serve Entry',
      gapStatus: `${highFrictionFormsCount}/${competitors.length} competitors impose high-friction forms`,
      opportunity:
        'Replace multi-field demo gates with 1-field work-email entry or a live ungated interactive preview.'
    });
  }

  const anyAbTesting = martechOverlap.some((t) => t.category === 'A/B Testing & Personalization');
  if (!anyAbTesting) {
    whiteSpaceOpportunities.push({
      area: 'Experimentation Velocity Advantage',
      gapStatus: `UNCLAIMED (0/${competitors.length} run client A/B testing tools)`,
      opportunity:
        'Rivals appear to run static funnels without Optimizely/VWO/Statsig testing — rapid messaging experimentation can out-convert them quickly.'
    });
  }

  const anySoc2 = competitors.some((c) => c.certifications.some((cert) => /SOC|ISO|HIPAA/i.test(cert)));
  if (!anySoc2) {
    whiteSpaceOpportunities.push({
      area: 'Visible Security & Compliance Trust Anchor',
      gapStatus: `UNCLAIMED (0/${competitors.length} surface SOC 2 / ISO / HIPAA badges)`,
      opportunity:
        'Showcase security certifications and data privacy commitments directly beside pricing and signup CTAs.'
    });
  }

  // Identify most vulnerable rival & strongest benchmark
  const sortedByVuln = competitors.slice().sort((a, b) => b.scores.vulnerabilityScore - a.scores.vulnerabilityScore);
  const mostVulnerable = sortedByVuln[0];
  const strongestRival = sortedByVuln[sortedByVuln.length - 1];

  return {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    competitorCount: competitors.length,
    competitors,
    pricingSpread,
    martechOverlap,
    industryCliches,
    whiteSpaceOpportunities,
    strategicVerdict: {
      mostVulnerableDomain: mostVulnerable.domain,
      mostVulnerableScore: mostVulnerable.scores.vulnerabilityScore,
      strongestBenchmarkDomain: strongestRival.domain,
      strongestBenchmarkVulnerabilityScore: strongestRival.scores.vulnerabilityScore,
      recommendedWedge:
        whiteSpaceOpportunities[0]?.opportunity ||
        'Lead with buyer-centric pain-first copy, transparent pricing, and low-friction proof.'
    }
  };
}
