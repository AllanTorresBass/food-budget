"use client";

import { TutorialEntry, TutorialWhyLink } from "@/components/tutoriales/tutorial-entry";
import { Banner, Empty, PageHeader, Panel } from "@/components/ui";
import { useMenu } from "@/hooks/use-menu";
import { formatMoney } from "@/lib/format";
import type { MenuQuadrant } from "@/lib/services/menu/MenuService";

const LABELS: Record<MenuQuadrant, { title: string; action: string }> = {
  estrella: { title: "Alta venta / alta contribución", action: "Proteger calidad y disponibilidad" },
  caballo: { title: "Alta venta / baja contribución", action: "Revisar gramaje, precio, proveedor, canal" },
  puzzle: { title: "Baja venta / alta contribución", action: "Mejorar visibilidad y recomendación" },
  perro: { title: "Baja venta / baja contribución", action: "Rediseñar, simplificar o retirar" },
};

export default function MenuPage() {
  const { rows, controlCurrency, hasSales, hydrated } = useMenu();

  if (!hydrated) {
    return (
      <div>
        <PageHeader title="Ingeniería de menú" subtitle="Cargando…" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Ingeniería de menú"
        subtitle="Cruza popularidad (unidades) y contribución. Trabaja con el mismo periodo y criterios consistentes."
        actions={<TutorialEntry moduleHref="/menu" />}
      />
      <Banner>
        Clasificación por mediana de unidades y contribución del periodo registrado.
      </Banner>

      <Panel className="mt-6">
        {!hasSales || rows.length === 0 ? (
          <Empty action={<TutorialWhyLink moduleHref="/ventas" />}>
            Necesitas recetas y ventas para clasificar el menú.
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="py-2">Producto</th>
                  <th>Unidades</th>
                  <th>Contribución</th>
                  <th>Por unidad</th>
                  <th>Cuadrante</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.recipeId} className="border-b border-border/60">
                    <td className="py-3 font-medium">{row.name}</td>
                    <td>{row.units}</td>
                    <td>{formatMoney(row.contribution, controlCurrency)}</td>
                    <td>{formatMoney(row.contributionPerUnit, controlCurrency)}</td>
                    <td>{LABELS[row.quadrant].title}</td>
                    <td className="text-muted-foreground">{LABELS[row.quadrant].action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
