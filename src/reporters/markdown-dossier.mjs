/**
 * Generates clean, scannable Markdown Executive Intelligence Dossier from xray-report.json.
 */

function esc(str) {
  return String(str ?? '—').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

/**
 * Format a synthesized xray-report.json object into an executive Markdown dossier.
 * @param {any} report
 * @returns {string}
 */
export function renderMarkdownDossier(report) {
  const m = report.meta;
  const s = report.scores;
  const pos = report.positioning;
  const cp = report.copyIntelligence;
  const conv = report.conversionIntelligence;
  const pr = report.pricingIntelligence;
  const sp = report.socialProofIntelligence;
  const mt = report.martechIntelligence;
  const sg = report.seoGeoIntelligence;
  const dt = report.designTokens || {};
  const hy = report.hydrationIntelligence || {};

  const out = [];

  out.push(`# Competitor X-Ray Intelligence Dossier: \`${m.domain}\``);
  out.push('');
  out.push(`> **Target Origin:** ${m.origin} | **Crawled:** ${m.crawledAt} | **Pages Succeeded:** ${m.pagesSucceeded}/${m.pagesCrawled} | **Avg TTFB:** ${m.avgTtfbMs}ms`);
  out.push('');
  out.push('---');
  out.push('');

  // 1. Scorecard
  out.push('## 1. Executive Scorecard (0–100)');
  out.push('');
  out.push('| Dimension | Score | Interpretation |');
  out.push('| --- | ---: | --- |');
  out.push(`| **Copy Strength** | **${s.copyStrengthScore} / 100** | ${cp.youWeRatio}:1 you:we ratio, FK Grade ${cp.avgFleschKincaid}, ${cp.slopDensityPer1kWords} clichés/1k words |`);
  out.push(`| **Conversion Architecture** | **${s.conversionArchitectureScore} / 100** | ${conv.lowFrictionCtaCount} low-friction vs ${conv.highFrictionCtaCount} generic CTAs; max form friction ${conv.maxFormFrictionIndex}/100 |`);
  out.push(`| **SEO & GEO Readiness** | **${s.seoGeoReadinessScore} / 100** | \`/llms.txt\`: ${sg.llmsTxtPresent ? 'Present' : 'Missing'} · JSON-LD: ${sg.jsonLdEntityTypes.length} types |`);
  out.push(`| **Exploitable Vulnerability** | **${s.vulnerabilityScore} / 100** | Higher score = easier to out-convert via counter-positioning |`);
  out.push('');

  // 2. Positioning & Traffic
  out.push('## 2. Positioning, Hero Messaging & Inferred Channels');
  out.push('');
  out.push(`- **Homepage Title:** ${pos.pageTitle || 'N/A'}`);
  out.push(`- **Hero H1:** ${pos.heroH1 ? `"${pos.heroH1}"` : 'Not detected'}`);
  out.push(`- **Hero Subheadline:** ${pos.heroSubheadline ? `"${pos.heroSubheadline}"` : 'Not detected'}`);
  out.push(`- **Hero Primary CTA:** ${pos.heroPrimaryCta ? `\`${pos.heroPrimaryCta}\`` : 'Not detected'}`);
  out.push(`- **Schwartz Sophistication:** ${pos.marketSophistication?.label || `Stage ${pos.marketSophistication?.level}`}`);
  out.push(`  - *Rationale:* ${pos.marketSophistication?.rationale}`);
  out.push(`- **Funnel Buckets Covered:** ${m.bucketsVisited.join(', ') || 'None'}`);
  if (m.missingCriticalBuckets?.length) {
    out.push(`- **Missing Funnel Pages:** ${m.missingCriticalBuckets.join(', ')}`);
  }
  out.push('');
  out.push('### Inferred Acquisition Channels');
  out.push('');
  for (const ch of pos.inferredTrafficChannels || []) {
    out.push(`- **${ch.channel}** (*${ch.confidence} confidence*) — ${ch.evidence}`);
  }
  out.push('');

  // 3. Top Exploitable Weaknesses
  out.push('## 3. Ranked Exploitable Weaknesses (Evidence-Cited)');
  out.push('');
  if (!report.exploitableWeaknesses?.length) {
    out.push('No major automated weaknesses detected. Focus differentiation on sharper mechanism proof.');
  } else {
    for (const [idx, w] of report.exploitableWeaknesses.entries()) {
      out.push(`### ${idx + 1}. [${w.severity.toUpperCase()}] ${w.finding}`);
      out.push(`- **Category:** ${w.category}`);
      out.push(`- **Evidence Snippet:** \`${w.evidenceSnippet}\``);
      out.push(`- **Source URL:** ${w.sourceUrl}`);
      out.push(`- **Counter-Positioning Play:** ${w.counterPlay}`);
      out.push('');
    }
  }

  // 4. Copywriting & Messaging Forensics
  out.push('## 4. Copywriting & Messaging Forensics');
  out.push('');
  out.push(`- **Total Words Analyzed:** ${cp.totalWords}`);
  out.push(`- **Flesch-Kincaid Grade:** ${cp.avgFleschKincaid}`);
  out.push(`- **Customer-Centricity (` + '`you:we`' + ` Ratio):** ${cp.youWeRatio}:1 (\`you/your\`: ${cp.youCount}, \`we/our\`: ${cp.weCount})`);
  out.push(`- **AI-Slop Clichés:** ${cp.slopHitCount} hits (${cp.slopDensityPer1kWords} per 1,000 words)`);
  if (cp.topSlopPhrases?.length) {
    out.push(`  - *Flagged Clichés:* ${cp.topSlopPhrases.map((p) => `\`${p.phrase}\` (${p.count}x)`).join(', ')}`);
  }
  out.push(`- **Extracted FAQs:** ${cp.faqCount}`);
  out.push('');

  // 5. Conversion & Form Friction
  out.push('## 5. Conversion Architecture & Form Friction Audit');
  out.push('');
  out.push(`- **Unique CTAs:** ${conv.ctaCount} (${conv.lowFrictionCtaCount} low-friction value vs. ${conv.highFrictionCtaCount} generic/high-friction)`);
  out.push(`- **Forms Audited:** ${conv.formCount} (Avg Friction Index: ${conv.avgFormFrictionIndex}/100, Max: ${conv.maxFormFrictionIndex}/100)`);
  if (conv.checkoutSignals?.length) {
    out.push(`- **Checkout / Onboarding Signals:** ${conv.checkoutSignals.join(', ')}`);
  }
  if (conv.forms?.length) {
    out.push('');
    out.push('| Form URL | Visible Fields | Required | Asks Phone | Asks Card | Submit Label | Friction Index |');
    out.push('| --- | ---: | ---: | --- | --- | --- | ---: |');
    for (const f of conv.forms) {
      out.push(
        `| ${esc(f.sourceUrl)} | ${f.visibleFieldCount} | ${f.requiredFieldCount} | ${f.asksPhone ? 'Yes' : 'No'} | ${f.asksCreditCard ? 'Yes' : 'No'} | ${esc(f.submitText)} | **${f.formFrictionIndex}/100** |`
      );
    }
  }
  out.push('');

  // 6. Pricing & Risk Reversal
  out.push('## 6. Pricing Psychology & Risk Reversal');
  out.push('');
  out.push(`- **Transparent Pricing:** ${pr.hasTransparentPricing ? 'Yes' : 'No'} | **Demo-Gated:** ${pr.isDemoGated ? 'Yes' : 'No'}`);
  out.push(`- **Currencies:** ${pr.currenciesFound.join(', ') || 'None detected'} | **Spread:** ${pr.minPrice !== null ? `${pr.minPrice} – ${pr.maxPrice}` : 'N/A'}`);
  out.push(`- **Billing Cadences:** ${pr.billingCadences.join(', ') || 'None detected'}`);
  out.push(`- **Trials:** ${pr.trials.join(', ') || 'None detected'}`);
  out.push(`- **Guarantees / Risk Reversal:** ${pr.guarantees.join(', ') || 'None detected'}`);
  if (pr.tiers?.length) {
    out.push('');
    out.push('| Tier Name | Price | Cadence | Highlighted | Features Listed | CTA |');
    out.push('| --- | --- | --- | --- | ---: | --- |');
    for (const t of pr.tiers) {
      out.push(
        `| ${esc(t.name)} | ${esc(t.priceRaw)} | ${esc(t.cadence)} | ${t.highlighted ? 'Yes' : 'No'} | ${t.featuresCount} | ${esc(t.ctaText)} |`
      );
    }
  }
  out.push('');

  // 7. Social Proof & Trust
  out.push('## 7. Social Proof & Trust Signals');
  out.push('');
  out.push(`- **Customer Logos (${sp.customerLogos.length}):** ${sp.customerLogos.join(', ') || 'None extracted'}`);
  out.push(`- **Review Platforms:** ${sp.reviewPlatforms.map((r) => `${r.platform}${r.rating ? ` (${r.rating})` : ''}`).join(', ') || 'None detected'}`);
  out.push(`- **Compliance & Security Badges:** ${sp.certifications.join(', ') || 'None detected'}`);
  out.push(`- **Attributed Testimonials:** ${sp.testimonials.length} | **Numeric Claims:** ${sp.numericMetrics.length}`);
  if (sp.testimonials.length) {
    out.push('');
    for (const t of sp.testimonials.slice(0, 4)) {
      out.push(`> "${t.quote}" — *${t.attribution || 'Unattributed'}*`);
      out.push('');
    }
  }

  // 8. MarTech & Ad-Pixel Fingerprint
  out.push(`## 8. MarTech & Ad-Pixel Stack (${mt.totalDetected} detected / ${mt.catalogSize} signatures checked)`);
  out.push('');
  if (mt.detected.length === 0) {
    out.push('No MarTech signatures matched in static HTML/headers.');
  } else {
    out.push('| Category | Tool | Extracted ID | Match Source | Strategic Clue |');
    out.push('| --- | --- | --- | --- | --- |');
    for (const tool of mt.detected) {
      out.push(
        `| ${esc(tool.category)} | **${esc(tool.name)}** | ${tool.extractedId ? `\`${esc(tool.extractedId)}\`` : '—'} | \`${esc(tool.matchSource)}\` | ${esc(tool.strategicSignal)} |`
      );
    }
  }
  out.push('');

  // 9. SEO, GEO, Design Tokens & Hydration
  out.push('## 9. Technical SEO, GEO, Design DNA & Hydration');
  out.push('');
  out.push(`- **SEO/GEO Readiness Score:** ${sg.seoGeoReadinessScore}/100`);
  out.push(`- **Robots / Sitemap / llms.txt:** \`robots.txt\` (${sg.robotsPresent ? 'Yes' : 'No'}), \`sitemap.xml\` (${sg.sitemapPresent ? `Yes, ${sg.sitemapUrlsDiscovered} URLs` : 'No'}), \`/llms.txt\` (${sg.llmsTxtPresent ? 'Yes' : 'No'})`);
  out.push(`- **JSON-LD Entities:** ${sg.jsonLdEntityTypes.join(', ') || 'None'}`);
  out.push(`- **Design Fonts:** ${(dt.fontFamilies || []).join(', ') || 'System defaults'} | **Dark Mode Cues:** ${dt.darkModeCues?.detected ? 'Yes' : 'No'}`);
  out.push(`- **Top Colors:** ${(dt.topColors || []).slice(0, 6).map((c) => `\`${c.color}\` (${c.count})`).join(', ') || 'None extracted'}`);
  out.push(`- **Hydration State:** ${(hy.frameworks || []).join(', ') || 'None'}`);
  out.push('');

  // 10. Crawled Pages Inventory
  out.push('## 10. Crawled Page Inventory');
  out.push('');
  out.push('| Bucket | Status | TTFB | Words | SEO/GEO | URL |');
  out.push('| --- | ---: | ---: | ---: | ---: | --- |');
  for (const p of report.pageInventory || []) {
    out.push(
      `| \`${esc(p.bucket)}\` | ${p.status} | ${p.ttfbMs}ms | ${p.wordCount} | ${p.seoGeoScore}/100 | ${esc(p.url)} |`
    );
  }
  out.push('');

  return out.join('\n');
}
