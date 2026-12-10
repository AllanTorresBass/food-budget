# 08 — Platform redesign: analysis and roadmap

Scope: UI, UX, workflow integrity, edge cases and data capture for Food Budget.
Audit date: December 2026. Based on a full read of the shell, UI primitives, state layer, formulas and the core pages.

## 1. How the platform works today

Food Budget is a client-only costing tool (Aprende a Costear method). All state lives in one `CostingState` object persisted to `localStorage` through `CostingProvider`. The Drizzle/Neon schema exists but is not wired to the UI.

The intended journey is a 5-step loop (insumos → rendimiento → receta → precio → ejemplo) followed by operational modules (compras, inventario, mano de obra, ventas, menú, auditoría).

## 2. Findings

### 2.1 UX and information architecture

| # | Finding | Impact |
|---|---------|--------|
| U1 | 13 flat navigation links with no grouping or progress; the "5 steps" mental model is invisible in the shell | Users do not know what to do next |
| U2 | Home is a form plus 4 counters; it never answers "what needs my attention?" | No guidance after day one |
| U3 | Every page is two equal columns: form left, list right. Lists are cards, not scannable tables; no search, sort or filter | Does not scale past ~15 rows |
| U4 | Destructive actions ("Borrar") fire immediately, with no confirmation or undo | Data loss in one click |
| U5 | Success is silent: saving a recipe or price gives no feedback | Users re-submit or doubt the save |
| U6 | Errors are red text under the button, far from the field that caused them | Slow recovery |
| U7 | No keyboard flow: no command palette, no shortcuts, no Enter-to-add-line in recipes | Slow for power users |
| U8 | Mobile: top pill row scrolls horizontally; 13 pills cannot be discovered | Poor phone experience for kitchen use |

### 2.2 Visual design

- Warm cream background, serif display (Fraunces) and a radial gradient: the three most overused AI-generated patterns together.
- Colour is the only carrier of meaning for manual (yellow) vs computed (green) cells. Fails for colour-blind users and lacks a legend outside the home banner.
- Body-adjacent text at 10–12 px (`text-[10px]` in inventory) is below the 14 px floor.
- No dark mode, no focus-visible styles on buttons, no `prefers-reduced-motion` handling.
- Numbers are not tabular, so columns of money do not align.

### 2.3 Accessibility

- `Label` is not associated with its control (no `htmlFor`/nesting) in `Field`.
- Icon-like "×" buttons have no accessible name.
- Tables lack `scope` on headers; status relies on colour.
- Banners are not announced (no `role`).

### 2.4 Workflow and data-integrity defects (found in code)

| # | Defect | Where | Consequence |
|---|--------|-------|-------------|
| D1 | State updaters throw and assign outer variables **inside** `setState(fn)` (`savePrice`, `addSale`, `saveRecipe`) | `costing-context.tsx` | Errors escape the page's `try/catch` (updater runs later, during render). `saveRecipe` returns `undefined` because `saved` is assigned lazily. Strict Mode double-invokes the updater and can create two ids |
| D2 | Persistence is guarded by `hydrated`, which turns true on first client render, before `loadState()` lands | `costing-context.tsx` | Works only because effect order happens to read before the empty save. Fragile; also flashes "0 insumos" |
| D3 | Recipes snapshot `unitCostSnapshot` and never re-cost when an ingredient changes (new purchase, yield applied, edit) | `buildRecipe` | Portion cost and price silently go stale. The most expensive silent error in a costing tool |
| D4 | Price scenarios store `directCost` and are not invalidated when the recipe changes | `savePrice` | Same, one level deeper |
| D5 | `deleteIngredient` does not check recipes, yields or movements | context | Orphan recipe lines render with an empty name |
| D6 | `addPurchase` overwrites the pack price with the last purchase; no weighted average, no price history | context | Cost jumps to the latest invoice; trend and supplier comparison impossible |
| D7 | Purchase form accepts one line per purchase and `lines.find` matches only the first line per ingredient | context | Multi-line invoices cannot be captured |
| D8 | Sales do not create `sale_consume` movements, so inventory only ever grows | `addSale` / inventario | On-hand and COGS are wrong the moment sales exist |
| D9 | `variableCostSnapshot` uses ingredient portion cost only (no packaging) | `addSale` | Contribution is overstated versus the price scenario |
| D10 | Yield "apply to ingredient" can be applied repeatedly; double-merma is only a banner warning | `addYield` | The exact mistake the manual warns about is still easy to make |
| D11 | Menu engineering with 1–2 recipes classifies everything as "estrella"/"perro" by median | `menu/page.tsx` | Misleading advice with too little data |
| D12 | `loadState` spreads untrusted JSON over the empty state with no schema version or validation | `local-costing.ts` | A corrupt or old payload can crash every page |
| D13 | No `createdAt`/`updatedAt`, no author, no reason on any mutation | types | Cannot answer who/when/why a cost changed |

### 2.5 Granular-data gap (the "how, when, where and why")

The audit page captures consumption variances only. Nothing records: when an ingredient cost changed and by how much, which screen the change came from, why (purchase, yield, manual edit), or what it did to downstream recipes and prices. Without that, cost drift cannot be explained.

## 3. Redesign principles

1. **Guide, don't list.** Navigation mirrors the workflow (Fundamentos → Operación → Análisis) and the home page always names the next best action.
2. **Make wrongness visible.** Stale costs, orphan references, missing prices and thin data are surfaced as first-class "attention" items, not discovered by accident.
3. **Reversible by default.** Destructive actions confirm; every mutation produces feedback.
4. **Numbers are the product.** Tabular monospace figures, consistent units, one signature visual: the price stack (what each currency unit of the price pays for).
5. **Meaning is never colour alone.** Manual vs computed gets a marker and a legend, plus colour.
6. **Everything is an event.** Each mutation appends an immutable activity event with when, where (route), what, before → after and optional why.

## 4. Design direction

- Tone: precise kitchen instrument. Cool paper neutrals, deep basil green primary, saffron for "manual input" and warnings, one destructive red.
- Type: Instrument Sans (UI and headings) plus Geist Mono for figures. Two families only.
- Light and dark themes through semantic tokens; legacy CSS variables remain as aliases so unmigrated pages inherit the new look.
- Signature element: the **price stack bar** (ingredients / packaging / labour / channel fee / margin) shown on Precio and Inicio.

## 5. Step-by-step roadmap

### Phase 0 — Foundation (this iteration, implemented)
1. Semantic design tokens, light and dark, new fonts, reduced-motion and focus-visible rules.
2. Rewrite `ui.tsx` primitives with backward-compatible API; add `Stat`, `Badge`, `Skeleton`, `ConfirmButton`, toast system.
3. New app shell: grouped sidebar with icons, mobile drawer, command palette (Ctrl/Cmd+K).
4. Data layer: synchronous pure updates (fixes D1), explicit load gate (D2), validated `loadState` (D12), `events` activity log (D13).
5. `insights.ts`: pure detectors for stale recipes (D3), stale prices (D4), orphan lines (D5), unpriced recipes, unused ingredients; unit-tested.
6. Inicio becomes a guided dashboard; new Actividad page.
7. Insumos, Recetas, Precio redesigned (search, delete guard, confirm, toasts, live cost bars, channel comparison).

### Phase 1 — Integrity (next)
1. "Recalculate" action on stale recipes and prices with a before → after diff (done as an insight action in Phase 0; extend to bulk).
2. Multi-line purchases with weighted-average cost and price history per ingredient (D6, D7).
3. Sales generate `sale_consume` movements from the recipe BOM; include packaging in contribution (D8, D9).
4. Yield application becomes a single toggle with a visible "already adjusted" state (D10).
5. Minimum-data gate for menu engineering (D11).

### Phase 2 — Remaining screens
Migrate compras, inventario, mano-obra, ventas, menu, auditoria, rendimiento to table + drawer pattern; replace legacy CSS variables with semantic tokens; add per-page `loading.tsx` skeletons.

### Phase 3 — Persistence and collaboration
1. Wire Drizzle/Neon: `ingredients`, `recipes`, `price_scenarios`, `activity_events` (append-only), keyed by org.
2. Better Auth with email + password; row ownership on every query.
3. One-time import of the localStorage state with schema version check.
4. Zod validation on every mutation boundary (`src/types/costing/costing.schemas.ts`).

### Phase 4 — Insight and measurement
1. Cost-drift report: ingredient cost over time, with the recipes and prices it moved.
2. Event funnel: onboarding step completion and time between steps.
3. Weekly variance digest and alerts (food cost % over target).
4. Export to CSV/PDF for the manual's sheets.

## 6. Success metrics

| Metric | Definition | Target |
|--------|-----------|--------|
| Time to first priced recipe | First visit → first saved price scenario | < 10 min |
| Stale-cost dwell time | Median time an item stays flagged stale | < 1 day |
| Destructive-action reversals | Confirmations cancelled / confirmations shown | Tracked (signal of misclicks) |
| Form error rate | Failed submits / submits per form | < 5 % |
| Keyboard share | Command palette opens per active session | Tracked |

## 7. Edge-case checklist

- Deleting an ingredient used by recipes: blocked with a list of dependent recipes.
- Ingredient cost changes: dependent recipes and prices flagged stale, never silently updated.
- Margin + channel fee >= 100 %: price preview shows an inline explanation instead of blank.
- Empty, loading and error states on every list.
- Corrupt `localStorage` payload: fall back to empty state and keep the corrupt copy under a backup key.
- Very small data sets (menu engineering): explicit "not enough data".
- Currency VES with large magnitudes: formatting tested at 2 and 4 decimals.
