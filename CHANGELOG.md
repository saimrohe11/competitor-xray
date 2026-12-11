# Changelog

All notable changes to **Competitor X-Ray** are documented in this file.

## [1.0.0] — 2026-12-11

### Added
- **Pure-JS Ethical Crawler (`src/crawler/`):** Native `fetch` client with redirect tracking, TTFB telemetry, RFC-compliant `robots.txt` (`Allow`/`Disallow`/`Crawl-delay`/wildcards), `sitemap.xml` & `<sitemapindex>` resolution, `/llms.txt` detection, 8-bucket CRO URL classifier, and optional Playwright `--render` bridge.
- **8-Layer Forensic Extractors (`src/extractors/`):** Resilient DOM tokenizer, Copy & 28-phrase AI-Slop extractor (`you:we` + Flesch-Kincaid), Conversion & 0–100 Form Friction Index auditor, Pricing & Risk-Reversal parser, Social Proof extractor, **90-signature MarTech & Ad-Pixel engine across 9 categories**, Technical SEO/GEO Readiness scorer, Design Token CSS parser, and safe `JSON.parse` Hydration extractor (`__NEXT_DATA__`, `__NUXT__`, Shopify JSON).
- **Analyzers & Native `cro-content-writer` Bridge (`src/analyzers/`):** 4 composite 0–100 scores (`copyStrengthScore`, `conversionArchitectureScore`, `seoGeoReadinessScore`, `vulnerabilityScore`), evidence-cited weakness ranking, 2–5 competitor battlecard diff engine, and `cro-handoff-brief.md` + `cro-handoff.json` generator.
- **Anti-Plagiarism Gate (`scripts/originality-check.mjs`):** 5-gram overlap %, 8-gram verbatim span detection with exact line numbers, and sentence-level Jaccard similarity enforcement (`<= 5%` overlap gate).
- **Multi-Agent Skill & Workflows:** Canonical `skills/competitor-xray/SKILL.md` (< 380 lines), 7 deep reference playbooks, 3 templates, Claude Code plugin manifests, Cursor MDC rules, Codex `AGENTS.md`, and Google Antigravity rules + `/xray-scan`, `/xray-battlecard`, `/xray-to-cro` workflows.
- **Offline Test Suite & Real Examples:** Local `node:http` mock fixtures (`mock-site-alpha` & `mock-site-beta`), unit + integration + originality + validation suites, and generated SaaS examples.
