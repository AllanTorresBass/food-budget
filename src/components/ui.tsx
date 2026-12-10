import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils/cn";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "mb-8 flex flex-col gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          Food Budget
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--ink)] sm:text-4xl">
          {title}
        </h1>
        {subtitle ? <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export interface PanelProps {
  children: ReactNode;
  className?: string;
}

export function Panel({ children, className }: PanelProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 shadow-[0_1px_0_rgba(20,30,20,0.04)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export interface LabelProps {
  children: ReactNode;
  className?: string;
}

export function Label({ children, className }: LabelProps) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]",
        className,
      )}
    >
      {children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)] placeholder:text-[var(--muted)] focus:ring-2",
        className,
      )}
    />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2",
        className,
      )}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2",
        className,
      )}
    />
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  const styles = {
    primary: "bg-[var(--accent)] text-white hover:brightness-110",
    secondary: "bg-[var(--ink)] text-[var(--paper)] hover:opacity-90",
    danger: "bg-[#9b2c2c] text-white hover:brightness-110",
    ghost: "bg-transparent text-[var(--ink)] hover:bg-black/5",
  }[variant];
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        styles,
        className,
      )}
    />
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
        "rounded-lg border border-[var(--computed-border)] bg-[var(--computed)] px-3 py-2",
        className,
      )}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--computed-ink)]">{label}</p>
      <p className="font-mono text-sm font-semibold text-[var(--ink)]">{value}</p>
    </div>
  );
}

export interface BannerProps {
  children: ReactNode;
  tone?: "info" | "warn";
  className?: string;
}

export function Banner({ children, tone = "info", className }: BannerProps) {
  const cls =
    tone === "warn"
      ? "border-[#c47a12]/40 bg-[#fff6e8] text-[#7a4a00]"
      : "border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--ink)]";
  return <div className={cn("rounded-xl border px-4 py-3 text-sm", cls, className)}>{children}</div>;
}

export interface EmptyProps {
  children: ReactNode;
  className?: string;
}

export function Empty({ children, className }: EmptyProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed border-[var(--line)] px-4 py-10 text-center text-sm text-[var(--muted)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface FieldProps {
  label: string;
  children: ReactNode;
  className?: string;
}

export function Field({ label, children, className }: FieldProps) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
