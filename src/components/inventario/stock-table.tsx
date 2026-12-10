"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Empty, Input, Select } from "@/components/ui";
import { formatDate, formatMoney, formatQty } from "@/lib/format";
import type { StockRow, StockStatus } from "@/lib/inventory";
import type { Currency } from "@/types";

type StatusFilter = "all" | StockStatus;
type SortKey = "name" | "value" | "balance";

const STATUS_META: Record<StockStatus, { label: string; tone: "neutral" | "primary" | "danger" | "warning" }> = {
  ok: { label: "Disponible", tone: "primary" },
  empty: { label: "Agotado", tone: "warning" },
  negative: { label: "Saldo negativo", tone: "danger" },
  untracked: { label: "Sin movimientos", tone: "neutral" },
};

export function StockTable({ rows, currency }: { rows: StockRow[]; currency: Currency }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("name");

  const maxValue = useMemo(() => rows.reduce((m, r) => Math.max(m, r.value), 0), [rows]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (status === "all" || r.status === status) &&
        (!q || r.ingredient.name.toLowerCase().includes(q)),
    );
    return [...list].sort((a, b) => {
      if (sort === "value") return b.value - a.value;
      if (sort === "balance") return a.onHand - b.onHand;
      return a.ingredient.name.localeCompare(b.ingredient.name, "es");
    });
  }, [rows, query, status, sort]);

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
            aria-label="Buscar insumo"
            placeholder="Buscar insumo"
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select
          aria-label="Filtrar por estado"
          className="sm:w-48"
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
        >
          <option value="all">Todos los estados</option>
          <option value="ok">Disponible</option>
          <option value="empty">Agotado</option>
          <option value="negative">Saldo negativo</option>
          <option value="untracked">Sin movimientos</option>
        </Select>
        <Select
          aria-label="Ordenar"
          className="sm:w-44"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
        >
          <option value="name">Por nombre</option>
          <option value="value">Mayor valor</option>
          <option value="balance">Menor saldo</option>
        </Select>
      </div>

      {visible.length === 0 ? (
        <Empty>Ningún insumo coincide con los filtros.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Existencias por insumo</caption>
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="py-2 pr-3 font-semibold">Insumo</th>
                <th scope="col" className="hidden px-3 py-2 text-right font-semibold md:table-cell">Entradas</th>
                <th scope="col" className="hidden px-3 py-2 text-right font-semibold md:table-cell">Salidas</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">Saldo</th>
                <th scope="col" className="hidden py-2 pl-3 text-right font-semibold sm:table-cell">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((r) => {
                const meta = STATUS_META[r.status];
                const unit = r.ingredient.baseUnit;
                return (
                  <tr key={r.ingredient.id} className="align-top">
                    <th scope="row" className="py-3 pr-3 font-normal">
                      <p className="font-medium text-foreground">{r.ingredient.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {r.lastMovementAt ? (
                          <span className="text-xs text-muted-foreground">
                            Último: {formatDate(r.lastMovementAt)}
                          </span>
                        ) : null}
                      </div>
                      <p className="num mt-1 text-xs text-muted-foreground md:hidden">
                        +{formatQty(r.entries, unit)} · −{formatQty(r.exits, unit)}
                      </p>
                    </th>
                    <td className="num hidden px-3 py-3 text-right text-muted-foreground md:table-cell">
                      {formatQty(r.entries, unit)}
                    </td>
                    <td className="num hidden px-3 py-3 text-right text-muted-foreground md:table-cell">
                      {formatQty(r.exits, unit)}
                    </td>
                    <td
                      className={`num px-3 py-3 text-right font-semibold ${r.status === "negative" ? "text-destructive" : "text-foreground"}`}
                    >
                      {formatQty(r.onHand, unit)}
                      <p className="num mt-0.5 text-xs font-normal text-muted-foreground sm:hidden">
                        {formatMoney(r.value, currency, 2)}
                      </p>
                    </td>
                    <td className="hidden py-3 pl-3 text-right sm:table-cell">
                      <p className="num text-foreground">{formatMoney(r.value, currency, 2)}</p>
                      <div
                        className="ml-auto mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-muted"
                        aria-hidden
                      >
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${maxValue > 0 ? (r.value / maxValue) * 100 : 0}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
