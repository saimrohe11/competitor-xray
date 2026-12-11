# Contributing to Competitor X-Ray

Contributions that sharpen forensic accuracy, expand MarTech fingerprint coverage, improve test fixtures, or tighten `cro-content-writer` interoperability are warmly welcomed.

## Engineering Rules

1. **Zero Runtime Dependencies:** Production code in `src/`, `bin/`, `scripts/`, and `tests/` must run exclusively on built-in Node.js v18+ ESM modules (`node:*`).
2. **Ethical Scraping Only:** Never submit authentication bypasses, paywall circumvention, CAPTCHA solvers, or browser stealth/evasion patches.
3. **False-Positive Resistance:** New entries in `src/extractors/martech-signatures.mjs` must match unique script domains, global object constructors, HTTP headers, or cookies — never generic English words in marketing copy.
4. **Canonical Skill Edits:** Edit `skills/competitor-xray/` first, then run `node scripts/sync-adapters.mjs` to update `.agent/skills/competitor-xray/`.

## Verification Before Opening a Pull Request

Run all checks locally and ensure 100% pass:

```bash
node scripts/sync-adapters.mjs
node scripts/validate-skill.mjs
node --test tests/*.test.mjs
```
