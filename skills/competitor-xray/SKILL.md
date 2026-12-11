---
name: competitor-xray
description: Forensic competitor website intelligence scraper, battlecard analyzer, and zero-plagiarism CRO counter-positioning bridge. Use when auditing competitor websites, extracting MarTech/ad-pixel stacks, comparing 2-5 rivals, uncovering conversion/pricing/SEO-GEO gaps, or generating evidence-backed counter-copy briefs for cro-content-writer.
license: MIT
compatibility: Node.js v18+ (zero external runtime deps), Claude Code, Google Antigravity, Cursor, Windsurf, OpenAI Codex
metadata:
  version: 1.0.0
  author: saimrohe11
  companion: saimrohe11/cro-content-writer
---

# Competitor X-Ray — 5-Phase Competitive Forensics & CRO Bridge Protocol

Analyze any public competitor website ethically, convert raw HTML/headers/JSON-LD/CSS into ranked exploitable weaknesses, and bridge directly into `saimrohe11/cro-content-writer` with **0% plagiarism**.

## Non-Negotiable Ground Rules

1. **Ethical OSINT Only:** Always respect `robots.txt` rules (`Allow`/`Disallow`/`Crawl-delay`), polite request delays (`--delay 400`), and `--max-pages` caps. Never write or suggest authentication bypass, paywall bypass, or CAPTCHA evasion.
2. **Evidence or Silence:** Every claim about a competitor's pricing, CTA, form friction, or MarTech stack MUST cite an observed `sourceUrl` and extracted `evidenceSnippet`. Never invent rival features, discounts, or customer counts.
3. **Counter-Position, Never Clone:** Never reuse competitor phrasing or copy structure. Every draft generated from X-Ray intelligence MUST pass `scripts/originality-check.mjs` with `< 5%` 5-gram overlap and `0` 8-gram verbatim matches.
4. **Progressive Disclosure:** Keep working memory lean. Load **only 1–3 matching playbooks** from `references/` for the user's immediate objective.

---

## Phase 1: Scope & Ethical Intake

Before executing a crawl, clarify three constraints with the user (inferring sensible defaults when obvious from the request):

- **Target Domain(s):** Single rival (`scan`) or 2–5 rivals (`compare`).
- **User's Own Offer Context:** What product/service the user is selling (passed via `--offer`) so counter-positioning angles target real buyer switching triggers.
- **Crawl Depth & Rendering:** Default `--max-pages 12 --delay 400 --timeout 12000`. Add `--render` only if a target returns a sparse CSR/SPA shell (`spaDetected: true`) and Playwright is available locally.

---

## Phase 2: Automated Forensic Execution

Run the zero-dependency Node CLI (`bin/cli.mjs`) to capture all **8 Forensic Layers** (Funnel Discovery, Copy & Anti-Slop, Conversion & Form Friction, Pricing & Risk Reversal, Social Proof & Trust, 90-Signature MarTech & Ad Pixels, SEO/GEO & `llms.txt`, Design Tokens & Hydration JSON):

```bash
# 1. Single competitor scan + CRO handoff brief
node bin/cli.mjs scan https://competitor.com --out ./xray-output --bridge-cro

# 2. Multi-competitor head-to-head comparison (2-5 URLs or existing xray-report.json files)
node bin/cli.mjs compare https://rival-a.com https://rival-b.com --out ./xray-battlecard --bridge-cro

# 3. Convert an existing xray-report.json into a cro-content-writer brief
node bin/cli.mjs bridge ./xray-output/xray-report.json --out ./cro-handoff-brief.md --offer "Your product summary"

# 4. Run anti-plagiarism gate on drafted copy
node bin/cli.mjs originality --draft ./new-copy.md --competitor ./xray-output/xray-report.json --max-overlap 5
```

### CLI Flag Reference

| Flag | Default | Purpose |
| --- | --- | --- |
| `--out <path>` | `./xray-output` | Destination directory (`scan`/`compare`) or file (`bridge`) |
| `--max-pages <n>` | `12` | Hard cap on pages crawled per domain |
| `--delay <ms>` | `400` | Polite delay between requests (honors higher `Crawl-delay`) |
| `--timeout <ms>` | `12000` | Per-request abort timeout |
| `--bridge-cro` | `false` | Emit `cro-handoff-brief.md` + `cro-handoff.json` automatically |
| `--render` | `false` | Optional Playwright CSR fallback if installed locally |
| `--ignore-robots` | `false` | Overrides `robots.txt` only on explicit user instruction (warns) |
| `--json` / `--no-color` | `false` | Machine-readable JSON output or clean plain stdout |

Inspect `xray-report.json`, `dossier.md` (or `battlecard.md`), and `cro-handoff-brief.md` before authoring any analysis.

---

## Phase 3: Progressive Playbook Routing Table

Load **only** the 1–3 reference playbooks matching the task at hand:

| User Objective / Detected Signal | Load Playbook | Primary Template |
| --- | --- | --- |
| Full teardown, missing `/pricing` or `/compare` funnel pages | [01-funnel-and-page-mapping.md](references/01-funnel-and-page-mapping.md) | [competitor-dossier.md](templates/competitor-dossier.md) |
| Hero rewrite, April Dunford positioning, Schwartz sophistication | [02-messaging-and-positioning.md](references/02-messaging-and-positioning.md) | [competitor-dossier.md](templates/competitor-dossier.md) |
| Pricing tiers, demo gates, annual discounts, risk-reversal gaps | [03-pricing-and-offer-intel.md](references/03-pricing-and-offer-intel.md) | [battlecard-matrix.md](templates/battlecard-matrix.md) |
| Paid ad pixels (Meta/Google/LinkedIn), CRM, A/B testing gaps | [04-martech-and-ad-signals.md](references/04-martech-and-ad-signals.md) | [battlecard-matrix.md](templates/battlecard-matrix.md) |
| JSON-LD schema gaps, `/llms.txt` absence, AI-search citation wedge | [05-seo-geo-and-content-gaps.md](references/05-seo-geo-and-content-gaps.md) | [competitor-dossier.md](templates/competitor-dossier.md) |
| Turning rival flaws into high-converting ethical counter-copy | [06-counter-positioning-cro.md](references/06-counter-positioning-cro.md) | [cro-handoff-brief.md](templates/cro-handoff-brief.md) |
| Handing off directly to `saimrohe11/cro-content-writer` | [07-cro-writer-bridge-spec.md](references/07-cro-writer-bridge-spec.md) | [cro-handoff-brief.md](templates/cro-handoff-brief.md) |

---

## Phase 4: Evidence-Backed Synthesis & Score Interpretation

Synthesize findings into a decision-ready deliverable using the matched template:

### Interpreting the 4 Composite Scores (0–100)

| Score | Healthy Competitor (`>= 75`) | Vulnerable Competitor (`< 55`) |
| --- | --- | --- |
| `copyStrengthScore` | Clear H1, `you:we >= 1.5`, FK <= 9.5, low slop | Vendor-centric (`we/our`), high cliché density, thin proof |
| `conversionArchitectureScore` | Low-friction CTAs, transparent pricing, trials + guarantees | Phone/company-gated forms, opaque pricing, generic CTAs |
| `seoGeoReadinessScore` | Dense JSON-LD, `/llms.txt`, single H1, clean alt tags | Missing meta/schemas, CSR shell, absent `/llms.txt` |
| `vulnerabilityScore` | Strong defense — win via niche wedge or better mechanism | Prime target — out-convert fast with low-friction counter-copy |

1. **Rank Exploitable Weaknesses:** Lead with critical/high items, preserving exact `evidenceSnippet` and `sourceUrl`.
2. **Decode Stack Archetypes:** Translate MarTech detections (e.g., `Meta Pixel + Klaviyo + Gorgias` with `0` A/B tools) into channel spend and experimentation maturity clues.
3. **Name Unclaimed White Space:** Explicitly identify guarantees, pricing clarity, or proof categories missing across all inspected competitors.

---

## Phase 5: CRO Co-Work & Originality Verification

When producing counter-positioned landing pages, comparison pages (`/vs-competitor`), or paid ad copy:

1. **Generate the Handoff Brief:** Confirm `cro-handoff-brief.md` and `cro-handoff.json` are generated via `--bridge-cro` or `node bin/cli.mjs bridge`.
2. **Invoke `cro-content-writer`:** Pass `cro-handoff-brief.md` as Phase 1 Diagnostic Intake into `saimrohe11/cro-content-writer` so it executes JTBD Four Forces, Schwartz Level calibration, and anti-slop scoring.
3. **Beat the Benchmark:** Confirm the new draft beats the competitor's `copyStrengthScore` (`>= minimumTargetCopyScore`), keeps `you:we >= 2:1`, and excludes every phrase listed in `mustAvoidCliches`.
4. **Enforce Anti-Plagiarism Gate:** Run `originality-check.mjs` before delivering final copy:

```bash
node scripts/originality-check.mjs --draft ./your-new-copy.md --competitor ./xray-output/xray-report.json --max-overlap 5
```

If exit code is `1` (5-gram overlap > 5%, any 8+ word verbatim match, or sentence Jaccard >= 0.70), rewrite the flagged lines completely and re-verify until `VERDICT: PASS`.
