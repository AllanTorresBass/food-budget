"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils/cn";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, subtitle, eyebrow, actions, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "rise mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export interface PanelProps {
  children: ReactNode;
  className?: string;
}

export function Panel({ children, className }: PanelProps) {
  return (
    <section className={cn("rounded-xl border border-border bg-card p-5", className)}>
      {children}
    </section>
  );
}

export function PanelTitle({
  children,
  aside,
  className,
}: {
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-center justify-between gap-3", className)}>
      <h2 className="text-base font-semibold text-foreground">{children}</h2>
      {aside}
    </div>
  );
}

export interface LabelProps {
  children: ReactNode;
  className?: string;
}

export function Label({ children, className }: LabelProps) {
  return (
    <span
      className={cn(
        "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

const controlBase =
  "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors hover:border-muted-foreground/40 focus:border-ring disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(controlBase, className)} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(controlBase, className)} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(controlBase, className)} />;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "md" | "sm";
}

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  const styles = {
    primary: "bg-primary text-primary-foreground hover:brightness-110",
    secondary: "border border-border bg-card text-foreground hover:bg-muted",
    danger: "bg-destructive text-background hover:brightness-110",
    ghost: "bg-transparent text-foreground hover:bg-muted",
  }[variant];
  const sizes = { md: "h-10 px-4 text-sm", sm: "h-8 px-3 text-sm" }[size];
  return (
    <button
      {...props}
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium transition-[filter,background-color] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50",
        sizes,
        styles,
        className,
      )}
    />
  );
}

/** Class names for a Next `Link` that should look like a Button. */
export const linkButtonClass = {
  primary:
    "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-[filter] hover:brightness-110",
  secondary:
    "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted",
} as const;

export interface ConfirmButtonProps {
  onConfirm: () => void;
  label: string;
  ariaLabel: string;
  icon?: ReactNode;
  disabled?: boolean;
  title?: string;
}

/** Two-step destructive action: first click arms, second click confirms. */
export function ConfirmButton({
  onConfirm,
  label,
  ariaLabel,
  icon,
  disabled,
  title,
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function arm() {
    setArmed(true);
    timer.current = setTimeout(() => setArmed(false), 4000);
  }

  if (!armed) {
    return (
      <Button
        variant="ghost"
        size="sm"
        aria-label={ariaLabel}
        title={title}
        disabled={disabled}
        onClick={arm}
        className="text-muted-foreground hover:text-destructive"
      >
        {icon}
        {label}
      </Button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1" role="group" aria-label={`Confirmar: ${ariaLabel}`}>
      <Button
        variant="danger"
        size="sm"
        onClick={() => {
          if (timer.current) clearTimeout(timer.current);
          setArmed(false);
          onConfirm();
        }}
        autoFocus
      >
        <Check className="size-4" aria-hidden />
        Confirmar
      </Button>
      <Button
        variant="ghost"
        size="sm"
        aria-label="Cancelar"
        onClick={() => {
          if (timer.current) clearTimeout(timer.current);
          setArmed(false);
        }}
      >
        <X className="size-4" aria-hidden />
      </Button>
    </span>
  );
}

export interface ComputedProps {
  label: string;
  value: string;
  className?: string;
}

export function Computed({ label, value, className }: ComputedProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-computed-border bg-computed px-3 py-2 shadow-[inset_3px_0_0_var(--c-primary)]",
        className,
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">{label}</p>
      <p className="num text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

export interface BannerProps {
  children: ReactNode;
  tone?: "info" | "warn" | "danger";
  className?: string;
}

export function Banner({ children, tone = "info", className }: BannerProps) {
  const cls = {
    info: "border-primary/30 bg-primary-soft text-foreground",
    warn: "border-warning/50 bg-warning-soft text-warning-foreground",
    danger: "border-destructive/40 bg-destructive-soft text-foreground",
  }[tone];
  return (
    <div
      role={tone === "info" ? "note" : "alert"}
      className={cn("rounded-xl border px-4 py-3 text-sm leading-relaxed", cls, className)}
    >
      {children}
    </div>
  );
}

export interface EmptyProps {
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function Empty({ children, className, action }: EmptyProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground",
        className,
      )}
    >
      <p className="max-w-sm text-pretty">{children}</p>
      {action}
    </div>
  );
}

export interface FieldProps {
  label: string;
  children: ReactNode;
  className?: string;
  hint?: string;
  error?: string | null;
}

/** The control is nested inside the label so it is associated without ids. */
export function Field({ label, children, className, hint, error }: FieldProps) {
  return (
    <label className={cn("block", className)}>
      <Label>{label}</Label>
      {children}
      {error ? (
        <span role="alert" className="mt-1 block text-xs text-destructive">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </label>
  );
}

export function Stat({
  label,
  value,
  hint,
  href,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  /** When set, the whole KPI card navigates to this route. */
  href?: string;
  className?: string;
}) {
  const body = (
    <>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="num mt-1.5 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </>
  );
  const shell = cn(
    "rounded-xl border border-border bg-card p-4",
    href && "block transition-colors hover:border-primary/40 hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={shell} aria-label={`${label}: ver detalle`}>
        {body}
      </Link>
    );
  }
  return <div className={shell}>{body}</div>;
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "primary" | "warning" | "danger";
  className?: string;
}) {
  const cls = {
    neutral: "bg-muted text-muted-foreground",
    primary: "bg-primary-soft text-primary",
    warning: "bg-warning-soft text-warning-foreground",
    danger: "bg-destructive-soft text-destructive",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
        cls,
        className,
      )}
    >
      {children}
    </span>
  );
}

export interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: ReactNode }[];
  className?: string;
}

/** Native radios underneath, so arrow keys, focus and screen readers work without extra code. */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: SegmentedProps<T>) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex rounded-lg border border-border bg-muted p-0.5", className)}
    >
      {options.map((opt) => (
        <label
          key={opt.value}
          className="relative flex-1 cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-center text-sm font-medium text-muted-foreground transition-colors has-[:checked]:bg-card has-[:checked]:text-foreground has-[:checked]:shadow-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
        >
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            className="sr-only"
          />
          {opt.label}
        </label>
      ))}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton rounded-lg", className)} />;
}

/** Explains the input color language once, with text and markers (not color alone). */
export function Legend({ className }: { className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground", className)}>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="inline-block h-3 w-3 rounded-sm bg-manual shadow-[inset_3px_0_0_var(--c-warning)] ring-1 ring-border" />
        Dato manual (lo escribes tú)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="inline-block h-3 w-3 rounded-sm bg-computed shadow-[inset_3px_0_0_var(--c-primary)] ring-1 ring-border" />
        Cálculo automático
      </span>
    </p>
  );
}
