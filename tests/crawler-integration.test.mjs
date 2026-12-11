import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseRobotsTxt, parseSitemapXml } from '../src/crawler/robots-sitemap.mjs';
import { crawlCompetitorSite } from '../src/crawler/crawl-orchestrator.mjs';
import { synthesizeIntelligence } from '../src/analyzers/intelligence-synthesizer.mjs';
import { compareCompetitors } from '../src/analyzers/battlecard-diff.mjs';
import { generateCroBridge } from '../src/analyzers/cro-bridge-generator.mjs';
import { renderMarkdownDossier } from '../src/reporters/markdown-dossier.mjs';
import { renderMarkdownBattlecard } from '../src/reporters/markdown-battlecard.mjs';
import { runCli } from '../bin/cli.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ALPHA_DIR = path.join(__dirname, 'fixtures', 'mock-site-alpha');
const BETA_DIR = path.join(__dirname, 'fixtures', 'mock-site-beta');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

function startFixtureServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let relPath = decodeURIComponent(reqUrl.pathname);
      if (relPath === '/') relPath = '/index.html';
      const targetPath = path.join(rootDir, relPath);

      if (!targetPath.startsWith(rootDir) || !fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(targetPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
        'X-Powered-By': 'Next.js'
      });
      res.end(fs.readFileSync(targetPath));
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

describe('Robots.txt & Sitemap Parsers', () => {
  it('enforces wildcard, anchor, longest-match Allow/Disallow, and crawl-delay', () => {
    const robots = parseRobotsTxt(`
      User-agent: *
      Disallow: /private/
      Allow: /private/public-faq.html$
      Crawl-delay: 1.5
      Sitemap: https://example.com/sitemap.xml
    `);

    assert.equal(robots.crawlDelayMs, 1500);
    assert.deepEqual(robots.sitemaps, ['https://example.com/sitemap.xml']);
    assert.equal(robots.isAllowed('/pricing.html'), true);
    assert.equal(robots.isAllowed('/private/secret.html'), false);
    assert.equal(robots.isAllowed('/private/public-faq.html'), true);
  });

  it('parses urlset and sitemapindex XML structures cleanly', () => {
    const urlset = parseSitemapXml('<urlset><url><loc>https://example.com/pricing</loc></url></urlset>');
    assert.equal(urlset.type, 'urlset');
    assert.equal(urlset.urls[0].url, 'https://example.com/pricing');

    const index = parseSitemapXml('<sitemapindex><sitemap><loc>https://example.com/sm-1.xml</loc></sitemap></sitemapindex>');
    assert.equal(index.type, 'sitemapindex');
    assert.equal(index.childSitemaps[0], 'https://example.com/sm-1.xml');
  });
});

describe('End-to-End Offline Crawler, Battlecard, CLI & CRO Bridge', () => {
  let alphaServer;
  let betaServer;
  let tempDir;

  before(async () => {
    alphaServer = await startFixtureServer(ALPHA_DIR);
    betaServer = await startFixtureServer(BETA_DIR);
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'competitor-xray-e2e-'));
  });

  after(async () => {
    await new Promise((r) => alphaServer.server.close(r));
    await new Promise((r) => betaServer.server.close(r));
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('crawls mock-site-alpha respecting robots.txt, extracts all 8 layers, and renders dossier + CRO brief', async () => {
    const crawl = await crawlCompetitorSite(alphaServer.baseUrl, {
      maxPages: 10,
      delayMs: 0,
      timeoutMs: 5000
    });

    assert.equal(crawl.siteFiles.robots.present, true);
    assert.equal(crawl.siteFiles.sitemap.present, true);
    assert.equal(crawl.siteFiles.llmsTxt.present, true);

    // Must respect Disallow: /private/
    const crawledUrls = crawl.pages.map((p) => p.url);
    assert.ok(!crawledUrls.some((u) => u.includes('/private/secret.html')));
    assert.ok(crawl.crawlSummary.skippedDisallowed.some((u) => u.includes('/private/secret.html')));

    const report = synthesizeIntelligence(crawl);
    assert.ok(report.meta.bucketsVisited.includes('homepage'));
    assert.ok(report.meta.bucketsVisited.includes('pricing'));
    assert.ok(report.meta.bucketsVisited.includes('compare') || report.meta.bucketsVisited.includes('comparison'));
    assert.ok(report.meta.bucketsVisited.includes('social_proof'));

    assert.ok(report.copyIntelligence.slopHitCount >= 5);
    assert.ok(report.conversionIntelligence.maxFormFrictionIndex >= 65);
    assert.equal(report.pricingIntelligence.hasTransparentPricing, true);
    assert.equal(report.pricingIntelligence.guarantees.length, 0);
    assert.ok(report.martechIntelligence.totalDetected >= 7);
    assert.equal(report.designTokens.cssVariables['--accent-crimson'], '#dc2626');
    assert.equal(report.hydrationIntelligence.frameworks.includes('Next.js (__NEXT_DATA__)'), true);

    const weaknessIds = report.exploitableWeaknesses.map((w) => w.id);
    assert.ok(weaknessIds.includes('high-ai-slop-cliches'));
    assert.ok(weaknessIds.includes('high-friction-lead-form'));
    assert.ok(weaknessIds.includes('missing-risk-reversal'));

    const dossierMd = renderMarkdownDossier(report);
    assert.ok(dossierMd.includes('# Competitor X-Ray Intelligence Dossier'));
    assert.ok(dossierMd.includes('Meta Pixel'));

    const bridge = generateCroBridge(report);
    assert.ok(bridge.handoffMarkdown.includes('Phase 1 Diagnostic Intake'));
    assert.ok(bridge.handoffJson.mustAvoidCliches.includes('seamless'));
  });

  it('executes full CLI scan, compare, bridge, and isolated project install cleanly', async () => {
    const scanOut = path.join(tempDir, 'scan-out');
    const codeScan = await runCli([
      'scan',
      alphaServer.baseUrl,
      '--out',
      scanOut,
      '--delay',
      '0',
      '--bridge-cro',
      '--no-color'
    ]);
    assert.equal(codeScan, 0);
    assert.ok(fs.existsSync(path.join(scanOut, 'xray-report.json')));
    assert.ok(fs.existsSync(path.join(scanOut, 'dossier.md')));
    assert.ok(fs.existsSync(path.join(scanOut, 'cro-handoff-brief.md')));
    assert.ok(fs.existsSync(path.join(scanOut, 'cro-handoff.json')));

    const compareOut = path.join(tempDir, 'compare-out');
    const codeCompare = await runCli([
      'compare',
      alphaServer.baseUrl,
      betaServer.baseUrl,
      '--out',
      compareOut,
      '--delay',
      '0',
      '--bridge-cro',
      '--no-color'
    ]);
    assert.equal(codeCompare, 0);
    assert.ok(fs.existsSync(path.join(compareOut, 'battlecard.json')));
    assert.ok(fs.existsSync(path.join(compareOut, 'battlecard.md')));

    const battlecard = JSON.parse(fs.readFileSync(path.join(compareOut, 'battlecard.json'), 'utf8'));
    assert.equal(battlecard.competitorCount, 2);
    assert.ok(battlecard.whiteSpaceOpportunities.length >= 1);

    const alphaReport = JSON.parse(fs.readFileSync(path.join(scanOut, 'xray-report.json'), 'utf8'));
    const betaCrawl = await crawlCompetitorSite(betaServer.baseUrl, { delayMs: 0 });
    const betaReport = synthesizeIntelligence(betaCrawl);
    const diff = compareCompetitors([alphaReport, betaReport]);
    const battleMd = renderMarkdownBattlecard(diff);
    assert.ok(battleMd.includes('Competitive Battlecard Matrix'));

    const installDest = path.join(tempDir, 'installed-env');
    const codeInstall = await runCli([
      'install',
      '--target',
      'all',
      '--scope',
      'project',
      '--dest',
      installDest
    ]);
    assert.equal(codeInstall, 0);
    assert.ok(fs.existsSync(path.join(installDest, '.claude', 'skills', 'competitor-xray', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(installDest, '.agent', 'skills', 'competitor-xray', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(installDest, '.cursor', 'rules', 'competitor-xray.mdc')));
    assert.ok(fs.existsSync(path.join(installDest, '.codex', 'skills', 'competitor-xray', 'SKILL.md')));
  });
});
