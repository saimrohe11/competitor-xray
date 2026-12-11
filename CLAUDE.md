# CLAUDE.md — Competitor X-Ray Repository Guide

This repository provides a **zero-dependency Node.js v18+ forensic competitor website scraper, 90-signature MarTech analyzer, multi-competitor battlecard generator, and native `cro-content-writer` bridge**.

## Core Architecture
- `skills/competitor-xray/`: Canonical Agent Skill (`SKILL.md` < 380 lines + 7 `references/` + 3 `templates/`).
- `src/crawler/`: Ethical fetcher (`robots.txt` + `sitemap.xml` + `llms.txt`), CRO funnel discoverer, optional Playwright CSR bridge, and orchestrator.
- `src/extractors/`: Pure-JS HTML tokenizer + 8 forensic extractors (Copy/Slop, Conversion/Form Friction, Pricing/Guarantees, Social Proof, 90 MarTech Signatures, SEO/GEO, Design Tokens, Safe Hydration JSON).
- `src/analyzers/`: Intelligence synthesizer (4 composite 0–100 scores + ranked weaknesses), 2–5 rival battlecard diff engine, and `cro-content-writer` bridge generator.
- `bin/cli.mjs` & `scripts/`: Unified CLI (`scan`, `compare`, `bridge`, `originality`, `install`, `validate`), n-gram originality checker, adapter sync, and validator.

## Mandatory Commands After Editing
```bash
node scripts/sync-adapters.mjs
node scripts/validate-skill.mjs
node --test tests/*.test.mjs
```

## Non-Negotiables
- Zero external runtime dependencies in `src/`, `scripts/`, `bin/`, or `tests/`.
- Respect `robots.txt` and rate delays; never add auth/paywall/CAPTCHA bypasses.
- Never extrapolate unscraped competitor data; cite `sourceUrl` and `evidenceSnippet`.
- Always run `scripts/originality-check.mjs` (`< 5%` 5-gram overlap) on counter-positioned copy.
