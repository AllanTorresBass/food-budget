<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# Food Budget — Agent rules

Always follow `.cursor/rules/` (project-wide, architecture, frontend, backend, code-review).

## Non-negotiables

- Spanish-first product; **cost first, then price** — never invent numbers.
- Zero `any`; no `console.*` (use `@/lib/logger`).
- Domain types/Zod in `src/types/`; costing math in `src/lib/formulas.ts`.
- Layers: Screen → Component → Hook → Service → Endpoint → Data (`src/db` + Drizzle).
- Auth: Better Auth. API cloud routes under `src/app/api/v1/`.
- Shared UI: `src/components/ui.tsx` + `src/components/shared/` with `cn()`.
- Human checklist: `docs/engineering/CODE_REVIEW_CHECKLIST.md`.
- Hygiene enforces layer boundaries (`pnpm check:hygiene`).

## Local MVP note

Excel-parity costing uses the same stack with a local Data adapter:

`Hook (`src/hooks/`) → `LocalCostingService` → `CostingProvider` (`src/lib/data/costing-store.tsx`) / localStorage`

Cloud: `Hook → Service → /api/v1 → Neon`. Screens/components never import the store or `@/db`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
