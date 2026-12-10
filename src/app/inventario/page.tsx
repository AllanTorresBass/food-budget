"use client";

import { Banner, Empty, PageHeader, Panel } from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney } from "@/lib/format";
import { periodicCogs } from "@/lib/formulas";

export default function InventarioPage() {
  const { state } = useCosting();

  const byIngredient = state.ingredients.map((ing) => {
    const moves = state.movements.filter((m) => m.ingredientId === ing.id);
    const purchases = moves
      .filter((m) => m.type === "purchase" || m.type === "transfer_in")
      .reduce((s, m) => s + m.qty, 0);
    const outs = moves
      .filter((m) =>
        ["sale_consume", "courtesy", "waste", "transfer_out", "internal_use"].includes(m.type),
      )
      .reduce((s, m) => s + m.qty, 0);
    const onHand = purchases - outs;
    const purchaseValue = moves
      .filter((m) => m.type === "purchase")
      .reduce((s, m) => s + m.qty * m.unitCostSnapshot, 0);
    return { ing, purchases, outs, onHand, purchaseValue, moves: moves.length };
  });

  const totalPurchases = byIngredient.reduce((s, x) => s + x.purchaseValue, 0);
  const closingValue = byIngredient.reduce(
    (s, x) => s + Math.max(0, x.onHand) * x.ing.unitCost,
    0,
  );
  const cogs = periodicCogs(0, totalPurchases, closingValue);

  return (
    <div>
      <PageHeader
        title="Inventario y costo de ventas"
        subtitle="COGS = inventario inicial + compras netas − inventario final. Separa cortesías, desperdicios y transferencias."
      />
      <Banner>
        Teórico vs físico: una diferencia puede ser sobreporcionado, error de registro, merma no documentada o ficha desactualizada — investiga antes de ajustar.
      </Banner>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Panel>
          <p className="text-xs uppercase text-[var(--muted)]">Compras (valor)</p>
          <p className="mt-1 text-2xl font-semibold">{formatMoney(totalPurchases, state.controlCurrency)}</p>
        </Panel>
        <Panel>
          <p className="text-xs uppercase text-[var(--muted)]">Existencia estimada</p>
          <p className="mt-1 text-2xl font-semibold">{formatMoney(closingValue, state.controlCurrency)}</p>
        </Panel>
        <Panel>
          <p className="text-xs uppercase text-[var(--muted)]">COGS estimado*</p>
          <p className="mt-1 text-2xl font-semibold">{formatMoney(cogs, state.controlCurrency)}</p>
          <p className="mt-1 text-[10px] text-[var(--muted)]">*Asume inventario inicial 0</p>
        </Panel>
      </div>

      <Panel className="mt-6">
        <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Por insumo</h2>
        {byIngredient.length === 0 ? (
          <Empty>Sin insumos ni movimientos.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-xs uppercase text-[var(--muted)]">
                  <th className="py-2">Insumo</th>
                  <th>Entradas</th>
                  <th>Salidas</th>
                  <th>Saldo</th>
                  <th>Movs</th>
                </tr>
              </thead>
              <tbody>
                {byIngredient.map((row) => (
                  <tr key={row.ing.id} className="border-b border-[var(--line)]/60">
                    <td className="py-2 font-medium">{row.ing.name}</td>
                    <td>
                      {row.purchases} {row.ing.baseUnit}
                    </td>
                    <td>
                      {row.outs} {row.ing.baseUnit}
                    </td>
                    <td className="font-mono">
                      {row.onHand} {row.ing.baseUnit}
                    </td>
                    <td>{row.moves}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel className="mt-6">
        <h2 className="mb-3 font-[family-name:var(--font-display)] text-xl">Movimientos recientes</h2>
        {state.movements.length === 0 ? (
          <Empty>Los movimientos se crean al registrar compras (y más adelante ventas/mermas).</Empty>
        ) : (
          <ul className="space-y-2 text-sm">
            {state.movements.slice(0, 20).map((m) => {
              const ing = state.ingredients.find((i) => i.id === m.ingredientId);
              return (
                <li key={m.id} className="flex justify-between gap-3 border-b border-[var(--line)]/50 py-2">
                  <span>
                    <span className="font-medium">{ing?.name}</span> · {m.type}
                    {m.notes ? ` — ${m.notes}` : ""}
                  </span>
                  <span className="font-mono text-xs">
                    {m.qty} · {formatMoney(m.unitCostSnapshot, state.controlCurrency)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
