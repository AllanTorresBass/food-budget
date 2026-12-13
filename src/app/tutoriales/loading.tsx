import { PageHeader, Skeleton } from "@/components/ui";

export default function TutorialesLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Cargando tutoriales">
      <PageHeader
        eyebrow="Aprender"
        title="Tutoriales"
        subtitle="Para qué, cuándo y por qué costear — y un video por cada jornada."
      />
      <Skeleton className="h-28" />
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    </div>
  );
}
