import { cn } from "@/lib/utils/cn";
import type { TutorialGroup } from "@/types/tutoriales";

const TONE: Record<TutorialGroup, string> = {
  intro: "from-primary/80 to-primary",
  fundamentos: "from-primary to-emerald-800",
  operacion: "from-amber-700 to-primary",
  analisis: "from-slate-700 to-primary",
  caso: "from-orange-800 to-amber-700",
  especialidades: "from-teal-800 to-primary",
  aprender: "from-primary/70 to-slate-700",
};

export interface TutorialPosterProps {
  tone: TutorialGroup;
  title: string;
  className?: string;
}

export function TutorialPoster({ tone, title, className }: TutorialPosterProps) {
  return (
    <div
      className={cn(
        "relative flex aspect-video items-end overflow-hidden rounded-lg bg-gradient-to-br p-3 text-left",
        TONE[tone],
        className,
      )}
      aria-hidden
    >
      <span className="line-clamp-2 text-sm font-semibold leading-snug text-white drop-shadow">
        {title}
      </span>
    </div>
  );
}
