#!/usr/bin/env node
/**
 * Deterministic Anti-Plagiarism & Counter-Positioning Originality Checker.
 * Computes 5-gram overlap %, 8-gram verbatim phrase matches (with line numbers),
 * and sentence-level Jaccard similarity (> 0.45 flagged) against scraped competitor copy.
 *
 * Usage:
 *   node scripts/originality-check.mjs --draft <copy.md> --competitor <xray-report.json|text.md> [--max-overlap 5] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Strip markdown syntax into clean plain text while preserving line structure.
 * @param {string} raw
 * @returns {string}
 */
export function stripMarkdown(raw) {
  return String(raw || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+>]\s+/gm, '')
    .replace(/[`*_~|]/g, ' ');
}

/**
 * Tokenize a string into normalized lowercase alphanumeric/apostrophe word tokens.
 * @param {string} text
 * @returns {string[]}
 */
export function tokenizeWords(text) {
  return (text.toLowerCase().match(/[a-z0-9]+(?:'[a-z0-9]+)?/g) || []);
}

/**
 * Extract clean prose strings from either a JSON X-Ray report or a Markdown/text file.
 * @param {string} filePath
 * @returns {string}
 */
export function loadCompetitorCorpus(filePath) {
  const abs = path.resolve(filePath);
  const raw = fs.readFileSync(abs, 'utf8');
  if (abs.toLowerCase().endsWith('.json')) {
    const data = JSON.parse(raw);
    const reports = Array.isArray(data) ? data : [data];
    const parts = [];
    for (const r of reports) {
      if (r?.copyIntelligence?.corpusText) parts.push(r.copyIntelligence.corpusText);
      if (r?.positioning?.heroH1) parts.push(r.positioning.heroH1);
      if (r?.positioning?.heroSubheadline) parts.push(r.positioning.heroSubheadline);
      if (Array.isArray(r?.copyIntelligence?.keyBullets)) {
        parts.push(r.copyIntelligence.keyBullets.join('. '));
      }
      if (Array.isArray(r?.copyIntelligence?.faqs)) {
        for (const f of r.copyIntelligence.faqs) {
          parts.push(`${f.question || ''} ${f.answer || ''}`);
        }
      }
      if (typeof r?.visibleText === 'string') parts.push(r.visibleText);
    }
    return stripMarkdown(parts.join('\n'));
  }
  return stripMarkdown(raw);
}

/**
 * Build n-gram set from an array of word tokens.
 * @param {string[]} tokens
 * @param {number} n
 * @returns {Set<string>}
 */
function buildNgramSet(tokens, n) {
  const set = new Set();
  for (let i = 0; i <= tokens.length - n; i += 1) {
    set.add(tokens.slice(i, i + n).join(' '));
  }
  return set;
}

/**
 * Extract line-numbered sentences (>= 5 word tokens) from raw text.
 * @param {string} rawText
 */
function extractSentencesWithLines(rawText) {
  const sentences = [];
  const lines = String(rawText || '').split(/\r?\n/);

  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineNum = idx + 1;
    const cleanedLine = stripMarkdown(lines[idx]).trim();
    if (!cleanedLine) continue;

    const pieces = cleanedLine.split(/(?<=[.!?])\s+/);
    for (const piece of pieces) {
      const tokens = tokenizeWords(piece);
      if (tokens.length >= 5) {
        sentences.push({
          line: lineNum,
          text: piece.trim(),
          tokenSet: new Set(tokens)
        });
      }
    }
  }
  return sentences;
}

/**
 * Compute Jaccard similarity between two Sets.
 * @param {Set<string>} a
 * @param {Set<string>} b
 * @returns {number}
 */
function jaccardSimilarity(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Run deterministic n-gram & Jaccard originality verification against competitor copy.
 * @param {{
 *   draftText: string,
 *   competitorTexts: string[],
 *   maxOverlapPct?: number
 * }} params
 */
export function checkOriginality({ draftText, competitorTexts, maxOverlapPct = 5 }) {
  const combinedCompetitor = competitorTexts.join('\n');
  const compTokens = tokenizeWords(stripMarkdown(combinedCompetitor));
  const comp5Grams = buildNgramSet(compTokens, 5);
  const comp8Grams = buildNgramSet(compTokens, 8);
  const compSentences = extractSentencesWithLines(combinedCompetitor);

  // Tokenize draft line by line so we can attribute line numbers accurately
  const draftTokens = [];
  const lines = String(draftText || '').split(/\r?\n/);
  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineTokens = tokenizeWords(stripMarkdown(lines[idx]));
    for (const word of lineTokens) {
      draftTokens.push({ word, line: idx + 1 });
    }
  }

  const draftWords = draftTokens.map((t) => t.word);
  const totalFiveGrams = Math.max(0, draftWords.length - 4);
  let matchedFiveGrams = 0;
  const matchedFiveGramLocations = [];

  for (let i = 0; i <= draftWords.length - 5; i += 1) {
    const gram = draftWords.slice(i, i + 5).join(' ');
    if (comp5Grams.has(gram)) {
      matchedFiveGrams += 1;
      matchedFiveGramLocations.push({
        line: draftTokens[i].line,
        phrase: gram
      });
    }
  }

  const fiveGramOverlapPct =
    totalFiveGrams > 0 ? Number(((matchedFiveGrams / totalFiveGrams) * 100).toFixed(2)) : 0;

  // Detect 8-gram verbatim spans and merge adjacent overlapping spans cleanly
  const rawEightHits = [];
  for (let i = 0; i <= draftWords.length - 8; i += 1) {
    const gram = draftWords.slice(i, i + 8).join(' ');
    if (comp8Grams.has(gram)) {
      rawEightHits.push({ startIdx: i, endIdx: i + 8 });
    }
  }

  const eightGramMatches = [];
  for (const hit of rawEightHits) {
    const prev = eightGramMatches[eightGramMatches.length - 1];
    if (prev && hit.startIdx <= prev.endIdx) {
      prev.endIdx = hit.endIdx;
    } else {
      eightGramMatches.push({ ...hit });
    }
  }

  const formattedEightGramMatches = eightGramMatches.map((span) => ({
    startLine: draftTokens[span.startIdx].line,
    endLine: draftTokens[span.endIdx - 1].line,
    wordCount: span.endIdx - span.startIdx,
    phrase: draftWords.slice(span.startIdx, span.endIdx).join(' ')
  }));

  // Sentence-level Jaccard similarity (> 0.45)
  const draftSentences = extractSentencesWithLines(draftText);
  const similarSentences = [];

  for (const ds of draftSentences) {
    let bestSim = 0;
    let bestMatch = null;
    for (const cs of compSentences) {
      const sim = jaccardSimilarity(ds.tokenSet, cs.tokenSet);
      if (sim > bestSim) {
        bestSim = sim;
        bestMatch = cs.text;
      }
    }
    if (bestSim > 0.45) {
      similarSentences.push({
        line: ds.line,
        similarity: Number(bestSim.toFixed(2)),
        draftSentence: ds.text,
        matchedCompetitorSentence: bestMatch
      });
    }
  }

  const severeSentenceCloning = similarSentences.some((s) => s.similarity >= 0.7);
  const passed =
    fiveGramOverlapPct <= maxOverlapPct &&
    formattedEightGramMatches.length === 0 &&
    !severeSentenceCloning;

  return {
    verdict: passed ? 'PASS' : 'FAIL',
    passed,
    maxOverlapPct,
    metrics: {
      draftWordCount: draftWords.length,
      competitorWordCount: compTokens.length,
      totalFiveGrams,
      matchedFiveGrams,
      fiveGramOverlapPct,
      eightGramMatchCount: formattedEightGramMatches.length,
      flaggedSentenceCount: similarSentences.length
    },
    eightGramMatches: formattedEightGramMatches,
    fiveGramSampleMatches: matchedFiveGramLocations.slice(0, 15),
    similarSentences
  };
}

function parseCliArgs(argv) {
  const args = { draft: null, competitors: [], maxOverlap: 5, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--draft' && argv[i + 1]) {
      args.draft = argv[++i];
    } else if (tok === '--competitor' && argv[i + 1]) {
      const val = argv[++i];
      for (const item of val.split(',')) {
        if (item.trim()) args.competitors.push(item.trim());
      }
    } else if (tok === '--max-overlap' && argv[i + 1]) {
      args.maxOverlap = Number.parseFloat(argv[++i]);
    } else if (tok === '--json') {
      args.json = true;
    }
  }
  return args;
}

/**
 * CLI entrypoint for originality verification.
 */
export function runOriginalityCli(argv = process.argv.slice(2)) {
  const args = parseCliArgs(argv);
  if (!args.draft || args.competitors.length === 0) {
    console.error(
      'Usage: node scripts/originality-check.mjs --draft <copy.md> --competitor <xray-report.json|text.md> [--max-overlap 5] [--json]'
    );
    return 2;
  }

  const draftText = fs.readFileSync(path.resolve(args.draft), 'utf8');
  const competitorTexts = args.competitors.map((c) => loadCompetitorCorpus(c));
  const result = checkOriginality({
    draftText,
    competitorTexts,
    maxOverlapPct: Number.isFinite(args.maxOverlap) ? args.maxOverlap : 5
  });

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('');
    console.log(`COMPETITOR X-RAY // ORIGINALITY VERDICT: ${result.verdict}`);
    console.log('------------------------------------------------------------');
    console.log(`Draft Words:        ${result.metrics.draftWordCount}`);
    console.log(
      `5-Gram Overlap:     ${result.metrics.fiveGramOverlapPct}% (max allowed: ${result.maxOverlapPct}%)`
    );
    console.log(`8-Gram Verbatim:    ${result.metrics.eightGramMatchCount}`);
    console.log(`Flagged Sentences:  ${result.metrics.flaggedSentenceCount} (Jaccard > 0.45)`);

    if (result.eightGramMatches.length > 0) {
      console.log('\nVerbatim 8+ word matches (MUST REWRITE):');
      for (const m of result.eightGramMatches) {
        console.log(`  - Line ${m.startLine}–${m.endLine} (${m.wordCount} words): "${m.phrase}"`);
      }
    }
    if (result.similarSentences.length > 0) {
      console.log('\nSentences with >0.45 Jaccard similarity:');
      for (const s of result.similarSentences) {
        console.log(`  - Line ${s.line} (Jaccard ${s.similarity}): "${s.draftSentence}"`);
      }
    }
    console.log('');
  }

  return result.passed ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const code = runOriginalityCli();
  process.exit(code);
}
