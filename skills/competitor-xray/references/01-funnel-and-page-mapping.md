# Playbook 01: Funnel Architecture & High-Value Page Mapping

Competitive teardowns fail when analysts read only a competitor's homepage. High-converting companies distribute persuasion, objection handling, pricing anchors, and proof across specialized funnel pages. This playbook explains how `competitor-xray` discovers, classifies, and diagnoses a rival's commercial funnel architecture.

---

## 1. The 8-Bucket CRO Funnel Taxonomy

`src/crawler/page-discoverer.mjs` scores internal links and `sitemap.xml` URLs by commercial buying gravity rather than letting low-intent blog posts consume the `--max-pages` crawl budget:

| Bucket | Priority | Canonical URL Patterns | Primary Persuasion & Funnel Role |
| --- | ---: | --- | --- |
| `homepage` | 100 | `/`, `/index.html` | Category framing, above-the-fold clarity, persona routing |
| `pricing` | 95 | `/pricing`, `/plans`, `/packages`, `/tiers`, `/billing` | Tier anchoring, billing cadence, trial & risk-reversal framing |
| `comparison` | 90 | `/vs-*`, `/compare`, `/alternative`, `/switch` | Bottom-of-funnel switcher capture & evaluation frame control |
| `product_features` | 85 | `/features`, `/platform`, `/solutions`, `/integrations` | Mechanism credibility, workflow visualization, ecosystem lock-in |
| `social_proof` | 80 | `/customers`, `/case-studies`, `/reviews`, `/stories` | Vertical outcome proof, ROI metrics, peer validation |
| `faq_objections` | 75 | `/faq`, `/security`, `/enterprise`, `/trust`, `/sla` | Procurement clearance, compliance reassurance, edge-case handling |
| `about_brand` | 65 | `/about`, `/company`, `/story`, `/mission` | Founder authority, longevity, category point-of-view |
| `blog_content` | 40 | `/blog/*`, `/resources/*` (capped at 2 pages) | Educational TOFU reach & organic keyword footprint |

### Trap & Infinite-Loop Filtering
`shouldSkipUrl()` drops low-value or infinite URL traps before they enter the crawl queue:
- **Static & Binary Assets:** `.png`, `.jpg`, `.svg`, `.pdf`, `.zip`, `.woff2`, `.mp4`, `.css`, `.js`
- **Auth & Transactional Endpoints:** `/login`, `/signin`, `/logout`, `/cart`, `/wp-admin`, `/wp-json`, `/xmlrpc.php`
- **Query-String Pagination & Facets:** `?page=`, `?paged=`, `?sort=`, `?filter=`, `?utm_*`, `?gclid=`, `?fbclid=`
- **Calendar & Archive Spirals:** `/2024/03/14/`, `/feed/`, `/rss/`

### URL Normalization Discipline
Before deduplicating, `normalizeUrl()` strips hash fragments (`#pricing`), strips tracking query parameters (`utm_source`, `gclid`, `fbclid`), removes trailing slashes, and collapses `/index.html` to `/`. This prevents the crawler from wasting limited page slots fetching identical URLs under UTM variants.

---

## 2. Diagnosing Missing Critical Funnel Buckets

Inspect `meta.bucketsVisited` and `meta.missingCriticalBuckets` inside `xray-report.json`. Every absent bucket highlights a structural conversion blind spot:

### Missing `pricing` Bucket
- **Symptom:** Header links route directly to `"Book a Demo"` or `"Contact Sales"`; `sitemap.xml` contains zero pricing routes.
- **Buyer Impact:** Self-serve practitioners and internal champions bounce when forced to schedule a 30-minute SDR qualification call solely to learn whether an entry plan costs \$49/mo or \$2,500/mo.
- **Counter-Move:** Publish clear anchor tiers, a self-serve team calculator, and transparent setup/cancellation terms.

### Missing `comparison` Bucket
- **Symptom:** Zero `/vs-*`, `/compare`, or `/alternatives` URLs discovered across internal links or sitemaps.
- **Buyer Impact:** High-intent prospects searching `"<Competitor> alternative"` or `"<Competitor> vs"` hit third-party directories instead of competitor-controlled positioning.
- **Counter-Move:** Build factual, timestamped `/compare/<rival>` pages capturing switcher queries with honest fit criteria.

### Missing `social_proof` Bucket
- **Symptom:** Proof stops at a single homepage logo strip with zero dedicated `/customers` or `/case-studies` hub.
- **Buyer Impact:** Late-stage buyers hunting for peer validation in their vertical (*"Does this handle fintech compliance?"*) stall in uncertainty.
- **Counter-Move:** Structure customer stories as **Baseline Bottleneck -> Deployed Mechanism -> Verified 30-Day Result**.

### Missing `faq_objections` / Trust Center
- **Symptom:** No `/faq`, `/security`, or `/trust` page; zero `SOC 2`, `GDPR`, `HIPAA`, or `ISO 27001` certifications detected.
- **Buyer Impact:** IT security and procurement reviewers stall deals at the finish line even when practitioners love the tool.
- **Counter-Move:** Surface security posture, export ownership, and onboarding timelines directly beside pricing CTAs.

---

## 3. Above-the-Fold Hero & Navigation Forensics

Inspect `positioning.heroH1`, `positioning.heroSubheadline`, `positioning.heroPrimaryCta`, and `conversionIntelligence.announcementBars`:

### The 5-Second Clarity Audit
Score the competitor's above-the-fold block on three concrete questions:
1. **Target Buyer Specificity:** Does the hero name a real ICP or role (`"for B2B RevOps teams"`), or hide behind generic fluff (`"for modern businesses"`)?
2. **Functional Category Clarity:** Does a visitor understand what the software or offer actually does within 5 seconds?
3. **Quantified Outcome:** Does the subheadline commit to a measurable time, cost, or conversion delta rather than adjectives?

### Hero Failure Archetypes
- **Abstract Manifesto Hero:** `"Reinventing Intelligent Growth for Tomorrow's Teams"` -> Fails category clarity; leaks paid ad clicks immediately.
- **Dual-Generic CTA Deadlock:** Primary CTA `"Get Started"` + Secondary CTA `"Learn More"` -> Neither communicates what happens after clicking.
- **Header Bloat / Announcement Clash:** Top promo bar + 8 nav links + floating chat bubble burying the primary conversion path on 13-inch laptop viewports.

---

## 4. Form Friction & Lead-Capture Path Audit

Examine `conversionIntelligence.forms`, `avgFormFrictionIndex`, and `maxFormFrictionIndex`:

| Friction Index | Typical Form Structure | Observed Conversion Drag | Counter-Positioning Execution |
| --- | --- | --- | --- |
| `0–25` (Low) | 1–2 fields (work email only), value-rich submit CTA | Minimal drop-off; rapid PLG pipeline capture | Match entry speed while improving onboarding time-to-value |
| `26–49` (Moderate) | 3–4 fields (name, email, company, role) | Moderate mobile friction; acceptable for warm intent | Auto-enrich company metadata from work email domain |
| `50–74` (High) | 5+ fields, mandatory company size + phone ask | Heavy abandonment among technical evaluators | Replace phone gate with 1-field ungated trial + optional calendar |
| `75–100` (Severe) | 6+ fields, mandatory phone + credit card + `"Submit"` | Maximum buyer anxiety; massive push force for switching | Headline contrast: `"No sales call, no credit card, live in 3 min"` |

### Hidden UTM & CRM Telemetry Clues
Inspect `form.utmFields` alongside `martechIntelligence`:
- Forms capturing hidden `utm_source`, `utm_medium`, `utm_campaign`, `gclid`, and `fbclid` piped into `HubSpot` or `Marketo` indicate disciplined multi-touch attribution.
- Conversely, high-friction forms paired with zero UTM hidden inputs suggest an unoptimized legacy lead process leaking paid spend.

---

## 5. CSR/SPA Rendering & Speed Diagnostics

Check `meta.avgTtfbMs` and `spaDetected`:
- **Fast Static / Edge SSR (`TTFB < 250ms`, `spaDetected: false`):** Full HTML copy, headings, and JSON-LD arrive immediately on first byte.
- **Slow Origin (`TTFB > 750ms`):** Uncached server stacks increase bounce rates on paid social and search clicks.
- **Sparse CSR Shell (`spaDetected: true`):** Initial HTML contains `< 250` visible chars around `<div id="root">`. Lightweight crawlers and many AI fetchers miss core messaging unless SSR is enabled. Re-run with `--render` when Playwright is available locally, and highlight SSR HTML speed as an SEO/GEO edge.

---

## 6. Vertical Funnel Benchmarks (B2B SaaS vs. D2C vs. DevTools)

| Industry Vertical | Expected Funnel Footprint | Red Flag if Missing |
| --- | --- | --- |
| **B2B SaaS** | `homepage`, `pricing`, `compare`, `customers`, `security` | Missing `pricing` or `compare` triggers immediate buyer friction |
| **D2C Ecommerce** | `homepage`, product collections, FAQ, reviews, cart checkout | Missing refund/shipping guarantee or verified review counts |
| **Developer APIs** | `homepage`, `pricing`, `docs`, `changelog`, `security` | Gating API docs or SDK quickstarts behind demo forms kills adoption |

---

## 7. Worked Diagnostic Example (`xray-report.json` Walkthrough)

Suppose `xray-report.json` surfaces:
```json
{
  "meta": {
    "bucketsVisited": ["homepage", "pricing", "customers"],
    "missingCriticalBuckets": ["comparison", "faq_objections"],
    "avgTtfbMs": 640
  },
  "conversionIntelligence": {
    "maxFormFrictionIndex": 72,
    "lowFrictionCtaCount": 0,
    "highFrictionCtaCount": 4
  }
}
```
**Analyst Synthesis:**
1. The competitor forces every buyer through a 6-field SDR phone gate (`Friction 72/100`) and uses `0` value-specific CTAs.
2. Zero `/compare` or `/faq` pages exist to neutralize migration anxiety.
3. **Bridge Action:** Instruct `cro-content-writer` to lead with a 1-field ungated live sandbox CTA (`"Run Free 60-Second Audit"`), publish `/compare/<rival>`, and surface migration FAQs above the fold.

---

## 8. Funnel Mapping Final Verification Checklist

- Record exact `bucketsVisited`, `missingCriticalBuckets`, and `meta.avgTtfbMs`.
- Map click depth from homepage -> pricing -> primary conversion path.
- Quote the highest-friction form's `visibleFieldCount`, `asksPhone`, `submitText`, `formFrictionIndex`, and `sourceUrl`.
- Flag every `spaDetected: true` route requiring SSR or `--render` verification.
- Pass every architectural bottleneck directly into `cro-handoff-brief.md` Sections 2 and 3.
