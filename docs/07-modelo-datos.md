# 07 — Modelo de datos y fórmulas (app)

## Persistencia

- **MVP local:** `localStorage` (`food-budget:v1`) vía Data layer `CostingProvider` (`src/lib/data/costing-store.tsx`).
- **Nube:** Neon Postgres + Drizzle (`src/db/schema.ts`) + Better Auth (multi-negocio vía `organization`).

## Flujo de capas (obligatorio)

```
Screen → Component → Hook → Service → Endpoint → Data
```

| Capa | Local MVP | Nube |
|------|-----------|------|
| Hook | `src/hooks/use-*.ts` | mismo |
| Service | `LocalCostingService` / feature services | `InsumosService`, etc. |
| Endpoint | (omitido; hook → service → store) | `src/app/api/v1/*` |
| Data | `CostingProvider` + localStorage | Neon via Drizzle |

UI nunca importa `@/db` ni `useCostingStore`.

## Entidades clave

`ingredients` → `yield_measurements` → `recipes` / `recipe_lines` → `price_scenarios`  
`purchases` / `purchase_lines` → `inventory_movements` / `inventory_counts`  
`labor_rates` → asignaciones  
`sales` / `sale_lines` → contribución e ingeniería de menú  
`cost_variances` → auditoría  
`audit_log` → quién cambió qué

## Fórmulas en código

Implementadas en [`src/lib/formulas.ts`](../src/lib/formulas.ts) y cubiertas por tests:

| Función | Uso |
|---------|-----|
| `unitCost` | Precio empaque ÷ qty |
| `yieldPercents` | Merma / rendimiento |
| `usableUnitCost` | Compra ÷ aprovechable |
| `recipeLineCost` | Costo u. × qty usada |
| `portionCost` | Total ÷ porciones |
| `priceFromMargin` | Costo ÷ (1 − margen) |
| `priceFromMarginAndFees` | Incluye fee canal |
| `periodicCogs` | II + compras − IF |
| `consumptionVariance` | Real − teórico |
| `productiveHourCost` | Remuneración ÷ horas productivas |

## Edge cases quirúrgicos

| Caso | Manejo |
|------|--------|
| Nombre de insumo distinto | Solo FK / select — no texto libre |
| Doble merma | Flag `useYieldAdjustedCost` + banner de advertencia |
| Margen + fee ≥ 100 % | Error explícito |
| Porciones ≤ 0 | Error |
| Conversión sin tasa | Requiere `exchangeRate` y `rateSource` en compras |
| Mezcla g/ml | Unidad proviene del insumo seleccionado |

## Dinero

`numeric(18,6)` en Postgres; en cliente se redondea con `roundMoney` (default 4 decimales).
