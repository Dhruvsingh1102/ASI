# ASI — Autonomous Secure Intelligence (Spec)

> "An autonomous AI operator you can actually trust with your company's keys."

## Stack
- **Framework:** Next.js 15+ (App Router), React 19, TypeScript (`strict: true`)
- **Icons:** `lucide-react`
- **Persistence:** Local-first JSON repository (`src/lib/store.ts` -> `data/asi-store.json`), designed to swap cleanly for PostgreSQL + `pgvector`
- **Local URL:** `http://127.0.0.1:3000`

## Roadmap Layers
1. **Phase 1 (Live):** Guarded Autonomous Operator (*Polsia + Matters.AI*) — 4 scoped NHI agents, pre-execution security firewall, PII/secret redaction, kill switches, FinOps budget cap, 1-click approvals, full lineage log
2. **Phase 2 (Next):** Sandboxed Agent Workspace + Snapshot/Diff/Rollback (*SpaceFS-inspired lightweight file isolation, no kernel/FUSE driver yet*)
3. **Phase 3:** Persistent Company Memory Graph (*Supermemory* layer)
4. **Phase 4:** Human Expert Escalation (*Mercor* layer)
5. **Phase 5:** Private Fine-Tuned Models (*Applied Compute*) + Unified Command OS (*Anduril Lattice*)

## Security Non-Negotiables
- Every agent tool call passes through `inspectAction()` in `src/lib/firewall.ts` BEFORE execution.
- Dashboard tables, summaries, and toasts must ALWAYS use `redactedPayload` — never raw secrets or unmasked PII.
- Keep all customer data local-first / inside customer VPC.
