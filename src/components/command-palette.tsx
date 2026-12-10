"use client";

import { CornerDownLeft, FlaskConical, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ALL_NAV_ITEMS } from "@/components/nav";
import { useToast } from "@/components/toast";
import { useCosting } from "@/lib/costing-context";
import { cn } from "@/lib/utils/cn";

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

type Command = {
  id: string;
  label: string;
  hint: string;
  icon: ReactNode;
  haystack: string;
  run: () => void;
};

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  return open ? <PaletteDialog onClose={onClose} /> : null;
}

function PaletteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { loadExample, state } = useCosting();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasData = state.ingredients.length + state.recipes.length > 0;

  const commands = useMemo<Command[]>(() => {
    const nav = ALL_NAV_ITEMS.map((item) => ({
      id: item.href,
      label: item.label,
      hint: item.description,
      icon: <item.icon className="size-4" aria-hidden />,
      haystack: `${item.label} ${item.description} ${item.keywords ?? ""}`.toLowerCase(),
      run: () => router.push(item.href),
    }));
    const actions: Command[] = [
      {
        id: "action:example",
        label: "Cargar ejemplo de panquecas",
        hint: hasData ? "Pide confirmación: reemplaza los datos actuales" : "Carga el demo de panquecas",
        icon: <FlaskConical className="size-4" aria-hidden />,
        haystack: "cargar ejemplo demo panquecas datos",
        run: () => {
          if (hasData) {
            const ok = window.confirm(
              "Cargar el ejemplo reemplazará todos los datos actuales. ¿Continuar?",
            );
            if (!ok) return;
          }
          loadExample();
          toast("Ejemplo cargado");
          router.push("/");
        },
      },
    ];
    return [...nav, ...actions];
  }, [router, loadExample, toast, hasData]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => q.split(/\s+/).every((word) => c.haystack.includes(word)));
  }, [commands, query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function run(cmd: Command | undefined) {
    if (!cmd) return;
    onClose();
    cmd.run();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-background/70 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar o ir a"
        className="rise w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setIndex((i) => Math.min(i + 1, results.length - 1));
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            setIndex((i) => Math.max(i - 1, 0));
          }
          if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            e.preventDefault();
            run(results[index]);
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            placeholder="Ir a… o ejecutar una acción"
            aria-label="Buscar"
            aria-controls="palette-list"
            className="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <ul id="palette-list" role="listbox" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-muted-foreground">Sin resultados</li>
          ) : (
            results.map((cmd, i) => (
              <li key={cmd.id} role="option" aria-selected={i === index}>
                <button
                  type="button"
                  onMouseMove={() => setIndex(i)}
                  onClick={() => run(cmd)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm",
                    i === index ? "bg-muted text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span className="text-foreground">{cmd.icon}</span>
                  <span className="flex-1">
                    <span className="block font-medium text-foreground">{cmd.label}</span>
                    <span className="block text-xs">{cmd.hint}</span>
                  </span>
                  {i === index ? <CornerDownLeft className="size-3.5" aria-hidden /> : null}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
