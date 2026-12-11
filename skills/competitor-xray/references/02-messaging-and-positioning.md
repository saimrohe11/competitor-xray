# Playbook 02: Messaging Teardown, April Dunford Positioning & Schwartz Calibration

Surface-level competitive reviews stop at subjective impressions ("their copy looks clean"). This playbook turns `copyIntelligence` and `positioning` data inside `xray-report.json` into quantitative messaging forensics anchored in **April Dunford's Obviously Awesome framework** and **Eugene Schwartz's 5 Stages of Market Sophistication**.

---

## 1. Forensic Copy Metrics Breakdown

Evaluate `copyIntelligence` across four deterministic measurements:

### A. Customer-Centricity (`youWeRatio`)
- **Elite Benchmark (`>= 2.0:1`):** Copy consistently centers the buyer's operational world (`"you"`, `"your team"`, `"your pipeline"`).
- **Balanced (`1.2:1 – 1.9:1`):** Solid customer framing without severe corporate navel-gazing.
- **Vendor-Centric Failure (`< 1.0:1`):** Company-obsessed prose (`"We built"`, `"Our revolutionary AI"`, `"Our mission"`). Buyers care about their bottleneck first, your origin story last.
- **Counter-Move:** Invert opening hooks in `cro-content-writer` so the first 150 words hold `you:we >= 2.5:1`.

### B. Cognitive Load & Readability (`avgFleschKincaid`)
- **Conversion Sweet Spot (Grade `6.0 – 9.0`):** Punchy 10–14 word sentences, active verbs, zero nested subordinate clauses.
- **Moderate Drag (Grade `9.5 – 12.0`):** Acceptable for technical API documentation, sluggish for paid landing pages.
- **Enterprise Fog (`> 12.5`):** Abstract nominalizations (`"facilitating cross-departmental synergy optimization"`). Beat ruthlessly with concrete plain English.

### C. AI-Slop & Cliché Density (`slopDensityPer1kWords`)
`copy-extractor.mjs` audits visible text against 28 high-frequency SaaS/AI clichés (`revolutionize`, `game-changer`, `seamless`, `unleash`, `supercharge`, `all-in-one solution`, `next-generation`, `cutting-edge`, `synergy`, `elevate your`, `empower your`, `world-class`, `frictionless`):
- **`0.0` hits/1k words:** High editorial discipline; every adjective earns its place.
- **`1.0 – 3.0` hits/1k words:** Cliché drift; buyers subconsciously tune out generic claims.
- **`> 3.0` hits/1k words:** **Slop-saturated copy.** When a rival sounds like generic LLM output, concrete operational specificity and hard numbers win disproportionate trust.

### D. Heading Hierarchy & Scannability
Inspect `copy.headings` (`H1`–`H4`):
- **Strong Signal:** Headings read sequentially like an executive summary of buyer pain -> mechanism -> proof -> risk reversal.
- **Weak Signal:** Headings consist only of single generic nouns (`"Analytics"`, `"Automation"`, `"Security"`, `"Scale"`) forcing visitors to read dense paragraphs to decode the benefit.

---

## 2. Reverse-Engineering April Dunford's 5 Positioning Components

Map the rival's extracted `heroH1`, `heroSubheadline`, `headings`, `keyBullets`, and `faqs` onto April Dunford's five positioning pillars:

| Positioning Pillar | Forensic Evidence to Inspect | Exploitable Rival Weakness |
| --- | --- | --- |
| **1. Competitive Alternatives** | `/compare` claims, `"ditch spreadsheets"` phrases, FAQ contrasts | Misidentifying the real alternative (most buyers still use spreadsheets or manual ops) |
| **2. Unique Attributes** | Repeated `H2` capabilities, integration callouts, hydration props | Pitching table-stakes features (`"Real-time dashboards"`, `"24/7 support"`) as unique |
| **3. Value & Outcomes** | Quantified claims (`3.2x faster`, `14 hrs saved/wk`) vs. feature nouns | Stopping at *what the button does* instead of *what expensive failure it prevents* |
| **4. Target Customer Segment** | Explicit role/industry nouns in hero, logos, and testimonials | Broad `"for teams of every size"` copy that appeals deeply to no one |
| **5. Market Category** | `<title>` tag, hero noun phrase, JSON-LD `@type` | Fighting inside a hyper-crowded generic bucket without carving an ownable niche |

### Three High-Leverage Dunford Counter-Plays
1. **Segment Narrowing:** If a rival targets `"modern revenue teams"`, slice off `"multi-entity SaaS finance teams on NetSuite + Stripe"` with bespoke vocabulary and workflow proof.
2. **Alternative Reframing:** If a rival only compares themselves against legacy enterprise bloat, frame your offer against both their slow setup *and* manual spreadsheet error risk.
3. **Outcome Quantification:** Convert every feature noun into saved engineering hours, faster close speed, or avoided revenue leakage.

---

## 3. Calibrating Eugene Schwartz Market Sophistication (Stages 1–5)

`intelligence-synthesizer.mjs` proposes `positioning.marketSophistication.level`. Audit and calibrate it carefully using this framework:

| Stage | Buyer Psychology | What Competitors Are Saying | Winning Counter-Positioning Play |
| --- | --- | --- | --- |
| **Stage 1** | Unaware of existing solutions | Simple direct promise: `"Automate invoice reconciliation"` | Clear, jargon-free explanation of the core outcome |
| **Stage 2** | Early awareness; rivals copy claims | Bigger quantitative claim: `"Reconcile 3x faster"` | Sharpest specific benefit + concrete time/cost math |
| **Stage 3** | Skeptical of bare benefit promises | Mechanism claim: `"Powered by Triple-Check AI"` | Name and explain a **concrete, believable proprietary mechanism** |
| **Stage 4** | Crowded mechanism battle; comparison shoppers | Expanded mechanism + `/compare` grids + superlatives | Escalate **verifiable proof, transparent pricing, live sandbox, and risk reversal** |
| **Stage 5** | Cynical & immune to hype | Lifestyle brand vibes or heavy discounting | Lead with **buyer identity, radical honesty about trade-offs, and raw proof** |

### Exploiting Schwartz Stage Mismatch
One of the easiest wins in CRO occurs when a competitor in a mature **Stage 4** market publishes **Stage 2** slop headlines (*"Supercharge Your Pipeline Seamlessly"*):
- Skeptical buyers demand *how* it works and *proof* it works before booking a call.
- Countering with **Stage 3/4 Mechanism + Proof Copy** immediately differentiates your offer as credible and engineered for practitioners.

---

## 4. Objection Mining via Extracted FAQs & Microcopy

Inspect `copyIntelligence.faqs` and `copyIntelligence.microcopy`:
1. **Answered Objections = Known Friction:** Repeated FAQs about setup complexity, contract minimums, or security reveal what prospects challenge most on sales calls.
2. **Omitted Objections = Hidden Landmines:** Check whether the competitor ducks:
   - True implementation timeline (hours vs. 6-week onboarding)
   - Per-seat or overage fee spikes as usage scales
   - 1-click data export & contract cancellation simplicity
   - Legacy system / API compatibility edge cases
3. **Button Microcopy Tells:** Phrases like `"No credit card required"` or `"Talk to a specialist"` show whether the brand lowers or raises commitment anxiety at the moment of click.

---

## 5. Industry Messaging Anti-Patterns to Exploit

| Industry | Overused Rival Copy Habit | Winning Counter-Angle |
| --- | --- | --- |
| **B2B SaaS** | `"AI-powered all-in-one platform for modern teams"` | Name exact workflow bottleneck + 1-line integration time |
| **D2C Health/Beauty** | `"Clinically inspired clean formula"` (unverified) | Cite exact active dosage, testing lab transparency, and refund terms |
| **Fintech / Billing** | `"Seamless global payments infrastructure"` | Lead with transparent take-rate math, payout speed, and tax coverage |
| **DevTools / Cloud** | `"Enterprise-grade developer experience"` | Show real latency delta, CLI install snippet, and SOC 2 posture |

---

## 6. Worked Messaging Teardown Example

**Scraped Rival Hero (`xray-report.json`):**
- `heroH1`: `"Revolutionize Your Revenue Operations Seamlessly"`
- `heroSubheadline`: `"Our next-generation all-in-one platform empowers teams to unlock growth and drive results."`
- `metrics`: `youWeRatio = 0.65:1`, `avgFleschKincaid = 13.4`, `slopDensityPer1kWords = 8.4`

**Counter-Positioning Output for `cro-handoff-brief.md`:**
- **Diagnosis:** Stage 2 slop headline inside a Stage 4 buyer market; 5 clichés in 18 words; zero concrete mechanism or buyer persona.
- **Blacklist:** Ban `revolutionize`, `seamless`, `next-generation`, `all-in-one`, `empower`, `unlock`, `drive results`.
- **Counter-Headline Direction:** `"Spot leaking SaaS renewals 45 days early — without chasing spreadsheets or waiting 6 weeks on IT."` (`0` slop, concrete trigger, Grade `7.2`, `you`-focused).

---

## 7. Real `xray-report.json` Messaging Schema Reference

When inspecting `xray-report.json`, review these exact fields before writing counter-copy:

```json
{
  "positioning": {
    "heroH1": "Verbatim H1 text",
    "heroSubheadline": "Verbatim subheadline text",
    "heroPrimaryCta": "Primary CTA text",
    "marketSophistication": {
      "level": 4,
      "label": "Stage 4 — Expanded Claims & Mechanism Battle",
      "rationale": "Dedicated comparison pages + metric claims"
    }
  },
  "copyIntelligence": {
    "totalWords": 1420,
    "avgFleschKincaid": 11.2,
    "youCount": 14,
    "weCount": 22,
    "youWeRatio": 0.64,
    "slopHitCount": 6,
    "slopDensityPer1kWords": 4.23,
    "topSlopPhrases": [{ "phrase": "seamless", "count": 3 }]
  }
}
```

### Interpreting Combined Ratios
- **`youWeRatio < 0.8` + `slopDensity > 3.0`:** Rival suffers from severe corporate self-absorption and template fluff — beat immediately with buyer-first pain scenarios.
- **`avgFleschKincaid > 11` + `faqCount < 3`:** Complex jargon paired with unanswered objections creates high bounce risk on cold paid clicks.

---

## 8. Messaging Teardown Checklist

- Record verbatim `heroH1`, `heroSubheadline`, and `heroPrimaryCta` with `sourceUrl`.
- Document `youWeRatio`, `avgFleschKincaid`, `slopDensityPer1kWords`, and full `topSlopPhrases` list.
- Assign Dunford's 5 positioning components + Schwartz Stage (`1–5`) with evidence rationale.
- Verify extracted FAQs (`copyIntelligence.faqs`) for omitted migration, lock-in, or pricing questions.
- Draft 3 distinct counter-positioning angles explicitly excluding every banned rival cliché.
