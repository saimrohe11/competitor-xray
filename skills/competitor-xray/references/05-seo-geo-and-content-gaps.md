# Playbook 05: Technical SEO, JSON-LD Schema & GEO (AI-Search Readiness) Gaps

Modern buyer acquisition runs simultaneously across **traditional search SERPs (Google/Bing)** and **Generative Engine Optimization (GEO)** across ChatGPT, Perplexity, Claude, and Google AI Overviews. When competitors neglect machine-readable entity hygiene or trap pricing inside client-side JS shells, your brand can capture high-intent AI citations and organic comparison traffic ahead of them.

---

## 1. Deconstructing the 0–100 SEO & GEO Readiness Score

`src/extractors/seo-geo-extractor.mjs` computes a weighted 0–100 score per crawled page across five technical pillars:

| Pillar | Max Points | Exact Forensic Signals Evaluated | How to Exploit Rival Weaknesses |
| --- | ---: | --- | --- |
| **Meta & Title Hygiene** | 20 | `<title>` (ideal 20–70 chars), `<meta name="description">` (80–170 chars) | Outrank truncated, missing, or duplicated SERP metadata |
| **JSON-LD Schema Density** | 25 | Valid `<script type="application/ld+json">` blocks + `@graph` entity diversity | Ship complete `Organization`, `SoftwareApplication`, `Product`, `FAQPage` graphs |
| **GEO / AI-Search Readiness** | 20 | Valid `/llms.txt`, `/llms-full.txt`, entity-grounded factual pages | Become the primary machine-readable source cited by AI assistants |
| **Heading & Alt Hygiene** | 20 | Exact `1` `<h1>`, `>=2` `<h2>` tags, image `alt` coverage % | Capture accessibility equity and structured topical outline signals |
| **Canonical, OG & Security** | 15 | Canonical tag, OpenGraph tags (`>=3`), HTTPS, HSTS/CSP/XFO/Referrer headers | Prevent duplicate query-URL dilution and broken social previews |

---

## 2. Auditing `/llms.txt` & AI-Citation Visibility

Check `seoGeoIntelligence.llmsTxtPresent` and `seoGeoIntelligence.llmsFullTxtPresent`:

### Why `/llms.txt` Creates Immediate First-Mover GEO Leverage
1. AI assistants and research agents increasingly query `/llms.txt` to assemble verified facts on product scope, public pricing tiers, compliance posture, API capabilities, and comparison pages without parsing cluttered navigation HTML.
2. `src/crawler/robots-sitemap.mjs` explicitly protects against false positives (`isGenuineLlmsTxt`) by verifying `/llms.txt` does **not** return `text/html` or `<!doctype html>`. Many modern React/Next.js competitors accidentally serve their SPA catch-all HTML at `/llms.txt` with HTTP 200 and fail AI indexing silently!

### Actionable GEO Playbook Against Unprepared Rivals
When `llmsTxtPresent === false` or `jsonLdEntityTypes.length <= 1`:
- **Publish `/llms.txt` + `/llms-full.txt`:** Include concise factual sections covering core capabilities, exact public pricing tiers, compliance badges, integrations, and `/compare/*` links.
- **Embed Verified `FAQPage` + `SoftwareApplication` JSON-LD:** Pair human-readable comparison tables with valid JSON-LD `Question` / `acceptedAnswer` blocks answering high-intent switcher queries verbatim.
- **Avoid Pure Client-Side Pricing (`spaDetected: true`):** Non-browser LLM fetchers often fail to hydrate JS-only pricing grids. Serve clean SSR/SSG HTML so bots and humans read identical numbers.

---

## 3. Technical SEO Defect Taxonomy & Diagnostic Guide

Inspect `pageInventory` alongside `seoGeoIntelligence`:

### A. Heading Hierarchy Failures (`h1IssueCount`)
- **`h1Count === 0`:** Hero headline styled as `<div class="hero-title">` or `<span>` — weakens primary keyword topical signal for crawlers and screen readers.
- **`h1Count > 1`:** Navbar brand logos or stacked feature headings wrapped in `<h1>`, diluting semantic focus.
- **Flat `H2`/`H3` Outline:** Pages missing descriptive `H2` topic chunks underperform in featured-snippet extraction and RAG chunking.

### B. Missing or Generic Meta Descriptions (`missingMetaDescCount`)
- When rivals omit `meta[name="description"]` on `/pricing`, `/compare`, or `/customers`, search engines pull cookie-consent banners or footer links into SERP previews — cutting organic CTR even at top positions.

### C. Canonical Leakage & International `hreflang` Gaps
- Verify whether `canonicalUrl` resolves cleanly to the normalized HTTPS URL. Missing canonicals let paid campaign URLs (`?utm_source=...`) split link equity.
- For multi-region SaaS/ecommerce rivals, missing `hreflang` links indicate unlocalized international funnels ripe for regional capture.

### D. Image Alt Coverage (`altCoveragePct`)
- Alt coverage `< 75%` signals rushed CMS publishing, weakening both WCAG accessibility compliance and visual search discovery.

---

## 4. High-Impact JSON-LD Entity Matrix by Business Model

| Business Type | Minimum Recommended JSON-LD `@type` Set | Why It Wins AI & SERP Rich Results |
| --- | --- | --- |
| **B2B SaaS** | `Organization`, `SoftwareApplication`, `FAQPage` | Powers pricing rich snippets, brand entity clarity, and LLM feature grounding |
| **Ecommerce / D2C** | `Organization`, `Product`, `Offer`, `AggregateRating`, `FAQPage` | Surfaces live price, stock availability, and review stars directly in SERPs |
| **Content / Media** | `Organization`, `Article`, `BreadcrumbList`, `FAQPage` | Establishes topical authority, clean site hierarchy, and direct Q&A extraction |

---

## 5. Content & Search Intent White-Space Discovery

Cross-reference `meta.bucketsVisited`, `sitemap.discoveredCount`, and `copyIntelligence.faqs`:

| Observed Gap | Diagnostic Insight | High-ROI Content Execution |
| --- | --- | --- |
| Missing `comparison` bucket | Rival forfeits `"<Rival> alternative"` and `"<Rival> vs ..."` SERPs | Ship clean, factual `/compare/<rival>` pages with honest fit criteria |
| `sitemap.present === false` | Deep product/integration pages rely purely on internal crawl links | Maintain clean `sitemap.xml` indexing money, integration, and use-case routes |
| `< 3` FAQs extracted | Switching anxieties (`setup time`, `data export`, `pricing caps`) remain unanswered | Build structured FAQ accordions + `FAQPage` JSON-LD on pricing and comparison pages |
| High `spaDetected: true` ratio | Thin static HTML (`<250` chars) hides copy from lightweight bots | Out-index them with fast static/SSR pages (`< 200ms` TTFB) |

---

## 6. Security Headers & Engineering Trust Hygiene

Inspect `seoGeo.securityHeaders`:
- `Strict-Transport-Security` (HSTS)
- `Content-Security-Policy` (CSP)
- `X-Frame-Options`
- `X-Content-Type-Options`
- `Referrer-Policy`

When an enterprise-priced vendor scores poorly on HTTP security headers while simultaneously lacking `SOC 2` or `ISO 27001` disclosures, cautious IT buyers flag maturity risk. Pairing clean security headers with a transparent `/security` center differentiates immediately.

---

## 7. Worked GEO Gap Teardown

Suppose `xray-report.json` reveals:
- `seoGeoReadinessScore`: `48/100`
- `llmsTxtPresent`: `false`
- `jsonLdEntityTypes`: `["WebSite"]` (no `SoftwareApplication`, `FAQPage`, or `Organization`)
- `missingMetaDescCount`: `3` (`/pricing`, `/customers`, `/features`)

**Counter-Execution Plan:**
1. **Deploy `/llms.txt` + `/llms-full.txt`:** Document verified benchmarks, flat pricing tiers, integrations, and security posture cleanly in Markdown so AI research assistants cite your numbers accurately.
2. **Publish Complete `@graph` JSON-LD:** Combine `Organization`, `SoftwareApplication`, `Offer`, and `FAQPage` schemas on homepage, pricing, and `/compare/*` routes.
3. **Own Comparison SERPs:** Publish 3 factual bottom-of-funnel `/compare/<rival>` pages optimized with clean `H1 -> H2 -> H3` outlines, descriptive image `alt` tags (`100%` coverage), and crisp Q&A answers under 60 words for featured snippets.

### Avoiding Fake-200 `/llms.txt` Traps on Your Own Site
If you deploy on Next.js, Vercel, or Netlify SPA routing, always test:
```bash
curl -i https://yourdomain.com/llms.txt
```
Confirm `Content-Type: text/plain` or `text/markdown` — never let a catch-all rewrite return `text/html`.

---

## 8. Sample `/llms.txt` Counter-Template for Your Own Domain

If your competitor lacks `/llms.txt` (`llmsTxtPresent: false`), deploy a clean, factual Markdown manifest at `https://yourdomain.com/llms.txt`:

```markdown
# Your Brand Name
> One-sentence plain-English summary of who it serves and what it replaces.

## Key Differentiators & Pricing
- [Pricing](https://yourdomain.com/pricing): Flat workspace tiers starting at $149/mo, 30-day unconditional guarantee.
- [Compare vs Competitor](https://yourdomain.com/compare/competitor): Side-by-side onboarding speed & total cost comparison.
- [Security & Compliance](https://yourdomain.com/security): SOC 2 Type II & GDPR posture.
```

Keep `/llms.txt` strictly factual (zero marketing hype) so AI search systems cite your claims accurately without distortion.

---

## 9. SEO & GEO Audit Output Checklist

- State exact `seoGeoReadinessScore` and whether `/llms.txt` is genuinely present or absent/HTML-spoofed.
- Enumerate all detected JSON-LD `@type` entities and critical missing schemas (`SoftwareApplication`, `FAQPage`, `Product`).
- Flag every `spaDetected: true`, `h1IssueCount`, or `missingMetaDescCount` defect with exact `sourceUrl`.
- Audit `robots.txt` and `sitemap.xml` discovery depth (`sitemapUrlsDiscovered`).
- List **3 concrete bottom-of-funnel topics** (comparison pages, integration hubs, migration guides) where the rival has zero visible SERP/GEO coverage.
