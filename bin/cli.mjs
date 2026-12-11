#!/usr/bin/env node
/**
 * Unified Competitor X-Ray CLI.
 * Commands:
 *   scan <url>       Crawl single competitor and output JSON + Markdown dossier (+ optional CRO bridge)
 *   compare <u1> ... Compare 2-5 competitors (URLs or xray JSON files) into a Battlecard Matrix
 *   bridge <json>    Convert xray-report.json into cro-handoff-brief.md + cro-handoff.json
 *   originality      Verify draft copy originality vs. competitor copy (<5% 5-gram overlap)
 *   install          Install skill & adapters for Claude Code, Antigravity, Cursor, or Codex
 *   validate         Run full repository integrity, schema, and adapter parity checks
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { crawlCompetitorSite } from '../src/crawler/crawl-orchestrator.mjs';
import { synthesizeIntelligence } from '../src/analyzers/intelligence-synthesizer.mjs';
import { compareCompetitors } from '../src/analyzers/battlecard-diff.mjs';
import { generateCroBridge } from '../src/analyzers/cro-bridge-generator.mjs';
import { renderMarkdownDossier } from '../src/reporters/markdown-dossier.mjs';
import { renderMarkdownBattlecard } from '../src/reporters/markdown-battlecard.mjs';
import {
  printScanSummary,
  printBattlecardSummary
} from '../src/reporters/terminal-printer.mjs';
import { runOriginalityCli } from '../scripts/originality-check.mjs';
import { validateRepository } from '../scripts/validate-skill.mjs';
import { syncDirectoryExact } from '../scripts/sync-adapters.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

function printHelp() {
  console.log(`
Competitor X-Ray v1.0.0 — Zero-Dependency Competitive Forensics & CRO Bridge

Usage:
  competitor-xray <command> [options]

Commands:
  scan <url>                Crawl a competitor site and generate JSON + Markdown dossier
  compare <u1> <u2> [...]   Compare 2-5 competitors (live URLs or xray-report.json files)
  bridge <xray-report.json> Generate cro-handoff-brief.md & cro-handoff.json for cro-content-writer
  originality               Check draft copy against competitor prose (--draft, --competitor)
  install                   Install skill & rules for claude|antigravity|cursor|codex|all
  validate                  Validate skill frontmatter, signatures, evals, and adapter parity

Common Options:
  --out <path>              Output directory (scan/compare) or file path (bridge)
  --max-pages <n>           Maximum pages to crawl per site (default: 12)
  --delay <ms>              Polite delay between requests in ms (default: 400)
  --timeout <ms>            Request timeout in ms (default: 12000)
  --bridge-cro              Also emit cro-handoff-brief.md & cro-handoff.json
  --render                  Use optional Playwright renderer for sparse JS/SPA pages
  --ignore-robots           Bypass robots.txt Disallow rules (emits explicit warning)
  --json                    Print machine-readable JSON to stdout
  --no-color                Disable ANSI terminal colors
`);
}

function parseFlags(argv) {
  const positionals = [];
  const flags = {
    out: null,
    maxPages: 12,
    delay: 400,
    timeout: 12000,
    concurrency: 1,
    bridgeCro: false,
    render: false,
    ignoreRobots: false,
    json: false,
    noColor: false,
    offer: null,
    target: 'all',
    scope: 'project',
    dest: null
  };

  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--out' && argv[i + 1]) flags.out = argv[++i];
    else if (tok === '--max-pages' && argv[i + 1]) flags.maxPages = Number.parseInt(argv[++i], 10);
    else if (tok === '--delay' && argv[i + 1]) flags.delay = Number.parseInt(argv[++i], 10);
    else if (tok === '--timeout' && argv[i + 1]) flags.timeout = Number.parseInt(argv[++i], 10);
    else if (tok === '--concurrency' && argv[i + 1]) flags.concurrency = Number.parseInt(argv[++i], 10);
    else if (tok === '--offer' && argv[i + 1]) flags.offer = argv[++i];
    else if (tok === '--target' && argv[i + 1]) flags.target = argv[++i].toLowerCase();
    else if (tok === '--scope' && argv[i + 1]) flags.scope = argv[++i].toLowerCase();
    else if (tok === '--dest' && argv[i + 1]) flags.dest = argv[++i];
    else if (tok === '--bridge-cro') flags.bridgeCro = true;
    else if (tok === '--render') flags.render = true;
    else if (tok === '--ignore-robots') flags.ignoreRobots = true;
    else if (tok === '--json') flags.json = true;
    else if (tok === '--no-color') flags.noColor = true;
    else if (!tok.startsWith('--')) positionals.push(tok);
  }

  return { positionals, flags };
}

async function handleScan(positionals, flags) {
  const targetUrl = positionals[0];
  if (!targetUrl) {
    console.error('Error: `scan` requires a target URL. Example: competitor-xray scan https://example.com');
    return 1;
  }

  const outDir = path.resolve(flags.out || './xray-output');
  fs.mkdirSync(outDir, { recursive: true });

  const crawlResult = await crawlCompetitorSite(targetUrl, {
    maxPages: flags.maxPages,
    delayMs: flags.delay,
    timeoutMs: flags.timeout,
    concurrency: flags.concurrency,
    ignoreRobots: flags.ignoreRobots,
    render: flags.render,
    onProgress: (ev) => {
      if (!flags.json && ev.phase === 'crawl') {
        process.stderr.write(`  [${ev.index}/${ev.maxPages}] (${ev.bucket}) ${ev.url}\n`);
      }
    }
  });

  const report = synthesizeIntelligence(crawlResult);
  const dossierMd = renderMarkdownDossier(report);

  fs.writeFileSync(path.join(outDir, 'xray-report.json'), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(path.join(outDir, 'dossier.md'), dossierMd, 'utf8');

  let bridge = null;
  if (flags.bridgeCro) {
    bridge = generateCroBridge(report, { targetOfferHint: flags.offer });
    fs.writeFileSync(path.join(outDir, 'cro-handoff-brief.md'), bridge.handoffMarkdown, 'utf8');
    fs.writeFileSync(
      path.join(outDir, 'cro-handoff.json'),
      JSON.stringify(bridge.handoffJson, null, 2),
      'utf8'
    );
  }

  if (flags.json) {
    console.log(JSON.stringify(bridge ? { report, bridge: bridge.handoffJson } : report, null, 2));
  } else {
    printScanSummary(report, { noColor: flags.noColor, outputDir: outDir });
  }
  return 0;
}

async function handleCompare(positionals, flags) {
  if (positionals.length < 2 || positionals.length > 5) {
    console.error('Error: `compare` requires 2 to 5 competitor URLs or xray-report.json paths.');
    return 1;
  }

  const outDir = path.resolve(flags.out || './xray-battlecard');
  fs.mkdirSync(outDir, { recursive: true });

  const reports = [];
  for (const target of positionals) {
    if (target.toLowerCase().endsWith('.json') && fs.existsSync(path.resolve(target))) {
      reports.push(JSON.parse(fs.readFileSync(path.resolve(target), 'utf8')));
    } else {
      if (!flags.json) {
        process.stderr.write(`\nScanning competitor: ${target}\n`);
      }
      const crawlResult = await crawlCompetitorSite(target, {
        maxPages: flags.maxPages,
        delayMs: flags.delay,
        timeoutMs: flags.timeout,
        concurrency: flags.concurrency,
        ignoreRobots: flags.ignoreRobots,
        render: flags.render
      });
      const report = synthesizeIntelligence(crawlResult);
      reports.push(report);
      const safeDomain = report.meta.domain.replace(/[^a-zA-Z0-9.-]/g, '_');
      fs.writeFileSync(
        path.join(outDir, `${safeDomain}-xray.json`),
        JSON.stringify(report, null, 2),
        'utf8'
      );
    }
  }

  const diff = compareCompetitors(reports);
  const battlecardMd = renderMarkdownBattlecard(diff);

  fs.writeFileSync(path.join(outDir, 'battlecard.json'), JSON.stringify(diff, null, 2), 'utf8');
  fs.writeFileSync(path.join(outDir, 'battlecard.md'), battlecardMd, 'utf8');

  let bridge = null;
  if (flags.bridgeCro) {
    bridge = generateCroBridge(reports, { battlecard: diff, targetOfferHint: flags.offer });
    fs.writeFileSync(path.join(outDir, 'cro-handoff-brief.md'), bridge.handoffMarkdown, 'utf8');
    fs.writeFileSync(
      path.join(outDir, 'cro-handoff.json'),
      JSON.stringify(bridge.handoffJson, null, 2),
      'utf8'
    );
  }

  if (flags.json) {
    console.log(JSON.stringify(bridge ? { battlecard: diff, bridge: bridge.handoffJson } : diff, null, 2));
  } else {
    printBattlecardSummary(diff, { noColor: flags.noColor, outputDir: outDir });
  }
  return 0;
}

function handleBridge(positionals, flags) {
  if (positionals.length === 0) {
    console.error('Error: `bridge` requires at least one xray-report.json file path.');
    return 1;
  }

  const reports = positionals.map((p) => JSON.parse(fs.readFileSync(path.resolve(p), 'utf8')));
  const battlecard = reports.length >= 2 ? compareCompetitors(reports) : null;
  const bridge = generateCroBridge(reports, { battlecard, targetOfferHint: flags.offer });

  const outMdPath = path.resolve(flags.out || './cro-handoff-brief.md');
  const outJsonPath = path.join(path.dirname(outMdPath), 'cro-handoff.json');
  fs.mkdirSync(path.dirname(outMdPath), { recursive: true });
  fs.writeFileSync(outMdPath, bridge.handoffMarkdown, 'utf8');
  fs.writeFileSync(outJsonPath, JSON.stringify(bridge.handoffJson, null, 2), 'utf8');

  if (flags.json) {
    console.log(JSON.stringify(bridge.handoffJson, null, 2));
  } else {
    console.log(`CRO handoff brief written to: ${outMdPath}`);
    console.log(`CRO handoff JSON written to:  ${outJsonPath}`);
  }
  return 0;
}

function handleInstall(flags) {
  const validTargets = new Set(['claude', 'antigravity', 'cursor', 'codex', 'all']);
  if (!validTargets.has(flags.target)) {
    console.error(`Invalid --target "${flags.target}". Choose claude, antigravity, cursor, codex, or all.`);
    return 1;
  }
  if (!['project', 'global'].includes(flags.scope)) {
    console.error(`Invalid --scope "${flags.scope}". Choose project or global.`);
    return 1;
  }

  const baseDir = flags.dest
    ? path.resolve(flags.dest)
    : flags.scope === 'global'
      ? os.homedir()
      : process.cwd();

  const srcSkill = path.join(REPO_ROOT, 'skills', 'competitor-xray');
  const installed = [];

  const installSkillInto = (destSkillDir) => {
    const files = syncDirectoryExact(srcSkill, destSkillDir);
    installed.push(`${destSkillDir} (${files.length} files)`);
  };

  const want = (t) => flags.target === 'all' || flags.target === t;

  if (want('claude')) {
    const claudeSkillDir = path.join(baseDir, '.claude', 'skills', 'competitor-xray');
    installSkillInto(claudeSkillDir);
  }

  if (want('antigravity')) {
    const agyBase =
      flags.scope === 'global' && !flags.dest
        ? path.join(baseDir, '.gemini', 'antigravity')
        : path.join(baseDir, '.agent');
    installSkillInto(path.join(agyBase, 'skills', 'competitor-xray'));

    // Copy rules & workflows
    const rulesDest = path.join(agyBase, 'rules');
    const wfDest = path.join(agyBase, 'workflows');
    fs.mkdirSync(rulesDest, { recursive: true });
    fs.mkdirSync(wfDest, { recursive: true });
    fs.copyFileSync(
      path.join(REPO_ROOT, '.agent', 'rules', 'xray-ethics-and-originality.md'),
      path.join(rulesDest, 'xray-ethics-and-originality.md')
    );
    for (const wf of ['xray-scan.md', 'xray-battlecard.md', 'xray-to-cro.md']) {
      fs.copyFileSync(
        path.join(REPO_ROOT, '.agent', 'workflows', wf),
        path.join(wfDest, wf)
      );
    }
    installed.push(`${agyBase}/rules & workflows`);
  }

  if (want('cursor')) {
    const cursorRulesDest = path.join(baseDir, '.cursor', 'rules');
    fs.mkdirSync(cursorRulesDest, { recursive: true });
    fs.copyFileSync(
      path.join(REPO_ROOT, '.cursor', 'rules', 'competitor-xray.mdc'),
      path.join(cursorRulesDest, 'competitor-xray.mdc')
    );
    installed.push(path.join(cursorRulesDest, 'competitor-xray.mdc'));
  }

  if (want('codex')) {
    const codexSkillDir = path.join(baseDir, '.codex', 'skills', 'competitor-xray');
    installSkillInto(codexSkillDir);
  }

  console.log(`\nInstalled Competitor X-Ray (${flags.scope} scope, target=${flags.target}):`);
  for (const item of installed) {
    console.log(`  - ${item}`);
  }
  console.log('');
  return 0;
}

/**
 * Main CLI router.
 * @param {string[]} [argv]
 */
export async function runCli(argv = process.argv.slice(2)) {
  const command = argv[0];
  if (!command || command === '--help' || command === '-h') {
    printHelp();
    return 0;
  }
  if (command === '--version' || command === '-v') {
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
    console.log(pkg.version);
    return 0;
  }

  const rest = argv.slice(1);
  if (command === 'originality') {
    return runOriginalityCli(rest);
  }
  if (command === 'validate') {
    const res = validateRepository(REPO_ROOT);
    for (const chk of res.checks) {
      console.log(`${chk.ok ? '[PASS]' : '[FAIL]'} ${chk.msg}`);
    }
    return res.valid ? 0 : 1;
  }

  const { positionals, flags } = parseFlags(rest);
  if (command === 'scan') return handleScan(positionals, flags);
  if (command === 'compare') return handleCompare(positionals, flags);
  if (command === 'bridge') return handleBridge(positionals, flags);
  if (command === 'install') return handleInstall(flags);

  console.error(`Unknown command: ${command}`);
  printHelp();
  return 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runCli()
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error(`Fatal error: ${err.message}`);
      process.exit(1);
    });
}
