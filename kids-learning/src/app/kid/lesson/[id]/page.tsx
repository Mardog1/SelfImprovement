import { notFound } from "next/navigation";
import Game from "@/components/Game";
import { lessonById } from "@/lib/curriculum";

export default async function LessonPage({ params }: PageProps<"/kid/lesson/[id]">) {
  const { id } = await params;
  if (!lessonById(id)) notFound();
  return <Game mode="lesson" lessonId={id} />;
}
