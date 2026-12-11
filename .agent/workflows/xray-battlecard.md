---
description: Compare 2-5 competitors side-by-side into a battlecard matrix and white-space opportunity map
---

# `/xray-battlecard` Workflow

Compare 2 to 5 competitors head-to-head across positioning, pricing, MarTech overlap, social proof, and GEO readiness.

1. **Gather Targets:** Collect 2–5 competitor URLs or saved `xray-report.json` file paths.
2. **Execute Comparative Crawl & Diff:**
   ```bash
   node bin/cli.mjs compare <url1> <url2> [url3...] --out ./xray-battlecard --bridge-cro
   ```
3. **Inspect Battlecard Outputs:**
   - Read `./xray-battlecard/battlecard.json`
   - Read `./xray-battlecard/battlecard.md`
4. **Analyze White-Space Opportunities:** Cross-check `skills/competitor-xray/references/03-pricing-and-offer-intel.md` and `04-martech-and-ad-signals.md` to explain *why* unclaimed guarantees, pricing models, or GEO advantages create immediate wedge leverage.
5. **Deliver Battlecard Matrix:** Highlight the most vulnerable competitor, strongest benchmark, shared industry clichés to ban, and winning wedge.
