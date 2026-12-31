# ASI — Autonomous Secure Intelligence (Next.js + TypeScript)

Local-first **Secure Autonomous Operator** built with **Next.js 15 (App Router) + React 19 + TypeScript** — combining **Polsia-style autonomous execution** with **Matters.AI-style runtime security guardrails**.

## Architecture
- `src/lib/types.ts` — Shared strict TypeScript domain models
- `src/lib/firewall.ts` — Pre-execution runtime security control plane (secrets, PAN/Aadhaar/card/email PII redaction, prompt-injection shield, destructive SQL/infra guard, least-privilege NHI scopes, FinOps budget cap, kill switches)
- `src/lib/agents.ts` — Autonomous Night Shift loop (`Growth`, `Support`, `Finance & Ops`, `DevOps`)
- `src/lib/store.ts` — Local-first atomic JSON repository (`data/asi-store.json`; swap to Postgres/Prisma in prod)
- `src/app/api/*` — Typed Next.js Route Handlers (`state`, `night-shift`, `kill-switch`, `agent`, `policy`, `action/decide`, `firewall/test`)
- `src/components/AsiDashboard.tsx` — Dark-mode Control Room client dashboard

## Run Locally
```bash
npm install
npm run dev
```
Open **http://127.0.0.1:3000**.

## Production Checks
```bash
npm run typecheck
npm run build
npm run start
```
