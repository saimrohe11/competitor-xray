---
description: Scan rival(s) -> generate cro-handoff-brief -> invoke cro-content-writer -> verify score & originality
---

# `/xray-to-cro` Workflow

End-to-end closed-loop workflow turning competitor weaknesses into verified, zero-plagiarism, high-converting counter-copy.

1. **Run Forensic Scan or Battlecard with CRO Bridge:**
   ```bash
   node bin/cli.mjs scan <target-url> --out ./xray-output --bridge-cro --offer "<your-product-context>"
   ```
   *(Or use `compare <u1> <u2> --out ./xray-battlecard --bridge-cro` for multi-rival sweeps.)*
2. **Review Handoff Brief & Spec:**
   - Read `./xray-output/cro-handoff-brief.md` and `skills/competitor-xray/references/07-cro-writer-bridge-spec.md`.
   - Load `skills/competitor-xray/references/06-counter-positioning-cro.md` to review ethical counter-positioning rules.
3. **Invoke `cro-content-writer`:**
   - Feed `cro-handoff-brief.md` directly into `cro-content-writer`'s Phase 1 Diagnostic Intake.
   - Draft the counter-positioned landing page or `/compare` asset beating `minimumTargetCopyScore` (`>= rival + 20`) while banning every cliché in Section 5.
4. **Verify Copy Quality & Originality (Zero-Plagiarism Gate):**
   ```bash
   node scripts/originality-check.mjs --draft ./draft-copy.md --competitor ./xray-output/xray-report.json --max-overlap 5
   ```
   If `cro-content-writer` is installed locally, run `cro-lint.mjs` on `./draft-copy.md` as well.
5. **Iterate Until Pass:** Rewrite any line flagged for 8-gram matches or >0.45 Jaccard similarity until `originality-check.mjs` outputs `VERDICT: PASS` (exit code `0`).
