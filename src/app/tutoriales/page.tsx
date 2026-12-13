"use client";

import { PageHeader } from "@/components/ui";
import { TutorialesHub } from "@/components/tutoriales/hub";

export default function TutorialesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Aprender"
        title="Tutoriales"
        subtitle="Te explico para qué es Food Budget, cuándo abrirla y por qué costear antes de cobrar. Luego eliges una jornada o un módulo y practicas en la herramienta."
      />
      <TutorialesHub />
    </div>
  );
}
