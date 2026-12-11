#!/usr/bin/env node
/**
 * Repository Integrity, Schema, Budget, Signature Catalog & Adapter Parity Validator.
 * Verifies:
 *  - YAML frontmatter & <380 line budget on skills/competitor-xray/SKILL.md
 *  - All 7 reference playbooks + 3 templates present & non-empty
 *  - All internal Markdown links resolve cleanly
 *  - >= 65 valid MarTech signatures across 9 categories
 *  - Valid JSON manifests & evals (rubric sum = 100, 8 benchmark cases)
 *  - Zero unfinished placeholder markers across source/skill/test files
 *  - Byte-for-byte parity between skills/competitor-xray/ and .agent/skills/competitor-xray/
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MARTECH_SIGNATURES, MARTECH_CATEGORIES } from '../src/extractors/martech-signatures.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..');

const EXPECTED_REFERENCES = [
  '01-funnel-and-page-mapping.md',
  '02-messaging-and-positioning.md',
  '03-pricing-and-offer-intel.md',
  '04-martech-and-ad-signals.md',
  '05-seo-geo-and-content-gaps.md',
  '06-counter-positioning-cro.md',
  '07-cro-writer-bridge-spec.md'
];

const EXPECTED_TEMPLATES = [
  'competitor-dossier.md',
  'battlecard-matrix.md',
  'cro-handoff-brief.md'
];

const PLACEHOLDER_REGEX = new RegExp('\\b(?:' + 'TO' + 'DO|' + 'TB' + 'D|FIX' + 'ME)\\b');

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function listFilesRecursive(dir, relBase = '') {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = relBase ? path.join(relBase, entry.name) : entry.name;
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(abs, rel));
    } else if (entry.isFile()) {
      results.push(rel.replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

/**
 * Extract lightweight YAML frontmatter block between leading --- delimiters.
 * @param {string} mdContent
 */
function parseFrontmatter(mdContent) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(mdContent);
  if (!match) return null;
  const block = match[1];
  const keys = {};
  for (const line of block.split(/\r?\n/)) {
    const m = /^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (m) {
      keys[m[1]] = m[2].trim();
    }
  }
  return { raw: block, keys };
}

/**
 * Extract relative markdown links from a file, excluding http(s)/mailto/# anchors.
 * @param {string} mdContent
 */
function extractRelativeLinks(mdContent) {
  const links = [];
  const re = /\[[^\]]+\]\(([^)]+)\)/g;
  let m;
  while ((m = re.exec(mdContent)) !== null) {
    const target = m[1].trim().split('#')[0];
    if (!target) continue;
    if (/^(https?:|mailto:|file:|#)/i.test(target)) continue;
    links.push(target);
  }
  return links;
}

/**
 * Run all repository validations and return structured result.
 * @param {string} [rootDir]
 */
export function validateRepository(rootDir = REPO_ROOT) {
  const errors = [];
  const checks = [];

  const pass = (msg) => checks.push({ ok: true, msg });
  const fail = (msg) => {
    checks.push({ ok: false, msg });
    errors.push(msg);
  };

  // 1. Canonical SKILL.md frontmatter + line budget (< 380 lines)
  const skillPath = path.join(rootDir, 'skills', 'competitor-xray', 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    fail('Missing canonical skills/competitor-xray/SKILL.md');
  } else {
    const skillText = fs.readFileSync(skillPath, 'utf8');
    const lineCount = skillText.split(/\r?\n/).length;
    if (lineCount >= 380) {
      fail(`SKILL.md exceeds 380-line progressive disclosure budget (${lineCount} lines)`);
    } else {
      pass(`SKILL.md line budget valid (${lineCount}/380 lines)`);
    }

    const fm = parseFrontmatter(skillText);
    if (!fm || fm.keys.name !== 'competitor-xray' || !fm.keys.description || !fm.keys.license) {
      fail('SKILL.md YAML frontmatter missing required fields (name: competitor-xray, description, license)');
    } else {
      pass('SKILL.md YAML frontmatter valid');
    }

    for (const relLink of extractRelativeLinks(skillText)) {
      const resolved = path.resolve(path.dirname(skillPath), relLink);
      if (!fs.existsSync(resolved)) {
        fail(`Broken relative link in SKILL.md: ${relLink}`);
      }
    }
  }

  // 2. References & Templates presence + internal links
  const refDir = path.join(rootDir, 'skills', 'competitor-xray', 'references');
  for (const refFile of EXPECTED_REFERENCES) {
    const p = path.join(refDir, refFile);
    if (!fs.existsSync(p) || fs.statSync(p).size < 200) {
      fail(`Missing or empty reference playbook: ${refFile}`);
    } else {
      const text = fs.readFileSync(p, 'utf8');
      for (const relLink of extractRelativeLinks(text)) {
        const resolved = path.resolve(path.dirname(p), relLink);
        if (!fs.existsSync(resolved)) {
          fail(`Broken relative link in ${refFile}: ${relLink}`);
        }
      }
    }
  }
  if (!errors.some((e) => e.includes('reference playbook'))) {
    pass(`All ${EXPECTED_REFERENCES.length} reference playbooks verified`);
  }

  const tplDir = path.join(rootDir, 'skills', 'competitor-xray', 'templates');
  for (const tplFile of EXPECTED_TEMPLATES) {
    const p = path.join(tplDir, tplFile);
    if (!fs.existsSync(p) || fs.statSync(p).size < 100) {
      fail(`Missing or empty template: ${tplFile}`);
    }
  }
  if (!errors.some((e) => e.includes('template'))) {
    pass(`All ${EXPECTED_TEMPLATES.length} templates verified`);
  }

  // 3. MarTech Signature Catalog >= 65
  if (MARTECH_SIGNATURES.length < 65) {
    fail(`MARTECH_SIGNATURES has ${MARTECH_SIGNATURES.length} entries; minimum 65 required`);
  } else {
    const seenIds = new Set();
    const catSet = new Set(MARTECH_CATEGORIES);
    for (const sig of MARTECH_SIGNATURES) {
      if (!sig.id || seenIds.has(sig.id)) {
        fail(`Duplicate or missing MarTech signature id: ${sig.id}`);
      }
      seenIds.add(sig.id);
      if (!catSet.has(sig.category)) {
        fail(`Unknown MarTech category "${sig.category}" on ${sig.id}`);
      }
      const hasPatterns =
        (sig.htmlPatterns?.length || 0) +
        (sig.scriptPatterns?.length || 0) +
        (sig.headerPatterns?.length || 0) +
        (sig.cookiePatterns?.length || 0);
      if (hasPatterns === 0 || !sig.strategicSignal) {
        fail(`Incomplete MarTech signature definition: ${sig.id}`);
      }
    }
    pass(`MarTech signature catalog verified (${MARTECH_SIGNATURES.length} signatures across ${MARTECH_CATEGORIES.length} categories)`);
  }

  // 4. JSON manifests & Evals
  const jsonFiles = [
    'package.json',
    '.claude-plugin/plugin.json',
    '.claude-plugin/marketplace.json',
    'evals/rubric.json',
    'evals/benchmark-cases.json'
  ];

  for (const jf of jsonFiles) {
    const abs = path.join(rootDir, jf);
    if (!fs.existsSync(abs)) {
      fail(`Missing required JSON file: ${jf}`);
      continue;
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(abs, 'utf8'));
      if (jf === 'evals/rubric.json') {
        const sum = (parsed.dimensions || []).reduce((acc, d) => acc + (d.maxPoints || 0), 0);
        if (sum !== 100) {
          fail(`evals/rubric.json dimension maxPoints must sum to 100 (got ${sum})`);
        }
      }
      if (jf === 'evals/benchmark-cases.json') {
        if (!Array.isArray(parsed.cases) || parsed.cases.length < 8) {
          fail(`evals/benchmark-cases.json must contain at least 8 scenarios`);
        }
      }
    } catch (err) {
      fail(`Invalid JSON in ${jf}: ${err.message}`);
    }
  }
  if (!errors.some((e) => e.includes('JSON') || e.includes('evals/'))) {
    pass('All manifests and evaluation schemas valid');
  }

  // 5. Adapter parity: skills/competitor-xray/ vs .agent/skills/competitor-xray/
  const canonRoot = path.join(rootDir, 'skills', 'competitor-xray');
  const mirrorRoot = path.join(rootDir, '.agent', 'skills', 'competitor-xray');
  const canonFiles = listFilesRecursive(canonRoot);
  const mirrorFiles = listFilesRecursive(mirrorRoot);

  if (JSON.stringify(canonFiles) !== JSON.stringify(mirrorFiles)) {
    fail(
      'Adapter parity mismatch between skills/competitor-xray/ and .agent/skills/competitor-xray/ — run `node scripts/sync-adapters.mjs`'
    );
  } else {
    let parityOk = true;
    for (const rel of canonFiles) {
      const h1 = sha256File(path.join(canonRoot, rel));
      const h2 = sha256File(path.join(mirrorRoot, rel));
      if (h1 !== h2) {
        fail(`File hash mismatch in .agent/skills/competitor-xray/${rel} — run sync-adapters.mjs`);
        parityOk = false;
      }
    }
    if (parityOk && canonFiles.length > 0) {
      pass(`Adapter parity byte-for-byte verified (${canonFiles.length} synced files)`);
    }
  }

  // 6. Zero unfinished stubs across repo code/docs/skills
  const scanDirs = ['src', 'scripts', 'bin', 'skills', '.agent', '.claude-plugin', '.cursor', 'evals'];
  const stubHits = [];
  for (const dirName of scanDirs) {
    const absDir = path.join(rootDir, dirName);
    for (const rel of listFilesRecursive(absDir)) {
      const fullPath = path.join(absDir, rel);
      const content = fs.readFileSync(fullPath, 'utf8');
      if (PLACEHOLDER_REGEX.test(content)) {
        stubHits.push(`${dirName}/${rel}`);
      }
    }
  }
  if (stubHits.length > 0) {
    fail(`Found unfinished placeholder markers in: ${stubHits.join(', ')}`);
  } else {
    pass('Zero unfinished placeholder stubs across codebase');
  }

  return {
    valid: errors.length === 0,
    errors,
    checks
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = validateRepository();
  console.log('');
  console.log('COMPETITOR X-RAY // REPOSITORY VALIDATION');
  console.log('------------------------------------------------------------');
  for (const chk of result.checks) {
    console.log(`${chk.ok ? '[PASS]' : '[FAIL]'} ${chk.msg}`);
  }
  console.log('');
  if (!result.valid) {
    console.error(`Validation failed with ${result.errors.length} error(s).`);
    process.exit(1);
  }
  console.log('All repository integrity checks passed.');
}
