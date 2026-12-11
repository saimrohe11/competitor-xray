# Playbook 07: Exact Bridge Spec for `saimrohe11/cro-content-writer`

`competitor-xray` and `saimrohe11/cro-content-writer` operate together as an end-to-end **Competitive Intelligence -> Conversion Copywriting -> Originality Verification** growth pipeline:
1. **`competitor-xray`** crawls public rival sites, scores 8 forensic layers, and emits `cro-handoff-brief.md` + `cro-handoff.json`.
2. **`cro-content-writer`** ingests `cro-handoff-brief.md` directly as its Phase 1 Diagnostic Intake, executes JTBD Four Forces + Schwartz calibration, and verifies copy through `cro-lint.mjs` + `competitor-xray`'s `scripts/originality-check.mjs`.

---

## 1. CLI Commands that Produce the CRO Bridge

Every scan, comparison, or standalone bridge run outputs identical schema-compliant artifacts:

```bash
# Path A: Single competitor scan + CRO handoff brief
node bin/cli.mjs scan https://competitor.com --out ./xray-output --bridge-cro --offer "Your product value prop"

# Path B: Multi-competitor comparison + white-space CRO handoff brief
node bin/cli.mjs compare https://rival-a.com https://rival-b.com --out ./xray-battlecard --bridge-cro

# Path C: Generate brief from already-saved xray-report.json dossier(s)
node bin/cli.mjs bridge ./xray-output/xray-report.json --out ./cro-handoff-brief.md --offer "Your product value prop"
```

---

## 2. Complete `cro-handoff.json` Machine Schema (v1.0.0)

Multi-agent workflows and CI automation consume `cro-handoff.json` directly:

```json
{
  "schemaVersion": "1.0.0",
  "bridgeTarget": "saimrohe11/cro-content-writer",
  "generatedAt": "2026-12-11T00:00:00.000Z",
  "phase1IntakeInputs": {
    "targetOffer": "User product positioning context",
    "competitorDomains": ["rival-a.example", "rival-b.example"],
    "awarenessStage": "Solution-Aware | Product-Aware / Most-Aware Comparison",
    "schwartzSophisticationLevel": 4,
    "schwartzDirective": "Stage 4 mechanism & proof directive",
    "primaryGoal": "Out-convert rival positioning with zero-slop, evidence-anchored counter-copy",
    "minimumTargetCopyScore": 80
  },
  "competitorClaims": [
    {
      "domain": "rival-a.example",
      "homepageUrl": "https://rival-a.example/",
      "heroH1": "Verbatim H1",
      "heroSubheadline": "Verbatim subhead",
      "primaryCta": "Book a Demo",
      "copyStrengthScore": 44,
      "conversionScore": 41,
      "vulnerabilityScore": 62,
      "pricingSummary": "USD 49-299 (Starter, Growth, Enterprise)",
      "topWeaknesses": [
        {
          "id": "high-friction-lead-form",
          "severity": "critical",
          "category": "Conversion & Friction",
          "finding": "Lead capture form imposes high friction (Index 78/100)",
          "evidenceSnippet": "Submit CTA: \"Book a Demo\" | Fields: Full Name, Work Email, Phone, Company...",
          "sourceUrl": "https://rival-a.example/",
          "counterPlay": "Offer a 1-field work-email interactive sandbox with zero phone gate."
        }
      ]
    }
  ],
  "jtbdFourForces": {
    "push": ["Evidence-derived push triggers from rival form/pricing friction"],
    "pull": ["Desired counter-offer outcomes"],
    "anxiety": ["Switching fears & missing guarantees"],
    "habit": ["Legacy spreadsheets & incumbent inertia"]
  },
  "counterPositioningAngles": [
    {
      "angleTitle": "Exploit Conversion & Friction Gap on rival-a.example",
      "evidence": "Verbatim finding [sourceUrl]",
      "recommendedCopyMove": "Replace demo gate with ungated sandbox + transparent anchor tier"
    }
  ],
  "mustAvoidCliches": ["seamless", "revolutionize", "next-generation"],
  "verificationCommands": [
    "node scripts/originality-check.mjs --draft <your-new-copy.md> --competitor xray-report.json --max-overlap 5"
  ]
}
```

---

## 3. Exact 1:1 Mapping into `cro-content-writer`

| `cro-handoff-brief.md` Section | Destination Phase in `cro-content-writer` | Operational Effect |
| --- | --- | --- |
| **1. Phase 1 Diagnostic Intake** | Phase 1: Diagnostic Intake | Pre-fills Awareness Stage, Schwartz Level (1–5), and minimum quality score floor |
| **2. Competitor Claim Inventory** | Phase 2: Market & Competitive Context | Grounds contrast in real rival H1s, pricing models, and form friction with URLs |
| **3. JTBD Four Forces Hypotheses** | Phase 2: Psychology & Objection Mapping | Supplies live Push, Pull, Anxiety, and Habit forces derived from rival defects |
| **4. Counter-Positioning Angles** | Phase 3: Value Prop & Hero Architecture | Provides 3–6 differentiated positioning wedges exploiting white space |
| **5. Must-Avoid Competitor Clichés** | Phase 4: Drafting & Anti-Slop Rules | Appends rival buzzwords to banned-phrase guardrails |
| **6. Exact Co-Work Prompt** | Phase 5: Linting & Originality Gate | Chains `cro-lint.mjs` + `originality-check.mjs` automatically |

---

## 4. Closed-Loop Dual-Skill Workflow

When orchestrating both skills inside Claude Code, Google Antigravity (`/xray-to-cro`), Cursor, or Codex:

```text
[1] competitor-xray scan / compare (--bridge-cro)
        |
        v  writes xray-report.json + dossier.md + cro-handoff-brief.md
[2] cro-content-writer reads cro-handoff-brief.md
        |
        v  writes counter-positioned copy -> draft-copy.md
[3] Quality Gate A: cro-content-writer/scripts/cro-lint.mjs
        |   checks readability, you:we >= 2:1, 0 AI-slop, target score >= floor
        v
[4] Quality Gate B: competitor-xray/scripts/originality-check.mjs --max-overlap 5
        |   checks <5% 5-gram overlap, 0 8-gram matches, sentence Jaccard < 0.70
        v
[5] Ship verified, original, high-converting copy
```

---

## 5. Multi-Competitor Battlecard Bridging Behavior

When running `compare <url1> <url2> ... --bridge-cro`:
- `cro-handoff-brief.md` merges `topSlopPhrases` across **all** analyzed rivals into a unified `mustAvoidCliches` blacklist.
- `counterPositioningAngles` pulls directly from `battlecard-diff.mjs` `whiteSpaceOpportunities` — prioritizing attributes owned by `0/N` competitors (such as risk-reversal guarantees, `/llms.txt` GEO readiness, or flat-rate team pricing).
- `originality-check.mjs` accepts multiple competitor reports (`--competitor report-a.json,report-b.json`) so final copy stays `< 5%` overlap against the **entire competitive field**, not just one rival.

---

## 6. Handling Agent Co-Work Edge Cases

1. **User Has `competitor-xray` Installed Without `cro-content-writer`:**
   - Still emit `cro-handoff-brief.md` and `cro-handoff.json`, then execute Phases 1–4 directly using `references/06-counter-positioning-cro.md` and run `scripts/originality-check.mjs`.
2. **User Supplies Custom Product Positioning (`--offer`):**
   - Pass `--offer "Flat-rate warehouse analytics for 3PLs"` to `scan`, `compare`, or `bridge` so `phase1IntakeInputs.targetOffer` anchors every counter-positioning angle on the user's real wedge.
3. **Comparing Live vs. Saved Reports:**
   - `compare` accepts mixed or `.json` paths (`node bin/cli.mjs compare ./rival-a.json ./rival-b.json --bridge-cro`), enabling offline re-bridging in CI without re-crawling targets.

---

## 7. Troubleshooting Verification Gate Failures

- **Gate A Fails (`cro-lint.mjs` flags slop or weak `you:we`):** Rewrite opening paragraphs in second-person buyer voice, split multi-clause sentences under 16 words, and replace vague superlatives with concrete workflow steps.
- **Gate B Fails (`originality-check.mjs` exits `1`):** Inspect exact line numbers in `eightGramMatches` and `similarSentences`, discard any echoed competitor phrases, rewrite cleanly from JTBD Push/Pull forces, and re-run until `VERDICT: PASS`.
