# Food Budget — Code Review Checklist

Adapted from WebTrixPro engineering standards for this stack: **Next.js + TypeScript + Tailwind + Drizzle/Neon + Better Auth + Zod**.

Cursor enforces the same intent via `.cursor/rules/`.

## P0 — must fix before merge

- [ ] No `console.*` in app code (use `@/lib/logger`)
- [ ] No `any` / `as any`
- [ ] Types/schemas in `src/types/`
- [ ] Layer flow: Screen → Component → Hook → Service → Endpoint → Data
- [ ] Drizzle/parameterized DB access only
- [ ] No secrets in repo; new env keys in `.env.example`
- [ ] Async UX feedback (success/error)
- [ ] Costing math only via `@/lib/formulas` / `costingFormulasService`

## P1 — fix before merge

- [ ] Loading / empty / error states
- [ ] Prop interfaces + `className?` via `cn()`
- [ ] Ingredient FK/select only (no free-text cost lookups)
- [ ] Mobile usable at 360px
- [ ] Files roughly under 300 lines

## Commands

```bash
pnpm check:hygiene   # console + any greps
pnpm test
pnpm exec tsc --noEmit
pnpm build
```

## Stack adaptations vs original CMS rules

| Original (CMS) | Food Budget |
|----------------|-------------|
| No ORM / raw SQL only | **Drizzle + Neon** required |
| Auth0 | **Better Auth** |
| TanStack Query everywhere | Required for cloud APIs; local MVP may use `CostingProvider` |
| shadcn FormField | Shared UI in `components/ui.tsx` / `components/shared/` |
