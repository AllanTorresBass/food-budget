"use client";

import { ArrowDownToLine, ArrowUpFromLine, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Empty, Input, Select } from "@/components/ui";
import { formatDate, formatMoney, formatQty } from "@/lib/format";
import { MOVEMENT_META, MOVEMENT_TYPES, signedQty } from "@/lib/inventory";
import type { Currency, Ingredient, InventoryMovement, MovementType } from "@/types";

const PAGE_SIZE = 30;

function DirectionIcon({ type }: { type: MovementType }) {
  const direction = MOVEMENT_META[type].direction;
  const common = "size-4";
  if (direction === "in") return <ArrowDownToLine className={common} aria-hidden />;
  if (direction === "out") return <ArrowUpFromLine className={common} aria-hidden />;
  return <SlidersHorizontal className={common} aria-hidden />;
}

export function MovementsList({
  movements,
  ingredients,
  currency,
}: {
  movements: InventoryMovement[];
  ingredients: Ingredient[];
  currency: Currency;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"all" | MovementType>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const byId = useMemo(() => new Map(ingredients.map((i) => [i.id, i])), [ingredients]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...movements]
      .filter(
        (m) =>
          (type === "all" || m.type === type) &&
          (!q || (byId.get(m.ingredientId)?.name ?? "").toLowerCase().includes(q)),
      )
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  }, [movements, byId, query, type]);

  const groups = useMemo(() => {
    const out: { day: string; items: InventoryMovement[] }[] = [];
    for (const m of filtered.slice(0, visible)) {
      const day = formatDate(m.occurredAt);
      const last = out[out.length - 1];
      if (last && last.day === day) last.items.push(m);
      else out.push({ day, items: [m] });
    }
    return out;
  }, [filtered, visible]);

  if (movements.length === 0) {
    return (
      <Empty>
        Aún no hay movimientos. Cada compra que registres suma existencias aquí automáticamente.
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Buscar movimiento por insumo"
            placeholder="Buscar por insumo"
            className="pl-9"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(PAGE_SIZE);
            }}
          />
        </div>
        <Select
          aria-label="Filtrar por tipo"
          className="sm:w-56"
          value={type}
          onChange={(e) => {
            setType(e.target.value as "all" | MovementType);
            setVisible(PAGE_SIZE);
          }}
        >
          <option value="all">Todos los tipos</option>
          {MOVEMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {MOVEMENT_META[t].label}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Empty>Ningún movimiento coincide con los filtros.</Empty>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((g) => (
            <section key={g.day} aria-label={g.day}>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {g.day}
              </h3>
              <ul className="flex flex-col divide-y divide-border">
                {g.items.map((m) => {
                  const ing = byId.get(m.ingredientId);
                  const delta = signedQty(m);
                  const incoming = delta >= 0;
                  return (
                    <li key={m.id} className="flex items-center gap-3 py-3">
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${incoming ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}
                      >
                        <DirectionIcon type={m.type} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {ing?.name ?? "Insumo eliminado"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {MOVEMENT_META[m.type].label}
                          {m.notes && !m.notes.startsWith(MOVEMENT_META[m.type].label) ? ` · ${m.notes}` : ""}
                        </p>
                      </div>
                      <div className="num shrink-0 text-right">
                        <p className={`text-sm font-semibold ${incoming ? "text-primary" : "text-foreground"}`}>
                          {incoming ? "+" : "−"}
                          {formatQty(Math.abs(delta), ing?.baseUnit ?? "unit")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatMoney(Math.abs(delta) * m.unitCostSnapshot, currency, 2)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {filtered.length > visible ? (
        <Button variant="secondary" className="self-center" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
          Mostrar más ({filtered.length - visible})
        </Button>
      ) : null}
    </div>
  );
}
