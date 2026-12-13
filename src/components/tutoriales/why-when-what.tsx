import { Panel } from "@/components/ui";
import type { TutorialLesson } from "@/types/tutoriales";

export interface WhyWhenWhatProps {
  lesson: Pick<TutorialLesson, "paraQue" | "cuando" | "porQue">;
}

const CARDS: { key: keyof WhyWhenWhatProps["lesson"]; label: string }[] = [
  { key: "paraQue", label: "Para qué" },
  { key: "cuando", label: "Cuándo" },
  { key: "porQue", label: "Por qué" },
];

export function WhyWhenWhat({ lesson }: WhyWhenWhatProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {CARDS.map((card) => (
        <Panel key={card.key} className="flex flex-col gap-2 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{card.label}</p>
          <p className="text-sm leading-relaxed text-foreground">{lesson[card.key]}</p>
        </Panel>
      ))}
    </div>
  );
}
