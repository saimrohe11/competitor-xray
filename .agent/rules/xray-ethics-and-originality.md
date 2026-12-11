# Competitor X-Ray Ethics & Originality Rules

These rules apply across all Google Antigravity sessions inside this workspace.

1. **Respect Crawl Boundaries:** Always run `competitor-xray` with `robots.txt` enforcement active (`ignoreRobots: false`), polite delays (`>= 400ms`), and explicit page caps (`--max-pages 12`). Never write or request authentication bypass, paywall circumvention, or CAPTCHA evasion.
2. **Evidence-Cited Claims Only:** Never state a competitor's pricing, conversion score, form friction, or MarTech pixel unless verified directly inside `xray-report.json` with `sourceUrl` and `evidenceSnippet`.
3. **Zero-Plagiarism Counter-Positioning:** Never reuse competitor prose, slogans, or sentence structures. Whenever copy is drafted from X-Ray outputs, run `node scripts/originality-check.mjs --draft <file> --competitor <xray-report.json> --max-overlap 5` and require `VERDICT: PASS`.
4. **Canonical Skill Sync:** Treat `skills/competitor-xray/` as the single source of truth; run `node scripts/sync-adapters.mjs` and `node scripts/validate-skill.mjs` after any skill edit.
