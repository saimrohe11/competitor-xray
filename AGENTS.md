# AGENTS.md — Universal Agent Instructions (Codex / Open Standards)

`competitor-xray` implements the **Agent Skills Open Standard** (`skills/competitor-xray/SKILL.md`) with zero external runtime dependencies on Node.js v18+.

## Quick Execution Map
- **Single Site Scan:** `node bin/cli.mjs scan <url> --out ./xray-output --bridge-cro`
- **Compare 2–5 Rivals:** `node bin/cli.mjs compare <u1> <u2> --out ./xray-battlecard --bridge-cro`
- **Generate CRO Bridge:** `node bin/cli.mjs bridge <xray-report.json> --out ./cro-handoff-brief.md`
- **Verify Zero Plagiarism:** `node scripts/originality-check.mjs --draft <copy.md> --competitor <xray-report.json> --max-overlap 5`
- **Validate & Test Repo:** `node scripts/validate-skill.mjs && node --test tests/*.test.mjs`

## Behavioral Constraints
1. Respect `robots.txt` and polite crawl limits (`--max-pages 12 --delay 400`).
2. Never invent competitor claims, prices, or traffic channels — cite `sourceUrl` and `evidenceSnippet`.
3. Never plagiarize competitor copy; counter-position ethically using `cro-handoff-brief.md`.
4. After modifying `skills/competitor-xray/`, sync `.agent/skills/competitor-xray/` with `node scripts/sync-adapters.mjs`.
