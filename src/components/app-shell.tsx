"use client";

import { Ellipsis, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CommandPalette } from "@/components/command-palette";
import { ALL_NAV_ITEMS, MOBILE_PRIMARY, NAV_GROUPS, isActive } from "@/components/nav";
import { useCosting } from "@/lib/costing-context";
import { computeInsights } from "@/lib/insights";
import { cn } from "@/lib/utils/cn";

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg px-2 py-1">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
      >
        FB
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold text-foreground">Food Budget</span>
        <span className="block text-xs text-muted-foreground">Costear primero. Cobrar después.</span>
      </span>
    </Link>
  );
}

function NavList({
  pathname,
  attention,
  onNavigate,
}: {
  pathname: string;
  attention: number;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Principal" className="flex flex-col gap-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.label || "root"}>
          {group.label ? (
            <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {group.label}
            </p>
          ) : null}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary-soft text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden />
                    <span className="flex-1">{item.label}</span>
                    {item.href === "/" && attention > 0 ? (
                      <span
                        className="rounded-full bg-warning px-1.5 text-xs font-semibold text-background"
                        aria-label={`${attention} alertas pendientes`}
                      >
                        {attention}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state, hydrated } = useCosting();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const attention = useMemo(
    () => computeInsights(state).filter((i) => i.severity !== "info").length,
    [state],
  );

  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setDrawerOpen(false);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const searchButton = (
    <button
      type="button"
      onClick={() => setPaletteOpen(true)}
      className="flex h-9 w-full items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-muted-foreground/40"
    >
      <Search className="size-4" aria-hidden />
      <span className="flex-1 text-left">Buscar o ir a…</span>
      <kbd className="num rounded border border-border px-1.5 text-xs">Ctrl K</kbd>
    </button>
  );

  const primary = MOBILE_PRIMARY.map((href) => ALL_NAV_ITEMS.find((n) => n.href === href)).filter(
    (n) => n !== undefined,
  );
  const primaryActive = primary.some((n) => isActive(pathname, n.href));

  return (
    <div className="min-h-screen">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-5 border-r border-border bg-card px-3 py-5 lg:flex">
        <Brand />
        {hydrated ? (
          <p className="mx-2 truncate rounded-lg bg-primary-soft px-3 py-1.5 text-xs font-medium text-primary">
            {state.orgName} · {state.controlCurrency}
          </p>
        ) : (
          <div className="skeleton mx-2 h-7 rounded-lg" aria-hidden />
        )}
        <div className="px-2">{searchButton}</div>
        <div className="-mr-1 flex-1 overflow-y-auto pr-1">
          <NavList pathname={pathname} attention={attention} />
        </div>
        <p className="px-3 text-xs leading-relaxed text-muted-foreground">
          Herramienta educativa y gerencial. No sustituye asesoría contable, tributaria ni laboral.
        </p>
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background/90 px-4 py-2.5 backdrop-blur lg:hidden">
        <Brand />
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Buscar"
            onClick={() => setPaletteOpen(true)}
            className="flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-muted"
          >
            <Search className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Abrir menú"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
            className="flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-muted"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </header>

      <div className="lg:pl-64">
        <main id="contenido" className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          {children}
        </main>
      </div>

      <nav
        aria-label="Acceso rápido"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {primary.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <item.icon className="size-5" aria-hidden />
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium",
            !primaryActive ? "text-primary" : "text-muted-foreground",
          )}
        >
          <Ellipsis className="size-5" aria-hidden />
          Más
        </button>
      </nav>

      {drawerOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-background/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            className="rise absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col gap-4 overflow-y-auto border-l border-border bg-card px-3 py-4"
          >
            <div className="flex items-center justify-between px-2">
              <p className="text-sm font-semibold text-foreground">Menú</p>
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() => setDrawerOpen(false)}
                className="flex size-9 items-center justify-center rounded-lg hover:bg-muted"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <NavList
              pathname={pathname}
              attention={attention}
              onNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
