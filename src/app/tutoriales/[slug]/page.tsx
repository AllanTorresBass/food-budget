import { LessonScreen } from "@/components/tutoriales/lesson-screen";
import { TUTORIAL_LESSONS } from "@/lib/tutoriales/catalog";

export function generateStaticParams() {
  return TUTORIAL_LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export default async function TutorialLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const fromRaw = query.from;
  const source = Array.isArray(fromRaw) ? fromRaw[0] : fromRaw;

  return <LessonScreen slug={slug} source={source} />;
}
