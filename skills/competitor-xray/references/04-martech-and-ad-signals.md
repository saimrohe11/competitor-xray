# Playbook 04: MarTech, Ad Pixels & Infrastructure Signal Intelligence

A competitor's public HTML `<script>` tags, HTTP response headers, and `Set-Cookie` headers expose their true marketing budget allocation, growth channel mix, experimentation maturity, and engineering shipping velocity. This playbook shows how to translate raw detections from our **90-signature MarTech engine** (`src/extractors/martech-signatures.mjs`) into sharp go-to-market intelligence.

---

## 1. Translating Paid Ad Pixels into Acquisition Strategy

Never stop at an unanalyzed tool inventory ("detected Meta Pixel and Google Ads"). Map pixel clusters directly to unit economics and funnel intent:

| Detected Ad-Pixel Cluster | Acquisition Strategy Inference | High-Leverage Counter-Move |
| --- | --- | --- |
| **Meta Pixel + TikTok + Snap/Pinterest** | Paid-social demand creation; relies on short-form video hooks, UGC creative, and retargeting sequences | Capture high-intent comparison search (`"/vs-rival"`) and convert retargeted comparison shoppers with hard proof |
| **Google Ads (`AW-`) + Bing UET** | High-intent search bidding on category and competitor keywords; paying steep CPCs per click | Win on lower form friction (`1-field sandbox` vs `6-field demo`) to beat their conversion rate and CAC |
| **LinkedIn Insight + Qualified/Drift/Mutiny** | Enterprise Account-Based Marketing (ABM) targeting high-ACV buyers (`$20k+`) via title targeting + SDR routing | Win fast-moving mid-market buyers alienated by gated pricing and multi-week discovery calls |
| **Reddit + X (Twitter) + Quora Pixels** | Developer, indie, or niche community paid distribution targeting skeptical practitioner audiences | Strip 100% of marketing hype (`0` slop), publish transparent docs, benchmarks, and public pricing |
| **Zero Ad Pixels Observed** | Either organic/SEO/outbound driven, OR tracking tags fire strictly after GDPR consent acceptance | Record accurately as `"No pre-consent pixels observed"` — never assume zero ad spend blindly |

### Cross-Property Tag Forensics (`extractedId`)
When `martech-extractor.mjs` captures container or pixel IDs (`GTM-XXXX`, `G-XXXX`, `AW-XXXX`, `fbq('init', '...')`), compare IDs across subdomains or landing microsites to see whether the rival runs one unified growth container or fragmented agency microsites.

---

## 2. Auditing Experimentation & Product Analytics Maturity

Inspect `martechByCategory['A/B Testing & Personalization']` alongside `martechByCategory['Analytics & Session Replay']`:

### High Experimentation Maturity
- **Signature Cluster:** `Optimizely`, `VWO`, `Statsig`, `LaunchDarkly`, `AB Tasty`, `Kameleoon`, or `Mutiny` + `Amplitude` / `PostHog` / `Mixpanel` / `FullStory`.
- **Strategic Meaning:** Their headline, primary CTA, and pricing layout likely survived prior split tests. Do not compete via minor word swaps. Attack **structural business-model wedges** (flat vs. per-seat pricing, transparent tiers vs. demo wall, faster onboarding, or narrower vertical fit).

### Zero Client-Side Experimentation (`0` A/B Tools)
- **Signature Cluster:** Only `GA4` or `GTM` detected, zero experimentation tools, paired with high `slopDensityPer1kWords` and `maxFormFrictionIndex >= 45`.
- **Strategic Meaning:** The funnel likely reflects committee-written launch copy that has not been tested against real conversion drop-offs.
- **Counter-Move:** Prime target to out-convert immediately using `cro-content-writer` low-friction CTAs, concrete proof, and risk reversal.

### Session Replay Clues (`Microsoft Clarity`, `Hotjar`, `FullStory`)
- Detecting Clarity or Hotjar indicates the team is hunting for UX confusion, rage clicks, or form abandonment. Inspect their longest lead forms and pricing card toggles — those spots typically suffer the steepest drop-off.

---

## 3. Four Real-World MarTech Archetypes (Decoded)

### Archetype 1: D2C Ecommerce Scale-Up
- **Stack:** `Shopify` + `Meta Pixel` + `TikTok Pixel` + `Klaviyo` + `Gorgias` + `Shop Pay` + `Klarna`, `0` A/B testing tools.
- **Funnel Decoding:** Growth relies on Meta/TikTok acquisition creative feeding Klaviyo cart/browse email+SMS automation; Gorgias handles post-order support tickets; Klarna cushions AOV on higher-ticket bundles. Because no A/B tool runs on-site, PDP clarity, guarantee visibility, and ingredient/proof storytelling often lag far behind paid spend.

### Archetype 2: Product-Led Growth (PLG) Modern SaaS
- **Stack:** `Next.js` + `Vercel` + `PostHog` + `Customer.io` + `Stripe` + `Intercom` + `Cloudflare Turnstile`.
- **Funnel Decoding:** Engineering-first shipping cadence (`Vercel`), activation cohort tracking (`PostHog`), behavioral lifecycle triggers (`Customer.io`), self-serve card checkout (`Stripe`), and invisible spam protection (`Turnstile`). Expect `< 250ms` TTFB and sharp UX; differentiate via specialized niche depth, white-glove migration, or transparent flat team pricing.

### Archetype 3: Legacy Enterprise Incumbent
- **Stack:** `WordPress` + `Marketo` / `Pardot` + `Drift` / `Qualified` + `Google reCAPTCHA` + `Akamai`, `5+` field forms.
- **Funnel Decoding:** Heavy MQL scoring pipelines, slow marketing release cycles (tied to legacy CMS), and aggressive SDR qualification gates. Beat them relentlessly on self-serve time-to-value, zero setup bloat, and clear pricing.

### Archetype 4: Agile Marketing-Owned Brand Engine
- **Stack:** `Webflow` / `Framer` + `HubSpot` + `GA4` + `GTM` + `Crisp` / `Intercom`.
- **Funnel Decoding:** Growth marketers ship custom campaign pages independently without dev bottlenecks. Watch for aggressive search landing experiments and tight HubSpot UTM attribution inside hidden form fields.

---

## 4. Infrastructure, Speed & Security Header Signals

Review `meta.avgTtfbMs` and `CDN, Hosting & Security` detections:

| Infrastructure Signal | Diagnostic Interpretation | Conversion & SEO Impact |
| --- | --- | --- |
| `Cloudflare` / `Vercel` / `Fastly` (`TTFB < 250ms`) | Edge-cached static/SSR delivery | Strong Core Web Vitals; zero latency edge to exploit |
| Uncached Origin (`TTFB > 750ms`) | Heavy server rendering or WP plugin bloat | Wastes paid ad spend on click-to-paint bounce |
| `Google reCAPTCHA` / `hCaptcha` | Visible puzzle challenges on forms | Higher mobile lead-form abandonment |
| `Cloudflare Turnstile` | Invisible cryptographic challenge | Modern low-friction bot mitigation |

---

## 5. Interpreting Multi-Competitor Stack Overlap (`battlecard-diff.mjs`)

When comparing 2–5 rivals via `compare`:
1. **Channel Saturation vs. Unclaimed Channels:** If 3 rivals run `Meta Pixel` + `Google Ads`, expect fierce CPC competition there — check whether `LinkedIn`, `YouTube`, or organic `/compare` SEO is uncontested.
2. **Lifecycle Sophistication Gap:** If Competitor A runs `Customer.io` + `PostHog` while Competitor B runs `Mailchimp` + `GA4`, Competitor A likely converts trial signups far better via behavioral triggers.
3. **Experimentation Vacuum:** When `0/N` rivals run client-side A/B tools, rapid headline/pricing testing gives you a compounding monthly conversion edge.

---

## 6. Worked MarTech Evidence Block (`xray-report.json`)

```json
{
  "id": "hubspot",
  "name": "HubSpot Marketing/CRM",
  "category": "CRM, Email & Lifecycle",
  "matchSource": "script_src",
  "extractedId": "4829103",
  "evidenceSnippet": "https://js.hs-scripts.com/4829103.js",
  "strategicSignal": "Inbound lead-capture, CRM attribution, and email nurturing run through HubSpot."
}
```
Notice how every detection preserves **category**, **extracted ID**, **matchSource**, and **exact evidenceSnippet** so analysts never guess blindly.

---

## 7. Interpreting All 9 MarTech Signature Categories

Our 90-signature engine (`src/extractors/martech-signatures.mjs`) classifies every detection into one of nine tactical buckets:

| Category | Signature Count | Key Strategic Question Answered |
| --- | ---: | --- |
| `Paid Ad Pixels` | 10 | Which paid networks fund their top-of-funnel acquisition? |
| `Analytics & Session Replay` | 14 | Do they track product activation (`PostHog`/`Mixpanel`) or basic traffic (`GA4`)? |
| `CRM, Email & Lifecycle` | 12 | Is follow-up automated (`Customer.io`/`Klaviyo`) or SDR-heavy (`Marketo`/`Pardot`)? |
| `Chat & Support` | 9 | High-touch pre-sales chat (`Qualified`/`Drift`) vs. lean ticket inbox (`Crisp`/`Zendesk`)? |
| `A/B Testing & Personalization` | 7 | Are headlines actively split-tested (`Optimizely`/`VWO`) or static? |
| `Payments & Billing` | 9 | Self-serve PLG (`Stripe`/`Paddle`) vs. D2C (`Shop Pay`/`Klarna`) vs. invoice-gated? |
| `CMS & Ecommerce Platforms` | 11 | Marketing-owned agility (`Webflow`/`Framer`) vs. slower legacy (`WordPress`)? |
| `Frontend Frameworks` | 9 | Modern SSR (`Next.js`/`Astro`) vs. heavy CSR SPA bundles? |
| `CDN, Hosting & Security` | 9 | Edge-fast delivery (`Cloudflare`/`Vercel`) and form CAPTCHA friction? |

### Using Stack Signals Inside `cro-content-writer`
- **When rival runs `LinkedIn Insight` + `Marketo` + `0` A/B tools:** Expect slow enterprise messaging. Position your copy as fast, transparent, and frictionless for teams tired of waiting on IT or sales reps.
- **When rival runs `Meta Pixel` + `Klaviyo` + `Gorgias`:** Expect aggressive paid social retargeting. Anchor your comparison and landing pages on verified customer proof and transparent guarantees.

---

## 8. Cookie & HTTP Header Forensics (Beyond HTML `<script>` Tags)

Many modern growth stacks hide key infrastructure signals outside inline `<script>` tags:
- **Edge CDN Headers (`http_header`):** Inspect `cf-ray`, `x-vercel-id`, `x-nf-request-id`, `x-amz-cf-id`, and `x-shopify-stage` to identify hosting architecture even when client bundles are minified.
- **First-Party Tracking Cookies (`set_cookie`):** Inspect `_fbp`, `_ga`, `hubspotutk`, `__kla_id`, `ajs_anonymous_id`, and `intercom-id-*` emitted on response headers to confirm active server-side or edge tracking pipelines.
- **False-Positive Prevention:** `martech-signatures.mjs` matches exact script domains, global object initializers (`fbq('init'`, `posthog.init(`), and structured header keys rather than loose substrings inside marketing prose.

---

## 9. MarTech Reporting & Bridge Discipline

1. Always cite tool name + category + exact `matchSource` (`script_src`, `html_or_inline_js`, `http_header`, `set_cookie`) + `evidenceSnippet`.
2. Translate every cluster into concrete channel, budget, and experimentation insights rather than raw vendor trivia.
3. Explicitly note pre-consent boundaries whenever no ad pixels appear in public HTML/headers.
4. Highlight `0` detected A/B testing tools as a direct CRO iteration advantage when paired with high form friction or cliché copy.
5. Pass active ad-channel clues directly into `cro-handoff-brief.md` so `cro-content-writer` matches traffic temperature (cold paid social vs. warm bottom-of-funnel search).
6. Flag slow origin TTFB (`> 750ms`) or intrusive CAPTCHAs (`reCAPTCHA v2`) as friction levers when out-converting paid-search competitors.
