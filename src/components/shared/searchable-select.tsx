"use client";

import { ChevronDown, Plus, Search } from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";

export interface SearchableSelectOption {
  value: string;
  label: string;
  keywords?: string;
}

export interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SearchableSelectOption[];
  placeholder?: string;
  emptyLabel?: string;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  disabled?: boolean;
  /** Shown under the filtered list to create a missing option. */
  createLabel?: string;
  onCreate?: (query: string) => void;
  createIcon?: ReactNode;
}

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = "Buscar…",
  emptyLabel = "Sin resultados",
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  disabled,
  createLabel,
  onCreate,
  createIcon,
}: SearchableSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => {
      const hay = `${o.label} ${o.keywords ?? ""}`.toLowerCase();
      return q.split(/\s+/).every((word) => hay.includes(word));
    });
  }, [options, query]);

  const canCreate = Boolean(onCreate && createLabel);
  const itemCount = filtered.length + (canCreate ? 1 : 0);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      inputRef.current?.focus();
    }
  }, [open]);

  function selectValue(next: string) {
    onChange(next);
    setOpen(false);
    setQuery("");
  }

  function openList() {
    if (disabled) return;
    setOpen(true);
    setQuery("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setQuery("");
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setActiveIndex((i) => Math.min(i + 1, Math.max(itemCount - 1, 0)));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!open) {
        openList();
        return;
      }
      if (activeIndex < filtered.length) {
        const opt = filtered[activeIndex];
        if (opt) selectValue(opt.value);
        return;
      }
      if (canCreate && onCreate) {
        onCreate(query.trim());
        setOpen(false);
      }
    }
  }

  return (
    <div ref={rootRef} className="relative min-w-0">
      {open ? (
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded={true}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={itemCount > 0 ? `${listId}-opt-${activeIndex}` : undefined}
            aria-label={ariaLabel}
            aria-invalid={ariaInvalid}
            disabled={disabled}
            className={cn(
              "w-full rounded-lg border border-border bg-card py-2 pl-8 pr-8 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors hover:border-muted-foreground/40 focus:border-ring disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive",
              className,
            )}
            value={query}
            placeholder={selected?.label ?? placeholder}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onKeyDown}
          />
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
        </div>
      ) : (
        <button
          type="button"
          role="combobox"
          aria-expanded={false}
          aria-controls={listId}
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid}
          disabled={disabled}
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-left text-sm transition-colors hover:border-muted-foreground/40 focus:border-ring disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive",
            selected ? "text-foreground" : "text-muted-foreground/70",
            className,
          )}
          onClick={openList}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openList();
            }
          }}
        >
          <span className="min-w-0 truncate">{selected?.label ?? placeholder}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
        </button>
      )}

      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-52 w-full overflow-auto rounded-lg border border-border bg-card py-1 shadow-lg"
        >
          {filtered.length === 0 && !canCreate ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">{emptyLabel}</li>
          ) : null}
          {filtered.map((opt, idx) => {
            const active = idx === activeIndex;
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value}
                id={`${listId}-opt-${idx}`}
                role="option"
                aria-selected={isSelected}
                className={cn(
                  "cursor-pointer px-3 py-2 text-sm text-foreground",
                  active && "bg-muted",
                  isSelected && "font-medium text-primary",
                )}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectValue(opt.value);
                }}
              >
                {opt.label}
              </li>
            );
          })}
          {canCreate ? (
            <li
              id={`${listId}-opt-${filtered.length}`}
              role="option"
              aria-selected={false}
              className={cn(
                "flex cursor-pointer items-center gap-2 border-t border-border px-3 py-2 text-sm font-medium text-primary",
                activeIndex === filtered.length && "bg-muted",
              )}
              onMouseEnter={() => setActiveIndex(filtered.length)}
              onMouseDown={(e) => {
                e.preventDefault();
                onCreate?.(query.trim());
                setOpen(false);
              }}
            >
              {createIcon ?? <Plus className="size-3.5 shrink-0" aria-hidden />}
              <span className="min-w-0 truncate">
                {query.trim() ? `${createLabel}: “${query.trim()}”` : createLabel}
              </span>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
