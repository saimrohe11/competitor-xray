import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { checkOriginality, runOriginalityCli } from '../scripts/originality-check.mjs';

describe('Anti-Plagiarism & Originality Check Engine', () => {
  let tempDir;
  const competitorCopy = `
    Acme Analytics revolutionizes your marketing stack with seamless next-generation attribution dashboards.
    Our holistic analytics engine empowers growth teams to unlock the power of pipeline intelligence.
    Schedule a thirty minute discovery walkthrough with our solutions engineering representatives today.
  `;

  before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xray-orig-'));
  });

  after(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('PASSES clean original counter-positioned copy with 0% overlap', () => {
    const cleanDraft = `
      Stop waiting three weeks to learn which paid search campaigns actually return cash.
      Connect Stripe and HubSpot in four minutes, inspect cohort payback on one screen, and keep unlimited team seats free.
      Backed by an unconditional thirty-day refund guarantee with zero sales calls required.
    `;
    const res = checkOriginality({ draftText: cleanDraft, competitorTexts: [competitorCopy] });
    assert.equal(res.verdict, 'PASS');
    assert.equal(res.passed, true);
    assert.equal(res.metrics.fiveGramOverlapPct, 0);
    assert.equal(res.metrics.eightGramMatchCount, 0);
  });

  it('PASSES lightly contextual copy under 5% 5-gram overlap and 0 8-gram matches', () => {
    const draft = `
      Most RevOps managers hate waiting for complex onboarding sprints before seeing ad ROI.
      Connect your billing warehouse directly using one read-only token in under five minutes.
      You never pay per-seat penalties when finance, leadership, and product leads join the workspace.
      Every paid tier carries clear monthly cancellation and complete CSV data ownership from day one.
      Compare payback horizons across Google, Meta, and LinkedIn side-by-side without spreadsheet formulas.
      Run an interactive demo workspace immediately instead of booking a gated sales presentation.
    `;
    const res = checkOriginality({ draftText: draft, competitorTexts: [competitorCopy], maxOverlapPct: 5 });
    assert.equal(res.verdict, 'PASS');
    assert.ok(res.metrics.fiveGramOverlapPct <= 5);
    assert.equal(res.metrics.eightGramMatchCount, 0);
  });

  it('FAILS plagiarized copy with exit code 1 and pinpoints exact line numbers', () => {
    const plagiarizedDraft = [
      'Here is our unique brand headline at the top.',
      'Acme Analytics revolutionizes your marketing stack with seamless next-generation attribution dashboards.',
      'And then we added a final CTA button below.'
    ].join('\n');

    const draftPath = path.join(tempDir, 'plagiarized.md');
    const compPath = path.join(tempDir, 'comp.md');
    fs.writeFileSync(draftPath, plagiarizedDraft, 'utf8');
    fs.writeFileSync(compPath, competitorCopy, 'utf8');

    const exitCode = runOriginalityCli(['--draft', draftPath, '--competitor', compPath, '--max-overlap', '5']);
    assert.equal(exitCode, 1);

    const direct = checkOriginality({ draftText: plagiarizedDraft, competitorTexts: [competitorCopy] });
    assert.equal(direct.verdict, 'FAIL');
    assert.ok(direct.eightGramMatches.length >= 1);
    assert.equal(direct.eightGramMatches[0].startLine, 2);
    assert.ok(direct.similarSentences.some((s) => s.line === 2 && s.similarity > 0.45));
  });
});
