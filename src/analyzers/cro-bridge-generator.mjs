/**
 * CRO-Content-Writer Bridge Generator.
 * Transforms single or multi-competitor X-Ray forensics into:
 * 1) cro-handoff-brief.md mapped 1:1 to saimrohe11/cro-content-writer Phase 1 Intake + JTBD + Gap Matrix
 * 2) cro-handoff.json machine-readable payload for automated pipelines
 */

/**
 * Determine buyer awareness & Schwartz sophistication guidance for cro-content-writer.
 * @param {any[]} reports
 */
function synthesizeMarketDiagnostic(reports) {
  const avgVuln = Math.round(
    reports.reduce((s, r) => s + r.scores.vulnerabilityScore, 0) / reports.length
  );
  const avgCopy = Math.round(
    reports.reduce((s, r) => s + r.scores.copyStrengthScore, 0) / reports.length
  );
  const maxSoph = Math.max(
    ...reports.map((r) => r.positioning.marketSophistication?.level || 3)
  );
  const hasCompare = reports.some((r) => (r.meta.bucketsVisited || []).includes('comparison'));

  return {
    competitorCount: reports.length,
    avgVulnerabilityScore: avgVuln,
    avgCompetitorCopyScore: avgCopy,
    recommendedAwarenessStage: hasCompare ? 'Product-Aware / Most-Aware Comparison' : 'Solution-Aware',
    schwartzSophisticationLevel: maxSoph,
    schwartzDirective:
      maxSoph >= 4
        ? 'Stage 4 (Mechanism & Proof Escalation): Buyers have heard every generic benefit. Lead with a concrete unique mechanism, hard operational numbers, and explicit risk reversal.'
        : 'Stage 3 (Unique Mechanism Differentiation): Buyers know solutions exist. Differentiate clearly on HOW your workflow removes rival friction.'
  };
}

/**
 * Build JTBD Four Forces hypotheses derived directly from scraped competitor evidence.
 * @param {any[]} reports
 */
function buildJtbdHypotheses(reports) {
  const pushForces = [];
  const pullForces = [];
  const anxieties = [];
  const habits = [];

  for (const r of reports) {
    if (r.conversionIntelligence.maxFormFrictionIndex >= 45) {
      pushForces.push(
        `Buyers evaluating ${r.meta.domain} are forced through high-friction forms (Friction Index ${r.conversionIntelligence.maxFormFrictionIndex}/100) before seeing value.`
      );
    }
    if (!r.pricingIntelligence.hasTransparentPricing || r.pricingIntelligence.isDemoGated) {
      pushForces.push(
        `Opaque or sales-gated pricing on ${r.meta.domain} stalls self-serve evaluation and internal champion budget approval.`
      );
    }
    if (r.copyIntelligence.slopDensityPer1kWords >= 2) {
      anxieties.push(
        `Rival copy relies on vague superlatives (${r.copyIntelligence.topSlopPhrases.slice(0, 3).map((s) => `"${s.phrase}"`).join(', ')}) — buyers suspect vaporware without concrete proof.`
      );
    }
    if (r.pricingIntelligence.guarantees.length === 0) {
      anxieties.push(
        `${r.meta.domain} omits visible money-back guarantees or SLA commitments, leaving switching risk entirely on the buyer.`
      );
    }
  }

  if (pushForces.length === 0) {
    pushForces.push('Slow onboarding, unclear ROI timelines, and bloated enterprise workflows push buyers to seek simpler alternatives.');
  }
  pullForces.push(
    'Immediate self-serve time-to-value with transparent pricing, verified operational benchmarks, and zero sales-call friction.'
  );
  if (anxieties.length === 0) {
    anxieties.push('Migration disruption, hidden seat fees, and uncertain adoption across existing team workflows.');
  }
  habits.push(
    'Status-quo inertia around spreadsheets, incumbent legacy contracts, and fear of retraining teams.'
  );

  return {
    push: [...new Set(pushForces)].slice(0, 4),
    pull: [...new Set(pullForces)].slice(0, 3),
    anxiety: [...new Set(anxieties)].slice(0, 4),
    habit: [...new Set(habits)].slice(0, 3)
  };
}

/**
 * Generate structured JSON and Markdown handoff brief for cro-content-writer.
 * @param {any|any[]} reportOrReports
 * @param {{ battlecard?: any, targetOfferHint?: string }} [options]
 */
export function generateCroBridge(reportOrReports, options = {}) {
  const reports = Array.isArray(reportOrReports) ? reportOrReports : [reportOrReports];
  if (reports.length === 0) {
    throw new Error('generateCroBridge requires at least one X-Ray report.');
  }

  const diagnostic = synthesizeMarketDiagnostic(reports);
  const jtbd = buildJtbdHypotheses(reports);

  const competitorClaims = reports.map((r) => ({
    domain: r.meta.domain,
    homepageUrl: r.positioning.homepageUrl,
    heroH1: r.positioning.heroH1,
    heroSubheadline: r.positioning.heroSubheadline,
    primaryCta: r.positioning.heroPrimaryCta,
    copyStrengthScore: r.scores.copyStrengthScore,
    conversionScore: r.scores.conversionArchitectureScore,
    vulnerabilityScore: r.scores.vulnerabilityScore,
    pricingSummary: r.pricingIntelligence.hasTransparentPricing
      ? `${r.pricingIntelligence.currenciesFound.join('/')} ${r.pricingIntelligence.minPrice ?? '?'}–${r.pricingIntelligence.maxPrice ?? '?'} (${r.pricingIntelligence.tiers.map((t) => t.name).join(', ')})`
      : 'Opaque / Demo-Gated',
    topWeaknesses: (r.exploitableWeaknesses || []).slice(0, 4)
  }));

  const mustAvoidClichesSet = new Set();
  for (const r of reports) {
    for (const s of r.copyIntelligence.topSlopPhrases || []) {
      mustAvoidClichesSet.add(s.phrase);
    }
  }
  const mustAvoidCliches = [...mustAvoidClichesSet];

  const counterAngles = [];
  const allWeaknesses = reports.flatMap((r) =>
    (r.exploitableWeaknesses || []).map((w) => ({ ...w, domain: r.meta.domain }))
  );

  const seenCounterCategories = new Set();
  for (const w of allWeaknesses) {
    if (seenCounterCategories.has(w.category)) continue;
    seenCounterCategories.add(w.category);
    counterAngles.push({
      angleTitle: `Exploit ${w.category} Gap on ${w.domain}`,
      evidence: `${w.finding} [${w.sourceUrl}]`,
      recommendedCopyMove: w.counterPlay
    });
    if (counterAngles.length >= 4) break;
  }

  if (options.battlecard?.whiteSpaceOpportunities?.length) {
    for (const ws of options.battlecard.whiteSpaceOpportunities.slice(0, 2)) {
      counterAngles.push({
        angleTitle: `White-Space Wedge: ${ws.area}`,
        evidence: ws.gapStatus,
        recommendedCopyMove: ws.opportunity
      });
    }
  }

  const domainsList = reports.map((r) => r.meta.domain).join(', ');
  const targetOfferContext =
    options.targetOfferHint ||
    `Alternative / superior solution competing directly against ${domainsList}`;

  const handoffJson = {
    schemaVersion: '1.0.0',
    bridgeTarget: 'saimrohe11/cro-content-writer',
    generatedAt: new Date().toISOString(),
    phase1IntakeInputs: {
      targetOffer: targetOfferContext,
      competitorDomains: reports.map((r) => r.meta.domain),
      awarenessStage: diagnostic.recommendedAwarenessStage,
      schwartzSophisticationLevel: diagnostic.schwartzSophisticationLevel,
      schwartzDirective: diagnostic.schwartzDirective,
      primaryGoal: 'Out-convert rival positioning with zero-slop, evidence-anchored counter-copy',
      minimumTargetCopyScore: Math.min(95, Math.max(80, diagnostic.avgCompetitorCopyScore + 20))
    },
    competitorClaims,
    jtbdFourForces: jtbd,
    counterPositioningAngles: counterAngles,
    mustAvoidCliches,
    verificationCommands: [
      'node scripts/originality-check.mjs --draft <your-new-copy.md> --competitor xray-report.json --max-overlap 5'
    ]
  };

  const lines = [];
  lines.push('# CRO Content Writer Handoff Brief (Generated by Competitor X-Ray)');
  lines.push('');
  lines.push(`> **Bridge Target:** \`saimrohe11/cro-content-writer\` | **Competitor(s):** ${domainsList}`);
  lines.push(`> **Generated:** ${handoffJson.generatedAt}`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 1. Phase 1 Diagnostic Intake (Mapped 1:1 to `cro-content-writer`)');
  lines.push('');
  lines.push(`- **Target Offer / Positioning Context:** ${targetOfferContext}`);
  lines.push(`- **Recommended Buyer Awareness Stage:** ${diagnostic.recommendedAwarenessStage}`);
  lines.push(`- **Inferred Schwartz Sophistication:** ${diagnostic.schwartzDirective}`);
  lines.push(`- **Competitor Avg Copy Strength:** ${diagnostic.avgCompetitorCopyScore}/100 | **Avg Vulnerability:** ${diagnostic.avgVulnerabilityScore}/100`);
  lines.push(`- **Target Quality Floor for New Copy:** >= ${handoffJson.phase1IntakeInputs.minimumTargetCopyScore}/100 (and < 5% 5-gram overlap)`);
  lines.push('');
  lines.push('## 2. Competitor Claim Inventory (Evidence-Cited)');
  lines.push('');
  lines.push('| Domain | Hero H1 | Primary CTA | Copy | Conv | Vuln | Pricing |');
  lines.push('| --- | --- | --- | ---: | ---: | ---: | --- |');
  for (const c of competitorClaims) {
    lines.push(
      `| \`${c.domain}\` | ${escapePipe(c.heroH1 || 'N/A')} | ${escapePipe(c.primaryCta || 'N/A')} | ${c.copyStrengthScore} | ${c.conversionScore} | ${c.vulnerabilityScore} | ${escapePipe(c.pricingSummary)} |`
    );
  }
  lines.push('');
  lines.push('### Extracted Rival Weaknesses & Friction Gaps');
  lines.push('');
  for (const c of competitorClaims) {
    lines.push(`#### \`${c.domain}\``);
    if (c.topWeaknesses.length === 0) {
      lines.push('- No critical automated weaknesses flagged; differentiate on sharper mechanism & proof.');
    } else {
      for (const w of c.topWeaknesses) {
        lines.push(`- **[${w.severity.toUpperCase()}] ${w.category}:** ${w.finding} — *Evidence:* \`${w.evidenceSnippet}\` ([source](${w.sourceUrl}))`);
        lines.push(`  - *Counter-Play:* ${w.counterPlay}`);
      }
    }
    lines.push('');
  }

  lines.push('## 3. JTBD Four Forces Hypotheses');
  lines.push('');
  lines.push('- **Push (Why buyers leave rivals):**');
  for (const p of jtbd.push) lines.push(`  - ${p}`);
  lines.push('- **Pull (Desired new outcome):**');
  for (const p of jtbd.pull) lines.push(`  - ${p}`);
  lines.push('- **Anxiety (Switching fears to de-risk):**');
  for (const a of jtbd.anxiety) lines.push(`  - ${a}`);
  lines.push('- **Habit (Status-quo inertia):**');
  for (const h of jtbd.habit) lines.push(`  - ${h}`);
  lines.push('');

  lines.push('## 4. Recommended Counter-Positioning Angles');
  lines.push('');
  for (const [idx, angle] of counterAngles.entries()) {
    lines.push(`${idx + 1}. **${angle.angleTitle}**`);
    lines.push(`   - *Grounded Evidence:* ${angle.evidence}`);
    lines.push(`   - *Copy Execution:* ${angle.recommendedCopyMove}`);
  }
  lines.push('');

  lines.push('## 5. Must-Avoid Competitor Clichés & Anti-Plagiarism Guard');
  lines.push('');
  if (mustAvoidCliches.length > 0) {
    lines.push('Do **NOT** reuse these scraped competitor buzzwords/clichés or copy their sentence structures:');
    lines.push('');
    lines.push(mustAvoidCliches.map((c) => `- \`${c}\``).join('\n'));
  } else {
    lines.push('- Zero high-frequency buzzword clichés detected, but still enforce strict `< 5%` 5-gram originality against scraped competitor prose.');
  }
  lines.push('');

  lines.push('## 6. Exact Co-Work Prompt for `cro-content-writer`');
  lines.push('');
  lines.push('```text');
  lines.push(
    `Using cro-content-writer, read this cro-handoff-brief.md and write a high-converting counter-positioned landing page + comparison block targeting buyers evaluating ${domainsList}. Enforce Schwartz Stage ${diagnostic.schwartzSophisticationLevel}, beat their ${diagnostic.avgCompetitorCopyScore}/100 copy score, avoid all listed clichés, and verify with cro-lint.mjs and competitor-xray/scripts/originality-check.mjs (--max-overlap 5).`
  );
  lines.push('```');
  lines.push('');

  return {
    handoffJson,
    handoffMarkdown: lines.join('\n')
  };
}

function escapePipe(str) {
  return String(str || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}
