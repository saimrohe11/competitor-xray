/**
 * Crisp ANSI terminal printer for scan, compare, bridge, and validation outputs.
 * Honors --no-color and NO_COLOR environment variable cleanly.
 */

/**
 * Create colorizer functions respecting --no-color / NO_COLOR / non-TTY.
 * @param {{ noColor?: boolean }} [options]
 */
export function createPalette(options = {}) {
  const disabled =
    Boolean(options.noColor) ||
    Boolean(process.env.NO_COLOR) ||
    process.env.FORCE_COLOR === '0';

  const wrap = (code) => (txt) => (disabled ? String(txt) : `\x1b[${code}m${txt}\x1b[0m`);

  return {
    bold: wrap('1'),
    dim: wrap('2'),
    red: wrap('31'),
    green: wrap('32'),
    yellow: wrap('33'),
    cyan: wrap('36'),
    magenta: wrap('35'),
    white: wrap('37')
  };
}

/**
 * Print executive scan summary to stdout.
 * @param {any} report
 * @param {{ noColor?: boolean, outputDir?: string }} [options]
 */
export function printScanSummary(report, options = {}) {
  const c = createPalette(options);
  const s = report.scores;
  const m = report.meta;

  const lines = [];
  lines.push('');
  lines.push(c.bold(c.red('COMPETITOR X-RAY // FORENSIC INTELLIGENCE REPORT')));
  lines.push(c.dim('===================================================================='));
  lines.push(`${c.bold('Target:')} ${c.cyan(m.origin)}  ${c.dim(`(${m.pagesSucceeded}/${m.pagesCrawled} pages, ${m.avgTtfbMs}ms avg TTFB)`)}`);
  lines.push(`${c.bold('Hero H1:')} ${report.positioning.heroH1 || c.dim('Not detected')}`);
  lines.push('');
  lines.push(
    `${c.bold('Scores:')} Copy ${c.cyan(s.copyStrengthScore + '/100')}  |  Conv ${c.cyan(s.conversionArchitectureScore + '/100')}  |  SEO/GEO ${c.cyan(s.seoGeoReadinessScore + '/100')}  |  Vulnerability ${c.red(s.vulnerabilityScore + '/100')}`
  );
  lines.push(
    `${c.bold('MarTech Stack:')} ${report.martechIntelligence.totalDetected} tools detected (${report.martechIntelligence.detected.slice(0, 6).map((t) => t.name).join(', ') || 'None'})`
  );
  lines.push(
    `${c.bold('Schwartz Level:')} ${report.positioning.marketSophistication?.label || 'Stage 3'}`
  );
  lines.push('');
  lines.push(c.bold('Top Exploitable Weaknesses:'));
  for (const w of (report.exploitableWeaknesses || []).slice(0, 4)) {
    const sevColor = w.severity === 'critical' ? c.red : w.severity === 'high' ? c.yellow : c.cyan;
    lines.push(`  ${sevColor(`[${w.severity.toUpperCase()}]`)} ${w.finding}`);
    lines.push(`    ${c.dim('Evidence:')} ${w.evidenceSnippet}`);
  }
  if (options.outputDir) {
    lines.push('');
    lines.push(`${c.green('Artifacts written to:')} ${options.outputDir}`);
  }
  lines.push('');
  console.log(lines.join('\n'));
}

/**
 * Print multi-competitor comparison summary to stdout.
 * @param {any} diff
 * @param {{ noColor?: boolean, outputDir?: string }} [options]
 */
export function printBattlecardSummary(diff, options = {}) {
  const c = createPalette(options);
  const lines = [];
  lines.push('');
  lines.push(c.bold(c.red('COMPETITOR X-RAY // MULTI-COMPETITOR BATTLECARD')));
  lines.push(c.dim('===================================================================='));
  for (const comp of diff.competitors) {
    lines.push(
      `  ${c.cyan(comp.domain.padEnd(28))} Copy:${String(comp.scores.copyStrengthScore).padStart(3)}  Conv:${String(comp.scores.conversionArchitectureScore).padStart(3)}  GEO:${String(comp.scores.seoGeoReadinessScore).padStart(3)}  Vuln:${c.red(String(comp.scores.vulnerabilityScore).padStart(3))}`
    );
  }
  lines.push('');
  lines.push(`${c.bold('Most Vulnerable Target:')} ${c.red(diff.strategicVerdict.mostVulnerableDomain)} (${diff.strategicVerdict.mostVulnerableScore}/100)`);
  lines.push(`${c.bold('Winning Wedge:')} ${diff.strategicVerdict.recommendedWedge}`);
  if (options.outputDir) {
    lines.push(`${c.green('Battlecard written to:')} ${options.outputDir}`);
  }
  lines.push('');
  console.log(lines.join('\n'));
}
