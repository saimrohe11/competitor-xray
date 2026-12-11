# Playbook 03: Pricing Psychology, Tier Anchoring & Risk-Reversal Intelligence

Pricing pages reveal the widest gap between what a competitor promises in hero copy and how painful it actually is to evaluate or buy their product. This playbook teaches how to audit `pricingIntelligence` and `hydrationIntelligence` inside `xray-report.json` to uncover anchoring weaknesses, hidden cost traps, and missing risk-reversal wedges.

---

## 1. Classifying Competitor Pricing Transparency

Inspect `pricingIntelligence.hasTransparentPricing` and `pricingIntelligence.isDemoGated`:

### Archetype A: Transparent Self-Serve PLG (`hasTransparentPricing: true`, `isDemoGated: false`)
- **Profile:** Public numeric tiers across entry and growth plans paired with self-serve trial or checkout (`Stripe` / `Paddle` / `Lemon Squeezy`).
- **Where Weaknesses Hide:** Look closely for hidden multiplication taxes (`/user/month` or `/seat`), steep feature cliffs (`SSO`, `webhooks`, or `export` gated at 4x the entry price), or tricky annual-only display pricing.

### Archetype B: Hybrid Anchored (`hasTransparentPricing: true`, top tier = `Custom`)
- **Profile:** 2–3 public numeric tiers anchoring a `"Custom — Contact Sales"` Enterprise column.
- **Diagnostic Question:** What exact capability forces a team into `"Custom"`? If basic role-based permissions, audit trails, or API access require enterprise negotiation, growing 20-person teams experience artificial budget friction.

### Archetype C: Opaque / Demo-Gated (`hasTransparentPricing: false`, `isDemoGated: true`)
- **Profile:** Zero numeric prices anywhere on the domain; every CTA reads `"Get a Quote"`, `"Request Pricing"`, or `"Book a Demo"`.
- **Buyer Psychology Impact:** Modern B2B champions screen 3–5 vendors asynchronously before involving procurement. Hiding prices breeds suspicion of surprise implementation fees and rigid multi-year contracts.
- **Counter-Move:** Publish crystal-clear anchor pricing and a 30-second cost estimator so champions can forward an exact monthly budget to their manager immediately.

---

## 2. Decoding Tier Anchoring, Decoys & Price Cliffs

Inspect `pricingIntelligence.tiers` systematically:

| Tier Attribute | Pattern to Audit | Strategic Meaning & Counter-Play |
| --- | --- | --- |
| `highlighted` (`true`) | Which tier receives `"Most Popular"` badge? | Exposes target ACV sweet spot (`Growth` vs `Pro`) |
| `amount` Progression | Starter `$29` -> Growth `$99` -> Scale `$599` | A `>= 4x` cliff strands scaling mid-market teams; insert a smooth bridge tier |
| `cadence` | `monthly` vs `annual` vs `usage_based` (`/seat`) | Per-seat pricing punishes inviting stakeholders; counter with unlimited seats |
| `featuresCount` | 5 outcome bullets vs. 30 micro-feature rows | Bloat induces decision paralysis; keep top card benefits crisp and scannable |
| `ctaText` | `"Start Free"` vs `"Talk to Sales"` on highlighted tier | Gating the middle tier stalls bottom-up product adoption |

### Monthly vs. Annual Lock-In Framing
Inspect `pricingIntelligence.annualDiscounts`:
- Typical annual incentives land at `15%–20%` (`"Save 20%"` or `"2 months free"`).
- **The Deceptive Toggle Trap:** Some rivals display `"$49/mo"` by default (tiny asterisk: *billed annually at $588 upfront*) while true monthly billing costs `"$79/mo"` (`+61%` surcharge). Calling out `"True monthly flexibility with zero annual penalty"` immediately builds trust with cash-conscious buyers.

---

## 3. Extracting Hidden Pricing from Client Hydration JSON

Check `hydrationIntelligence.discoveredPlans`!
- On Next.js (`__NEXT_DATA__`), Nuxt (`__NUXT_DATA__`), and Shopify (`data-product-json`) storefronts, inactive billing toggles, localized currencies (`USD`/`EUR`/`GBP`/`INR`), or unpublished tier slugs frequently sit inside serialized hydration JSON even when hidden in inactive DOM tabs.
- **Strict Verification Discipline:** Treat hydration pricing clues as verifiable only when accompanied by clear key context (`name`, `amount`, `cadence`), and always cite whether a figure came from visible DOM HTML or `__NEXT_DATA__`. Never fabricate missing enterprise tiers.

### Example Hydration Extraction Payload
```json
{
  "hydrationIntelligence": {
    "frameworks": ["Next.js (__NEXT_DATA__)"],
    "discoveredPlans": ["Starter: 49", "Growth: 149", "Scale: 399"]
  }
}
```
Notice how `__NEXT_DATA__` confirms exact tier amounts even if a tab-toggle JS script hides annual vs. monthly variants initially.

---

## 4. Trials & The Risk-Reversal Vacuum

Evaluate `pricingIntelligence.trials` and `pricingIntelligence.guarantees`:

### Trial Friction Spectrum (Best -> Worst for Buyer)
1. **Free Forever Plan / Ungated Interactive Sandbox:** Zero registration anxiety; immediate hands-on proof.
2. **14-Day or 30-Day Free Trial (No Credit Card Required):** High conversion velocity; zero fear of accidental renewal charges.
3. **Free Trial Requiring Credit Card Upfront:** Drops signup volume steeply and signals reliance on billing inertia.
4. **Demo-Only / No Trial:** Maximum conversion drag — buyers assume onboarding is too fragile for self-serve use.

### Turning Missing Guarantees (`guarantees: []`) into Conversion Leverage
When `guarantees.length === 0`, the competitor forces buyers to carry 100% of switching and implementation risk. Deploy one of four concrete risk-reversal wedges:
- **Unconditional Money-Back Guarantee:** `"Try it risk-free for 30 days — full refund in one email, zero exit interviews."`
- **Migration Time SLA:** `"Imported and live within 48 hours or your first month is free."`
- **Zero Lock-In Exit Promise:** `"Export 100% of your data in CSV/JSON and cancel online in two clicks."`
- **Price-Lock Commitment:** `"No surprise per-seat hikes for 24 months."`

---

## 5. Worked 10-Seat Total Cost & Offer Comparison

Suppose Rival A charges **`$39/user/month`** (`usage_based`, `0` guarantees, credit card required for trial) while your offer uses **`$149/month` flat for unlimited seats** + 30-day unconditional guarantee:

| Cost & Risk Dimension | Rival A (Scraped) | Your Counter-Offer |
| --- | --- | --- |
| **10-Person Team Monthly Cost** | `$390/month` (`$4,680/yr`) | `$149/month` (`$1,788/yr`) — `62%` savings |
| **Adding 5 Read-Only Viewers** | `+$195/month` penalty | `$0` extra (unlimited seats) |
| **Trial Friction** | Credit card upfront (`14-day`) | Interactive sandbox + zero-card trial |
| **Risk Reversal** | None published (`guarantees: []`) | 30-day unconditional refund + 1-click export |

Presenting concrete team-size math directly inside `/compare/rival-a` converts internal budget champions far faster than vague `"affordable pricing"` claims.

---

## 6. Checkout & Billing Stack Clues (`conversionIntelligence.checkoutSignals`)

- **`Stripe` / `Paddle` / `Lemon Squeezy`:** Smooth self-serve SaaS upgrades; focus differentiation on pricing model fairness and risk reversal.
- **`Shop Pay` / `Klarna` / `Afterpay` (D2C):** Optimized checkout velocity + installment financing; focus on bundle clarity, shipping speed, and satisfaction guarantees.
- **Zero Checkout Signals + Demo Forms:** Enterprise friction; outflank with instant self-serve onboarding.

---

## 7. Multi-Currency & International Pricing Gaps

Examine `pricingIntelligence.currenciesFound` and `seoGeo.hreflangs`:
- **Single-Currency Lock (`["USD"]` only):** International buyers in Europe, UK, Canada, India, or Australia face FX conversion surprises on monthly card statements and cannot easily expense local invoices.
- **Localized Pricing Wedge:** Publishing native `EUR`, `GBP`, `INR`, or `CAD` checkout rails via Stripe/Paddle/Razorpay removes cross-border card declines and boosts international conversion.

### D2C & Subscription Offer Stress-Tests
1. **Free Shipping / Minimum Order Cliff (D2C):** Check announcement bars (`conversionIntelligence.announcementBars`) for high free-shipping thresholds (`$95+`) or missing bundle discounts.
2. **Annual Prepay Pressure (SaaS):** Flag rivals whose advertised price requires a 12-month upfront lump sum without a monthly option.
3. **Hidden Setup or Onboarding Fees:** Inspect pricing fine print and FAQs for `"implementation fee"` or `"mandatory onboarding package"` — highlight `"Zero setup fees — self-serve in 5 minutes"` against them.

---

## 8. Real `pricingIntelligence` JSON Schema Reference

Inspect these exact keys inside `xray-report.json` when auditing pricing offers:

```json
{
  "pricingIntelligence": {
    "hasTransparentPricing": true,
    "isDemoGated": false,
    "currenciesFound": ["USD"],
    "minPrice": 49,
    "maxPrice": 299,
    "billingCadences": ["monthly", "annual", "usage_based"],
    "annualDiscounts": [{ "text": "Save 20% annually", "discountPercent": 20 }],
    "trials": ["14-day free trial"],
    "guarantees": []
  }
}
```
Notice how `guarantees: []` paired with `usage_based` instantly flags two concrete counter-positioning advantages (unlimited seats + 30-day unconditional refund).

---

## 9. Pricing Intelligence Checklist

- Cite exact `currenciesFound`, `minPrice`, `maxPrice`, `tiers`, `trials`, and `guarantees` with `sourceUrl`.
- Mark opaque enterprise tiers honestly as `"Opaque / Demo-Gated"` — never guess unprinted numbers.
- Flag per-seat multipliers, high tier cliffs (`>= 3x`), and card-upfront trial gates.
- Compare 10-user annual TCO when countering per-seat competitors with flat workspace pricing.
- Surface missing guarantees (`guarantees.length === 0`) as a core `Anxiety` neutralizer in `cro-handoff-brief.md`.
