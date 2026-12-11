/**
 * Copywriting & Messaging Forensic Extractor.
 * Extracts headings hierarchy, hero block, body paragraphs, bullet lists, FAQs,
 * trust microcopy, readability grade, you:we customer-centricity ratio, and AI-slop score.
 */

import {
  parseHtml,
  findElements,
  findByTag,
  getAttr,
  hasClass,
  getTextContent,
  getRawText
} from './html-tokenizer.mjs';

export const BANNED_SLOP_CATALOG = [
  { label: 'revolutionize', regex: /\brevolutioniz(e|ing|ed|es)\b/gi },
  { label: 'game-changer', regex: /\bgame[- ]chang(er|ers|ing)\b/gi },
  { label: 'next-generation', regex: /\bnext[- ]gen(eration)?\b/gi },
  { label: 'cutting-edge', regex: /\bcutting[- ]edge\b/gi },
  { label: 'seamless', regex: /\bseamless(ly)?\b/gi },
  { label: 'unleash', regex: /\bunleash(ing|ed|es)?\b/gi },
  { label: 'unlock the power', regex: /\bunlock\s+(the\s+)?power\b/gi },
  { label: 'elevate your', regex: /\belevate\s+your\b/gi },
  { label: 'supercharge', regex: /\bsupercharg(e|ing|ed|es)\b/gi },
  { label: 'transform your', regex: /\btransform\s+your\b/gi },
  { label: 'empower your', regex: /\bempower(ing)?\s+(your|teams|businesses)\b/gi },
  { label: 'state-of-the-art', regex: /\bstate[- ]of[- ]the[- ]art\b/gi },
  { label: 'best-in-class', regex: /\bbest[- ]in[- ]class\b/gi },
  { label: 'world-class', regex: /\bworld[- ]class\b/gi },
  { label: 'synergy', regex: /\bsynerg(y|ies|istic)\b/gi },
  { label: 'holistic', regex: /\bholistic(ally)?\b/gi },
  { label: 'robust', regex: /\brobust\b/gi },
  { label: 'leverage', regex: /\bleverag(e|ing|ed)\b/gi },
  { label: 'delve', regex: /\bdelv(e|ing)\b/gi },
  { label: "in today's fast-paced", regex: /\bin\s+today['’]?s\s+fast[- ]paced\b/gi },
  { label: 'all-in-one solution', regex: /\ball[- ]in[- ]one\s+(solution|platform)\b/gi },
  { label: 'streamline your workflow', regex: /\bstreamline\s+your\b/gi },
  { label: 'drive results', regex: /\bdrive\s+(real\s+)?results\b/gi },
  { label: 'next level', regex: /\bto\s+the\s+next\s+level\b/gi },
  { label: 'built for the future', regex: /\bbuilt\s+for\s+the\s+future\b/gi },
  { label: 'end-to-end', regex: /\bend[- ]to[- ]end\b/gi },
  { label: 'frictionless', regex: /\bfrictionless\b/gi },
  { label: 'mission-critical', regex: /\bmission[- ]critical\b/gi }
];

/**
 * Estimate syllable count for English readability calculation.
 * @param {string} rawWord
 * @returns {number}
 */
export function countSyllables(rawWord) {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;

  let cleaned = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  cleaned = cleaned.replace(/^y/, '');
  const groups = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

/**
 * Compute Flesch-Kincaid Grade Level, pronoun ratio, and slop metrics over clean copy.
 * @param {string} text
 */
export function analyzeCopyMetrics(text) {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  const words = clean.match(/[a-zA-Z0-9'’-]+/g) || [];
  const wordCount = words.length;

  const sentences = clean
    .split(/[.!?]+(?:\s+|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);
  const sentenceCount = Math.max(1, sentences.length);
  const avgSentenceLength = wordCount > 0 ? Number((wordCount / sentenceCount).toFixed(1)) : 0;

  let syllableCount = 0;
  for (const w of words) {
    syllableCount += countSyllables(w);
  }

  let fleschKincaidGrade = 0;
  if (wordCount > 0) {
    const rawFk = 0.39 * (wordCount / sentenceCount) + 11.8 * (syllableCount / wordCount) - 15.59;
    fleschKincaidGrade = Number(Math.max(1, Math.min(20, rawFk)).toFixed(1));
  }

  const youMatches = clean.match(/\b(you|your|yours|yourself|you're|you'll|you've)\b/gi) || [];
  const weMatches = clean.match(/\b(we|our|ours|us|ourselves|we're|we'll|we've)\b/gi) || [];
  const youCount = youMatches.length;
  const weCount = weMatches.length;
  const youWeRatio = Number((youCount / Math.max(1, weCount)).toFixed(2));

  const slopHits = [];
  let slopHitCount = 0;
  for (const entry of BANNED_SLOP_CATALOG) {
    const matches = clean.match(entry.regex);
    if (matches && matches.length > 0) {
      slopHitCount += matches.length;
      slopHits.push({ phrase: entry.label, count: matches.length });
    }
  }

  const slopDensityPer1kWords =
    wordCount > 0 ? Number(((slopHitCount / wordCount) * 1000).toFixed(2)) : 0;

  return {
    wordCount,
    sentenceCount: sentences.length,
    avgSentenceLength,
    syllableCount,
    fleschKincaidGrade,
    youCount,
    weCount,
    youWeRatio,
    slopHitCount,
    slopDensityPer1kWords,
    slopHits
  };
}

/**
 * Find the nearest container element (section, header, div, main) of a heading node.
 * @param {any} node
 */
function findHeroContainer(node) {
  let curr = node?.parent;
  while (curr && curr.tag !== 'document') {
    if (curr.tag === 'section' || curr.tag === 'header' || hasClass(curr, /hero|banner|above-fold|intro/)) {
      return curr;
    }
    if (curr.tag === 'main' || curr.tag === 'body') {
      return curr;
    }
    curr = curr.parent;
  }
  return node?.parent || null;
}

/**
 * Extract FAQ pairs from <details>/<summary>, question headings, and JSON-LD FAQPage.
 * @param {any} root
 */
function extractFaqs(root) {
  const faqs = [];
  const seenQuestions = new Set();

  const addFaq = (question, answer, source) => {
    const q = (question || '').replace(/\s+/g, ' ').trim();
    const a = (answer || '').replace(/\s+/g, ' ').trim();
    if (!q || q.length < 6) return;
    const key = q.toLowerCase();
    if (seenQuestions.has(key)) return;
    seenQuestions.add(key);
    faqs.push({ question: q, answer: a.slice(0, 500), source });
  };

  // 1. <details><summary>
  for (const detail of findByTag(root, 'details')) {
    const summaryEl = findByTag(detail, 'summary')[0];
    if (!summaryEl) continue;
    const question = getTextContent(summaryEl);
    const fullText = getTextContent(detail);
    const answer = fullText.startsWith(question)
      ? fullText.slice(question.length).trim()
      : fullText;
    addFaq(question, answer, 'details');
  }

  // 2. Question headings followed by answer paragraph/list
  const allElements = findElements(root, (el) => ['h2', 'h3', 'h4', 'p', 'div'].includes(el.tag));
  for (let i = 0; i < allElements.length; i += 1) {
    const el = allElements[i];
    if (el.tag === 'h2' || el.tag === 'h3' || el.tag === 'h4') {
      const qText = getTextContent(el);
      if (qText.endsWith('?') && qText.length <= 180) {
        const parent = el.parent;
        if (parent && Array.isArray(parent.children)) {
          const siblingIdx = parent.children.indexOf(el);
          const answerParts = [];
          for (let j = siblingIdx + 1; j < parent.children.length; j += 1) {
            const sib = parent.children[j];
            if (sib.type !== 'element') continue;
            if (['h1', 'h2', 'h3', 'h4'].includes(sib.tag)) break;
            if (sib.tag === 'p' || sib.tag === 'div' || sib.tag === 'ul') {
              const t = getTextContent(sib);
              if (t) answerParts.push(t);
              if (answerParts.length >= 2) break;
            }
          }
          if (answerParts.length > 0) {
            addFaq(qText, answerParts.join(' '), 'heading_question');
          }
        }
      }
    }
  }

  // 3. JSON-LD FAQPage
  for (const script of findByTag(root, 'script')) {
    if ((getAttr(script, 'type') || '').toLowerCase() !== 'application/ld+json') continue;
    try {
      const parsed = JSON.parse(getRawText(script));
      const nodes = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.['@graph'])
          ? parsed['@graph']
          : [parsed];
      for (const item of nodes) {
        if (!item || typeof item !== 'object') continue;
        const typeVal = Array.isArray(item['@type']) ? item['@type'] : [item['@type']];
        if (typeVal.includes('FAQPage') && Array.isArray(item.mainEntity)) {
          for (const qItem of item.mainEntity) {
            addFaq(qItem?.name, qItem?.acceptedAnswer?.text, 'json_ld');
          }
        }
      }
    } catch {
      // Ignore malformed JSON-LD here; seo-geo-extractor reports schema syntax
    }
  }

  return faqs;
}

/**
 * Extract full copywriting & messaging forensics from an HTML string or parsed root node.
 * @param {string|any} htmlOrRoot
 */
export function extractCopy(htmlOrRoot) {
  const root = typeof htmlOrRoot === 'string' ? parseHtml(htmlOrRoot) : htmlOrRoot;
  const body = findByTag(root, 'body')[0] || root;

  const headingEls = findByTag(body, ['h1', 'h2', 'h3', 'h4']);
  const headings = headingEls
    .map((el) => ({
      level: Number.parseInt(el.tag.slice(1), 10),
      text: getTextContent(el)
    }))
    .filter((h) => h.text.length > 0);

  // Above-the-fold Hero candidate
  const firstH1El = headingEls.find((el) => el.tag === 'h1') || null;
  let hero = {
    h1: firstH1El ? getTextContent(firstH1El) : null,
    subheadline: null,
    primaryCtaText: null
  };

  if (firstH1El) {
    const heroBox = findHeroContainer(firstH1El);
    if (heroBox) {
      const heroParagraphs = findByTag(heroBox, ['p', 'h2'])
        .filter((el) => el !== firstH1El)
        .map((el) => getTextContent(el))
        .filter((t) => t.length >= 20 && t.length <= 360);
      if (heroParagraphs.length > 0) {
        hero.subheadline = heroParagraphs[0];
      }

      const heroCtas = findByTag(heroBox, ['a', 'button'])
        .map((el) => getTextContent(el))
        .filter((t) => t.length >= 2 && t.length <= 60);
      if (heroCtas.length > 0) {
        hero.primaryCtaText = heroCtas[0];
      }
    }
  }

  const paragraphs = findByTag(body, 'p')
    .map((p) => getTextContent(p))
    .filter((t) => t.length >= 20);

  const bullets = findByTag(body, 'li')
    .map((li) => getTextContent(li))
    .filter((t) => t.length >= 8 && t.length <= 260);

  const faqs = extractFaqs(root);

  const microcopyCandidates = findElements(
    body,
    (el) =>
      ['small', 'span', 'p', 'div'].includes(el.tag) &&
      (el.tag === 'small' || hasClass(el, /microcopy|hint|note|caption|subtext|trust-note|guarantee/))
  )
    .map((el) => getTextContent(el))
    .filter((t) => t.length >= 8 && t.length <= 120);

  const microcopy = [...new Set(microcopyCandidates)].slice(0, 20);
  const fullVisibleText = getTextContent(body);
  const metrics = analyzeCopyMetrics(fullVisibleText);

  return {
    headings,
    hero,
    paragraphs,
    bullets,
    faqs,
    microcopy,
    metrics,
    visibleTextPreview: fullVisibleText.slice(0, 600),
    visibleText: fullVisibleText
  };
}
