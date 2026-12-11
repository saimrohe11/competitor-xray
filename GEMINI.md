# GEMINI.md — Google Antigravity Context for Competitor X-Ray

Welcome to **Competitor X-Ray** (`saimrohe11/competitor-xray`), an ethical competitive forensics & CRO counter-positioning repository designed to co-work natively with `saimrohe11/cro-content-writer`.

## Workspace Rules & Workflows
- Always-on guardrails live in `.agent/rules/xray-ethics-and-originality.md`.
- Synced skill mirror lives in `.agent/skills/competitor-xray/` (canonical source: `skills/competitor-xray/`).
- Available slash workflows:
  - `/xray-scan` -> `.agent/workflows/xray-scan.md`
  - `/xray-battlecard` -> `.agent/workflows/xray-battlecard.md`
  - `/xray-to-cro` -> `.agent/workflows/xray-to-cro.md`

## Progressive Disclosure & Verification
1. Load `skills/competitor-xray/SKILL.md` first, then load only 1–3 relevant playbooks from `skills/competitor-xray/references/`.
2. Run `node bin/cli.mjs scan` or `compare` rather than manually guessing site structure.
3. Verify repository health anytime via:
   ```bash
   node scripts/sync-adapters.mjs && node scripts/validate-skill.mjs && node --test tests/*.test.mjs
   ```
