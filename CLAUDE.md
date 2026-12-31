# CLAUDE.md — ASI Project Guide

Read `SPEC.md` before making architecture changes.

## Commands (Windows PowerShell)
Always use `npm.cmd` (PowerShell execution policy blocks `npm.ps1`):
- `npm.cmd run dev` — start local dev server at `http://127.0.0.1:3000`
- `npm.cmd run typecheck` — strict TypeScript check (`tsc --noEmit`)
- `npm.cmd run build` — production Next.js build
- `npm.cmd run start` — run production build at `http://127.0.0.1:3000`

## Key Files
- `src/lib/types.ts` — shared TypeScript domain types
- `src/lib/firewall.ts` — pre-execution security control plane (`inspectAction`, `redactSensitive`)
- `src/lib/agents.ts` — Night Shift multi-agent runner
- `src/lib/store.ts` — atomic local persistence (`data/asi-store.json`)
- `src/app/api/*` — App Router API endpoints
- `src/components/AsiDashboard.tsx` — client Command Room UI

## Rules
- Keep TypeScript strict (`strict: true`, no `any`).
- Never expose raw secrets or unredacted PII in summaries, logs, or UI tables.
- Run `npm.cmd run typecheck` and `npm.cmd run build` before finishing edits.
