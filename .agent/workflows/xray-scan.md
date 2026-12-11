---
description: Full forensic website crawl & executive intelligence dossier for a single competitor
---

# `/xray-scan` Workflow

Execute an ethical, 8-layer forensic crawl on a single competitor domain and synthesize an evidence-backed intelligence dossier.

1. **Confirm Target & Depth:** Identify the target domain URL (default `--max-pages 12 --delay 400 --timeout 12000`; add `--render` only if a sparse SPA shell is detected and Playwright is installed).
2. **Run Forensic CLI:**
   ```bash
   node bin/cli.mjs scan <target-url> --out ./xray-output --bridge-cro
   ```
3. **Inspect Generated Artifacts:**
   - Read `./xray-output/xray-report.json`
   - Read `./xray-output/dossier.md`
4. **Load Targeted Playbooks:** Read only the 1–3 matching references in `skills/competitor-xray/references/` based on the top weaknesses found (`01` Funnel, `02` Messaging, `03` Pricing, `04` MarTech, `05` SEO/GEO).
5. **Present Executive Teardown:** Summarize the 4 composite scores (`copyStrengthScore`, `conversionArchitectureScore`, `seoGeoReadinessScore`, `vulnerabilityScore`), ranked weaknesses with exact `sourceUrl` + `evidenceSnippet`, and top counter-positioning plays.
