"use client";

import { FormEvent, useState } from "react";
import {
  Banner,
  Button,
  Empty,
  Field,
  Input,
  PageHeader,
  Panel,
  Select,
} from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney } from "@/lib/format";
import type { Currency } from "@/lib/local-costing";

export default function ComprasPage() {
  const { state, addPurchase } = useCosting();
  const [supplier, setSupplier] = useState("");
  const [invoiceCurrency, setInvoiceCurrency] = useState<Currency>(state.controlCurrency);
  const [rate, setRate] = useState("1");
  const [rateSource, setRateSource] = useState("");
  const [ingredientId, setIngredientId] = useState("");
  const [qty, setQty] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (!ingredientId) throw new Error("Selecciona un insumo");
      addPurchase({
        supplier: supplier || undefined,
        invoiceCurrency,
        exchangeRate: Number(rate),
        rateSource: rateSource || undefined,
        lines: [
          {
            ingredientId,
            qty: Number(qty),
            unitPriceOriginal: Number(unitPrice),
          },
        ],
      });
      setQty("");
      setUnitPrice("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  return (
    <div>
      <PageHeader
        title="Compras"
        subtitle="Registra moneda original, tasa, fuente y costo final. Nunca borres el dato de factura ni conviertas sin rastro."
      />
      <Banner>
        Multimoneda VE: conserva moneda de factura + tasa + fuente. Actualiza el costo unitario del catálogo con el costo de control.
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <form className="grid gap-3" onSubmit={onSubmit}>
            <Field label="Proveedor">
              <Input className="input-manual" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Moneda factura">
                <Select className="input-manual" value={invoiceCurrency} onChange={(e) => setInvoiceCurrency(e.target.value as Currency)}>
                  <option value="USD">USD</option>
                  <option value="VES">VES</option>
                </Select>
              </Field>
              <Field label="Tasa → control">
                <Input className="input-manual" type="number" min="0" step="any" value={rate} onChange={(e) => setRate(e.target.value)} />
              </Field>
            </div>
            <Field label="Fuente de la tasa">
              <Input className="input-manual" value={rateSource} onChange={(e) => setRateSource(e.target.value)} placeholder="Banco / plataforma / efectivo" />
            </Field>
            <Field label="Insumo">
              <Select className="input-manual" required value={ingredientId} onChange={(e) => setIngredientId(e.target.value)}>
                <option value="">Seleccionar…</option>
                {state.ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cantidad">
                <Input className="input-manual" type="number" min="0" step="any" required value={qty} onChange={(e) => setQty(e.target.value)} />
              </Field>
              <Field label="Precio unitario original">
                <Input className="input-manual" type="number" min="0" step="any" required value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
              </Field>
            </div>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <Button type="submit">Registrar compra</Button>
          </form>
        </Panel>

        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Historial</h2>
          {state.purchases.length === 0 ? (
            <Empty>Sin compras registradas.</Empty>
          ) : (
            <ul className="space-y-3">
              {state.purchases.map((p) => (
                <li key={p.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                  <p className="font-semibold">
                    {p.supplier || "Sin proveedor"} · {p.invoiceCurrency} × {p.exchangeRate}
                  </p>
                  {p.rateSource ? <p className="text-xs text-[var(--muted)]">Fuente: {p.rateSource}</p> : null}
                  <ul className="mt-2 space-y-1 text-xs">
                    {p.lines.map((l) => {
                      const ing = state.ingredients.find((i) => i.id === l.ingredientId);
                      return (
                        <li key={l.id}>
                          {ing?.name}: {l.qty} · orig {formatMoney(l.lineTotalOriginal, p.invoiceCurrency)} → control{" "}
                          {formatMoney(l.lineTotalControl, state.controlCurrency)}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
