/**
 * Generates clean, scannable Markdown Multi-Competitor Battlecard Matrix.
 */

function esc(str) {
  return String(str ?? '—').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

/**
 * Render comparative battlecard intelligence into Markdown.
 * @param {any} diff
 * @returns {string}
 */
export function renderMarkdownBattlecard(diff) {
  const out = [];
  const domains = diff.competitors.map((c) => c.domain);

  out.push(`# Competitive Battlecard Matrix (${diff.competitorCount} Competitors)`);
  out.push('');
  out.push(`> **Competitors:** ${domains.map((d) => `\`${d}\``).join(' vs. ')} | **Generated:** ${diff.generatedAt}`);
  out.push('');
  out.push('---');
  out.push('');

  // 1. Executive Comparison Table
  out.push('## 1. Executive Scorecard & Positioning Matrix');
  out.push('');
  out.push('| Metric | ' + domains.map((d) => `\`${d}\``).join(' | ') + ' |');
  out.push('| --- | ' + domains.map(() => '---').join(' | ') + ' |');

  const row = (label, fn) => {
    out.push(`| **${label}** | ${diff.competitors.map(fn).map(esc).join(' | ')} |`);
  };

  row('Copy Strength (0–100)', (c) => `${c.scores.copyStrengthScore}`);
  row('Conversion Arch (0–100)', (c) => `${c.scores.conversionArchitectureScore}`);
  row('SEO & GEO (0–100)', (c) => `${c.scores.seoGeoReadinessScore}`);
  row('Vulnerability (0–100)', (c) => `**${c.scores.vulnerabilityScore}**`);
  row('Hero H1', (c) => c.heroH1 || 'N/A');
  row('Primary CTA', (c) => c.heroPrimaryCta || 'N/A');
  row('Schwartz Level', (c) => `Stage ${c.sophisticationLevel}`);
  row('You:We Ratio', (c) => `${c.youWeRatio}:1`);
  row('AI-Slop / 1k Words', (c) => `${c.slopDensityPer1kWords}`);
  row('Max Form Friction', (c) => `${c.maxFormFrictionIndex}/100`);
  out.push('');

  // 2. Pricing & Risk Reversal Spread
  out.push('## 2. Pricing & Risk-Reversal Comparison');
  out.push('');
  out.push('| Dimension | ' + domains.map((d) => `\`${d}\``).join(' | ') + ' |');
  out.push('| --- | ' + domains.map(() => '---').join(' | ') + ' |');
  row('Transparent Pricing', (c) => (c.hasTransparentPricing ? 'Yes' : 'No (Gated)'));
  row('Price Spread', (c) =>
    c.minPrice !== null ? `${c.currenciesFound.join('/')} ${c.minPrice} – ${c.maxPrice}` : 'Opaque'
  );
  row('Tier Count', (c) => `${c.tiersCount}`);
  row('Trials', (c) => (c.trials.length ? c.trials.join(', ') : 'None'));
  row('Guarantees', (c) => (c.guarantees.length ? c.guarantees.join(', ') : 'None'));
  out.push('');

  // 3. Trust, Social Proof & GEO Comparison
  out.push('## 3. Social Proof & Technical GEO Comparison');
  out.push('');
  out.push('| Signal | ' + domains.map((d) => `\`${d}\``).join(' | ') + ' |');
  out.push('| --- | ' + domains.map(() => '---').join(' | ') + ' |');
  row('Customer Logos', (c) => `${c.logosCount}`);
  row('Testimonials', (c) => `${c.testimonialsCount}`);
  row('Numeric Claims', (c) => `${c.metricsCount}`);
  row('Certifications', (c) => (c.certifications.length ? c.certifications.join(', ') : 'None'));
  row('Review Platforms', (c) =>
    c.reviewPlatforms.length
      ? c.reviewPlatforms.map((r) => `${r.platform}${r.rating ? ` (${r.rating})` : ''}`).join(', ')
      : 'None'
  );
  row('`/llms.txt` Present', (c) => (c.llmsTxtPresent ? 'Yes' : 'No'));
  row('MarTech Detected', (c) => `${c.martechCount} tools`);
  row('Traffic Channels', (c) => c.trafficChannels.join(', '));
  out.push('');

  // 4. MarTech & Ad-Pixel Overlap Matrix
  out.push('## 4. MarTech & Paid Ad Channel Overlap');
  out.push('');
  if (diff.martechOverlap.length === 0) {
    out.push('No MarTech tools detected across competitors.');
  } else {
    out.push('| Category | Tool | ' + domains.map((d) => `\`${d}\``).join(' | ') + ' |');
    out.push('| --- | --- | ' + domains.map(() => ':---:').join(' | ') + ' |');
    for (const tool of diff.martechOverlap) {
      const cells = domains.map((d) => (tool.usedByDomains.includes(d) ? '✓' : '—'));
      out.push(`| ${esc(tool.category)} | **${esc(tool.name)}** | ${cells.join(' | ')} |`);
    }
  }
  out.push('');

  // 5. White-Space Opportunity Map
  out.push('## 5. White-Space Opportunity Map (Unclaimed Angles)');
  out.push('');
  for (const [idx, ws] of diff.whiteSpaceOpportunities.entries()) {
    out.push(`### ${idx + 1}. ${ws.area} (*${ws.gapStatus}*)`);
    out.push(`- ${ws.opportunity}`);
    out.push('');
  }

  // 6. Cliché Avoidance & Strategic Verdict
  out.push('## 6. Strategic Verdict & Cliché Blacklist');
  out.push('');
  out.push(`- **Most Vulnerable Target:** \`${diff.strategicVerdict.mostVulnerableDomain}\` (Vulnerability: **${diff.strategicVerdict.mostVulnerableScore}/100**)`);
  out.push(`- **Strongest Benchmark:** \`${diff.strategicVerdict.strongestBenchmarkDomain}\` (Vulnerability: **${diff.strategicVerdict.strongestBenchmarkVulnerabilityScore}/100**)`);
  out.push(`- **Recommended Winning Wedge:** ${diff.strategicVerdict.recommendedWedge}`);
  if (diff.industryCliches.length) {
    out.push(`- **Shared Industry Clichés to Ban:** ${diff.industryCliches.map((c) => `\`${c.phrase}\` (${c.totalHits}x)`).join(', ')}`);
  }
  out.push('');

  return out.join('\n');
}
