<div align="center">

<img src="assets/banner.svg" alt="Competitor X-Ray — Forensic Competitor Scraper &amp; CRO Bridge" width="100%" />

<br /><br />

[![License: MIT](https://img.shields.io/badge/License-MIT-18181B?style=flat-square&labelColor=09090B&color=DC2626)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0_Runtime-18181B?style=flat-square&labelColor=09090B&color=27272A)](package.json)
[![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B_ESM-18181B?style=flat-square&labelColor=09090B&color=27272A)](package.json)
[![MarTech Signatures](https://img.shields.io/badge/MarTech_Engine-90_Signatures-18181B?style=flat-square&labelColor=09090B&color=27272A)](src/extractors/martech-signatures.mjs)
[![Co-Works With cro-content-writer](https://img.shields.io/badge/Companion-cro--content--writer-18181B?style=flat-square&labelColor=09090B&color=DC2626)](https://github.com/saimrohe11/cro-content-writer)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy_Me_a_Coffee-Support-DC2626?style=flat-square&logo=buy-me-a-coffee&logoColor=white)](https://buymeacoffee.com/saimrohe11)

<br />

**Turn any public competitor website into an evidence-cited intelligence dossier, 2–5 rival battlecard, and zero-plagiarism `cro-content-writer` handoff brief — on pure Node.js v18+ with zero `npm install` dependencies.**

</div>

---

## Why Competitor X-Ray?

Most competitive teardowns fail in two predictable ways: either someone skims a rival homepage and guesses at strengths, or an AI rewrites the competitor's own headline with swapped nouns (creating derivative "me-too" copy and plagiarism risk).

**Competitor X-Ray** solves both problems structurally:
1. **8-Layer Forensic Extraction:** Crawls high-value funnel pages (`homepage`, `pricing`, `compare`, `customers`, `faq`) while honoring `robots.txt` and extracts verbatim evidence with exact `sourceUrl` citations.
2. **4 Composite 0–100 Scores:** Benchmarks `copyStrengthScore`, `conversionArchitectureScore`, `seoGeoReadinessScore`, and `vulnerabilityScore` across rivals.
3. **Native `cro-content-writer` Bridge:** Compiles rival weaknesses, Schwartz Sophistication calibration, JTBD Four Forces hypotheses, and banned rival clichés directly into `cro-handoff-brief.md` + `cro-handoff.json`.
4. **Anti-Plagiarism Gate:** Enforces `< 5%` 5-gram overlap, `0` 8-gram verbatim spans, and sentence Jaccard checks via `scripts/originality-check.mjs`.

---

## Dual-Repo Ecosystem: `competitor-xray` + `cro-content-writer`

```mermaid
flowchart LR
    U["Target Competitor URL(s)"] --> C["competitor-xray CLI (scan / compare)"]
    C --> R["xray-report.json + dossier.md / battlecard.md"]
    C --> B["cro-handoff-brief.md + cro-handoff.json"]
    B --> W["saimrohe11/cro-content-writer (JTBD + Schwartz Copywriting)"]
    W --> D["Draft Counter-Copy (draft-copy.md)"]
    D --> L["cro-lint.mjs (Readability + Zero AI Slop)"]
    D --> O["originality-check.mjs (Under 5% 5-gram, 0 8-gram)"]
    R --> O
    L --> S["Verified High-Converting Counter-Copy"]
    O --> S
```

---

## The 8 Forensic Layers

| Layer | Module | What It Extracts & Scores |
| --- | --- | --- |
| **1. Funnel & Discovery** | `src/crawler/` | `robots.txt`, `sitemap.xml` / `<sitemapindex>`, `/llms.txt`, 8-bucket CRO URL taxonomy, TTFB & CSR/SPA shell detection |
| **2. Copy & Anti-Slop** | `copy-extractor.mjs` | Hero H1/subhead/CTA, H1–H4 tree, FAQs (`<details>` + JSON-LD), Flesch-Kincaid grade, `you:we` ratio, 28 AI-slop clichés |
| **3. Conversion & Friction** | `conversion-extractor.mjs` | CTA intent & friction labels, full `<form>` field audit (phone/company/card asks, hidden UTMs), 0–100 Form Friction Index |
| **4. Pricing & Risk Reversal** | `pricing-extractor.mjs` | Tiers, currencies, billing cadence, annual discounts, trials, guarantees/refunds, transparent vs. demo-gated pricing |
| **5. Social Proof & Trust** | `social-proof-extractor.mjs` | Customer logos, attributed blockquotes, numeric proof claims, G2/Trustpilot/Capterra widgets, SOC 2/GDPR/HIPAA badges |
| **6. MarTech & Ad Pixels** | `martech-signatures.mjs` | **90 verified signatures** across 9 categories (Paid Ads, Analytics, CRM, Chat, A/B Testing, Billing, CMS, Frameworks, CDN) |
| **7. SEO & GEO Readiness** | `seo-geo-extractor.mjs` | Title/meta hygiene, canonical/hreflang, OpenGraph, JSON-LD `@graph`, image alt %, security headers, 0–100 GEO score |
| **8. Design & Hydration** | `design-token-extractor.mjs` + `hydration-extractor.mjs` | CSS custom properties, top color hex palette, font families, dark-mode cues, safe `JSON.parse` of `__NEXT_DATA__` & `__NUXT__` |

---

## Quick Setup & Multi-Agent Installation

Requires **Node.js v18+** only (`dependencies`: none). Optional `--render` Playwright CSR fallback works automatically if you install Playwright separately.

### Windows (PowerShell)

```powershell
git clone https://github.com/saimrohe11/competitor-xray.git
cd competitor-xray

# Validate repo & run offline tests
node scripts/validate-skill.mjs; if ($LASTEXITCODE -eq 0) { node --test tests/*.test.mjs }

# Install into your workspace or global AI agents (Claude, Antigravity, Cursor, Codex)
node bin/cli.mjs install --target all --scope project
```

### macOS & Linux

```bash
git clone https://github.com/saimrohe11/competitor-xray.git
cd competitor-xray

node scripts/validate-skill.mjs && node --test tests/*.test.mjs

# Install into project or global agent directories
./install.sh --target all --scope global
```

### Agent Platform Integration

| Platform | How to Use |
| --- | --- |
| **Claude Code** | Native plugin manifest in `.claude-plugin/plugin.json` + `.claude/skills/competitor-xray/` (`CLAUDE.md` included) |
| **Google Antigravity** | Synced `.agent/skills/competitor-xray/`, always-on `.agent/rules/xray-ethics-and-originality.md`, and slash workflows `/xray-scan`, `/xray-battlecard`, `/xray-to-cro` |
| **Cursor / Windsurf** | Always-on `.cursor/rules/competitor-xray.mdc` enforcing ethical crawl + `sourceUrl` citation + `originality-check.mjs` |
| **OpenAI Codex** | Reads `AGENTS.md` and canonical `skills/competitor-xray/SKILL.md` (Agent Skills Open Standard) |

---

## CLI Reference

```bash
# 1. Single competitor scan + Markdown dossier + CRO handoff brief
node bin/cli.mjs scan https://competitor.com --out ./xray-output --bridge-cro --offer "Your product summary"

# 2. Multi-competitor comparison (2–5 URLs or saved xray-report.json files)
node bin/cli.mjs compare https://rival-a.com https://rival-b.com --out ./xray-battlecard --bridge-cro

# 3. Convert saved xray-report.json into a cro-content-writer brief offline
node bin/cli.mjs bridge ./xray-output/xray-report.json --out ./cro-handoff-brief.md

# 4. Run anti-plagiarism originality gate before publishing copy
node scripts/originality-check.mjs --draft ./your-copy.md --competitor ./xray-output/xray-report.json --max-overlap 5

# 5. Validate frontmatter, line budgets, >=65 MarTech signatures & adapter sync
node bin/cli.mjs validate
```

### Real Terminal Output Snippet

```text
COMPETITOR X-RAY // FORENSIC INTELLIGENCE REPORT
====================================================================
Target: https://acme-analytics.example  (4/4 pages, 1ms avg TTFB)
Hero H1: Revolutionize Your Revenue Attribution Seamlessly

Scores: Copy 41/100  |  Conv 36/100  |  SEO/GEO 61/100  |  Vulnerability 65/100
MarTech Stack: 8 tools detected (Meta Pixel (Facebook/Instagram), Google Analytics 4 (GA4), Google Tag Manager (GTM), HubSpot Marketing/CRM, Intercom, Stripe)
Schwartz Level: Stage 3 — Mechanism Differentiation

Top Exploitable Weaknesses:
  [CRITICAL] Heavy AI/SaaS cliché usage (12 occurrences; 32.7/1k words) erodes buyer trust.
    Evidence: "revolutionize" (1x), "next-generation" (1x), "cutting-edge" (1x), "seamless" (1x)
  [CRITICAL] Lead capture form imposes high friction (Index 100/100, 6 visible fields, demands phone number).
    Evidence: Submit CTA: "Request Demo" | Fields: Full Name, Work Email, Phone Number, Company Name, Team Size, Project Goals
```

---

## Sample Artifacts & Evaluation Suite

Inspect genuine artifacts generated from our offline mock SaaS fixtures:
- [Sample Single-Competitor Dossier](examples/sample-dossier-saas.md)
- [Sample 2-Competitor Battlecard Matrix](examples/sample-battlecard-comparison.md)
- [Sample `cro-content-writer` Handoff Brief](examples/sample-cro-handoff-brief.md)
- [0–100 Competitive Teardown Rubric](evals/rubric.json) & [8 Multi-Industry Benchmark Scenarios](evals/benchmark-cases.json)
- [Architecture Overview](ARCHITECTURE.md) & [Contribution Guide](CONTRIBUTING.md)

---

## Ethical Scraping & Anti-Plagiarism Policy

1. **Respects `robots.txt` by Default:** Honors `Allow`, `Disallow`, wildcards, and `Crawl-delay`. Overrides require explicit `--ignore-robots` and emit warnings.
2. **Polite & Bounded:** Enforces `--delay 400` ms, `--max-pages 12`, and `--timeout 12000` ms caps plus transparent `User-Agent` identification.
3. **Zero Circumvention Code:** Contains zero authentication bypass, paywall circumvention, CAPTCHA solving, or stealth evasion logic.
4. **Zero Verbatim Copying:** Counter-copy must pass `scripts/originality-check.mjs` (`<= 5%` 5-gram overlap, `0` 8-gram matches, sentence Jaccard checks).

---

## Support This Project

If **Competitor X-Ray** saves you hours of manual competitive research and teardown synthesis, consider supporting ongoing open-source tooling:

<a href="https://buymeacoffee.com/saimrohe20w">
  <img src="https://img.shields.io/badge/Buy_Me_a_Coffee-Support_Open_Source-DC2626?style=for-the-badge&logo=buy-me-a-coffee&logoColor=white" alt="Buy Me a Coffee" />
</a>

---

<div align="center">
Built under the <a href="LICENSE">MIT License</a> by <a href="https://github.com/saimrohe11">saimrohe11</a> · Companion to <a href="https://github.com/saimrohe11/cro-content-writer">cro-content-writer</a>
</div>
