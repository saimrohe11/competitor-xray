# Playbook 06: Ethical Counter-Positioning CRO Playbook

Competitive teardowns only pay off when they produce sharper, higher-converting positioning — **never** derivative "me-too" copy or plagiarized phrasing. This playbook defines the **Ethical Differentiation & Counter-Positioning System** built into `competitor-xray` and verified deterministically by `scripts/originality-check.mjs`.

---

## 1. Core Doctrine: Attack Structural Constraints, Not People

The strongest competitive copy never smears rivals with petty insults or unverified claims. Instead, it locates **structural trade-offs baked into the competitor's business model, pricing, form UX, or MarTech stack** and frames your offer as the intentional antidote.

| Competitor Structural Constraint | Ethical Counter-Positioning Wedge | Proof Required to Convert Skeptics |
| --- | --- | --- |
| **Sales-gated demo wall** (5+ fields, mandatory phone, hidden price) | **"See exact pricing and run a live audit in 60 seconds — zero sales gate."** | Public pricing tiers + interactive sandbox or instant trial |
| **Per-seat licensing tax** (`$29–$59/user/month`) | **"Bring your entire ops, product, and finance team with zero seat penalty."** | Side-by-side 10-user annual cost breakdown |
| **Slop-heavy abstract messaging** (`"next-gen seamless synergy"`) | **"Concrete operational workflow + measurable hours saved in week one."** | Attributed customer quote with baseline -> after numbers |
| **No risk reversal / annual lock-in** (`guarantees: []`) | **"30-day unconditional refund + 1-click CSV/JSON export anytime."** | Plain-English guarantee link right below every CTA |
| **Legacy bloated implementation** (`TTFB > 750ms`, 4-week onboarding) | **"Live in 12 minutes with one read-only integration — no consultants needed."** | Step-by-step setup timeline + real customer migration quote |

---

## 2. Converting Rival Friction into JTBD Four Forces Copy

Translate `exploitableWeaknesses` directly into **Jobs-To-Be-Done (JTBD)** persuasion copy:

### Force 1: Push Force (Why Buyers Abandon the Rival)
Source directly from verified friction recorded in `xray-report.json`:
- Multi-step lead gates (`maxFormFrictionIndex >= 45`) forcing phone calls before product visibility
- Sudden tier pricing cliffs or hidden enterprise security upsells
- Static, cliché-saturated landing pages (`slopDensityPer1kWords >= 2`) leaving concrete workflows unexplained

### Force 2: Pull Force (Why Buyers Switch to You)
Construct your Hero H1 and Subheadline around the exact opposite buyer experience:
- **Specific Buyer + Specific Bottleneck:** Name who the offer serves and which painful bottleneck disappears.
- **Concrete Mechanism:** Explain *how* your architecture delivers the outcome without the rival's bloat.
- **Measurable Timeframe:** Replace vague speed adjectives with concrete onboarding expectations.

### Force 3: Anxiety Neutralization (Removing Switching Risk)
Even dissatisfied buyers freeze when switching looks risky. Place explicit risk reducers immediately beside every primary CTA and pricing card:
- **Migration Anxiety:** `"Import CSV or connect existing workspace in under 10 minutes"`
- **Financial Anxiety:** `"14-day free trial — no credit card required"` + `"30-day money-back guarantee"`
- **Compliance Anxiety:** Display only real, verified certifications (`SOC 2 Type II`, `GDPR`, `ISO 27001`)

### Force 4: Habit Neutralization (Beating Status-Quo Inertia)
Replace heavy `"Book a 45-Minute Discovery Call"` commitments with a **tiny, instant-value micro-step** (`low_friction_value` CTA) such as `"Run Free Live Audit"`, `"Explore Interactive Sandbox"`, or `"Calculate Team Savings"`.

---

## 3. High-Converting `/compare/<competitor>` Page Blueprint

When competitors omit the `comparison` funnel bucket (`missingCriticalBuckets` includes `comparison`), publish a fair, evidence-grounded comparison page following this five-block structure:

1. **Disarm Skepticism Immediately ("Who Each Tool Fits Best"):** Acknowledge 1–2 genuine scenarios where the competitor fits well. Stage 4 buyers trust balanced honesty far more than all-green marketing tables.
2. **Evidence-Grounded Comparison Table:** Compare ONLY verifiable public facts observed in `xray-report.json`:
   - Entry price & per-seat vs. flat billing model
   - Time-to-try (self-serve trial vs. sales-gated demo)
   - Risk reversal / cancellation terms
   - Compliance & `/llms.txt` / API transparency
3. **"Switch to Us If..." vs. "Stay with Rival If..." Callout:** Pre-qualifies high-intent switchers and reduces post-sale churn.
4. **3-Step Migration & Switching Guarantee Block:** Remove fear of losing historical records or breaking active team workflows.
5. **Freshness Verification Stamp:** Cite `"Verified against public documentation as of YYYY-MM"` so legal and procurement reviewers trust accuracy.

---

## 4. Mandatory Anti-Plagiarism & Slop-Free Guardrails

`competitor-xray` enforces **Anti-Plagiarism by Architecture**:

1. **Zero Cliché Leakage:** Every phrase flagged in `cro-handoff-brief.md` Section 5 (`mustAvoidCliches`) is strictly banned from your output.
2. **Zero Sentence Cloning:** Never swap two nouns inside a competitor's H1, bullet list, or FAQ answer. Draft fresh copy from the buyer's JTBD pain and your product's unique mechanism.
3. **Hard Originality Verification (`scripts/originality-check.mjs`):**
   - **5-gram overlap:** Must remain `<= 5%` (aim for `< 2%`).
   - **8-gram verbatim phrases:** Must equal `0`.
   - **Sentence Jaccard similarity:** Flag any sentence `> 0.45`; hard fail at `>= 0.70`.
4. **Score Superiority:** Target `copyStrengthScore` >= rival + 20 (`you:we >= 2.0:1`, Flesch-Kincaid `<= 9.0`, `0` AI-slop phrases).

---

## 5. Worked Counter-Copy Rewrite Example

**Scraped Competitor Copy (DO NOT COPY):**
> *"Acme Analytics revolutionizes your marketing stack with seamless next-generation dashboards. Book a demo today to unlock the power of your data."*

**Counter-Positioned Original Draft (PASSES originality check at 0% overlap):**
> *"Stop waiting six weeks for analysts to answer basic attribution questions. Connect Stripe and HubSpot in four minutes, inspect live cohort payback on one screen, and cancel online anytime under our 30-day refund promise."*

Notice why this draft passes every check:
- **Originality Gate:** `0%` 5-gram overlap, `0` 8-gram matches, `< 0.15` max sentence Jaccard similarity.
- **Zero Slop:** Eliminates `"revolutionizes"`, `"seamless"`, `"next-generation"`, and `"unlock the power"`.
- **JTBD Clarity:** Attacks concrete delay pain, introduces 4-minute Stripe/HubSpot mechanism, and includes explicit 30-day risk reversal.

---

## 6. Interpreting `scripts/originality-check.mjs` Diagnostics

Run the automated originality verification CLI after drafting counter-copy:

```bash
node scripts/originality-check.mjs --draft ./new-copy.md --competitor ./xray-output/xray-report.json --max-overlap 5
```

| Diagnostic Metric | Pass Target | Meaning if Exceeded & How to Fix |
| --- | --- | --- |
| `fiveGramOverlapPct` | `<= 5.0%` | Too many 5-word sequences echo rival text; rewrite headings and feature bullets in concrete buyer language |
| `eightGramMatchCount` | `0` | Verbatim 8+ word phrase copied from competitor; locate reported `startLine–endLine` and replace completely |
| `similarSentences` (`Jaccard > 0.45`) | `0` above `0.70` | Sentence borrows rival word bag even after light reordering; invert sentence from buyer pain perspective |

### Automated CI Integration
Teams running `cro-content-writer` in CI can combine quality + originality into one step:
```bash
node scripts/originality-check.mjs --draft ./landing-page.md --competitor ./xray-output/xray-report.json --max-overlap 5 --json
```
Any exit code `1` blocks publication automatically until overlap drops safely below threshold.

---

## 7. Multi-Competitor Counter-Positioning Matrix (`compare` Mode)

When running `compare <u1> <u2> ... --bridge-cro`, prioritize **Unclaimed White Space** before attacking individual features:

| White-Space Pattern (`battlecard-diff.mjs`) | Why It Converts Immediately | Copy Execution Rule |
| --- | --- | --- |
| `0/N` rivals offer money-back guarantees | Buyers expect vendor lock-in across the whole category | Make your 30-day unconditional refund part of the subheadline microcopy |
| `N/N` rivals gate pricing behind sales demos | Evaluators feel exhausted by discovery calls | Publish full tier pricing + 10-seat calculator in section 2 |
| `0/N` rivals publish `/llms.txt` | AI search assistants lack clean comparison citations | Ship `/llms.txt` + structured `/compare/*` hubs first |
| `N/N` rivals repeat identical clichés | Every vendor homepage blurs together | Ban the entire shared `industryCliches` list inside `cro-content-writer` |

---

## 8. Ethical Red-Lines (Never Cross)

- **Never fabricate competitor stats or pricing:** If pricing was gated behind `"Contact Sales"`, label it accurately as `"Opaque / Demo-Gated"`.
- **Never claim compliance or third-party ratings you do not hold:** Only cite verified `SOC 2`, `GDPR`, or `G2` metrics belonging to the user's real product.
- **Never copy visual brand trademarks or scrape protected behind-login portals.**

---

## 9. Final Counter-Copy Pre-Ship Audit

- Does every competitive contrast trace back to a real `sourceUrl` and `evidenceSnippet` in `xray-report.json`?
- Have all unverified claims, fake ratings, or guessed competitor pricing numbers been removed?
- Did `node scripts/originality-check.mjs` exit `0` (`VERDICT: PASS`) against all compared competitor corpora?
- Did `cro-content-writer` (`cro-lint.mjs`) confirm readability, `you:we >= 2:1`, and zero slop?
