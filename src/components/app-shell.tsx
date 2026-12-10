"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useCosting } from "@/lib/costing-context";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/insumos", label: "Insumos" },
  { href: "/rendimiento", label: "Rendimiento" },
  { href: "/recetas", label: "Recetas" },
  { href: "/precio", label: "Precio" },
  { href: "/compras", label: "Compras" },
  { href: "/inventario", label: "Inventario" },
  { href: "/mano-obra", label: "Mano de obra" },
  { href: "/ventas", label: "Ventas" },
  { href: "/auditoria", label: "Auditoría" },
  { href: "/menu", label: "Menú" },
  { href: "/ejemplo", label: "Ejemplo" },
  { href: "/docs", label: "Docs" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state, hydrated } = useCosting();

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(61,110,58,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(196,122,18,0.08),_transparent_45%)]" />
      <div className="mx-auto flex min-h-screen max-w-7xl gap-0 lg:gap-8">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[var(--line)] bg-[var(--panel)]/80 px-4 py-6 backdrop-blur lg:flex">
          <div className="mb-8 px-2">
            <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]">Food Budget</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Costear primero. Cobrar después.</p>
            {hydrated ? (
              <p className="mt-3 truncate rounded-lg bg-[var(--accent-soft)] px-2 py-1 text-xs font-medium text-[var(--accent)]">
                {state.orgName} · {state.controlCurrency}
              </p>
            ) : null}
          </div>
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--ink)] hover:bg-black/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <p className="mt-4 px-2 text-[10px] leading-relaxed text-[var(--muted)]">
            Herramienta educativa/gerencial. No sustituye asesoría contable, tributaria ni laboral.
          </p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex gap-2 overflow-x-auto border-b border-[var(--line)] bg-[var(--panel)]/90 px-3 py-3 lg:hidden">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                    active ? "bg-[var(--accent)] text-white" : "bg-black/5 text-[var(--ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-2 lg:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
