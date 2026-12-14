import { Skeleton } from "@/components/ui";

export default function LessonLoading() {
  return (
    <div className="flex flex-col gap-4 pb-24 lg:gap-6 lg:pb-0" aria-busy="true" aria-label="Cargando lección">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-2 w-full" />
      <Skeleton className="aspect-video w-full" />
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <Skeleton className="fixed inset-x-0 bottom-16 z-[29] h-16 lg:hidden" />
    </div>
  );
}