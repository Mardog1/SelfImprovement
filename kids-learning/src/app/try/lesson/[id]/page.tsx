import { notFound } from "next/navigation";
import Game from "@/components/Game";
import { lessonById } from "@/lib/curriculum";

export default async function TryLesson({ params }: PageProps<"/try/lesson/[id]">) {
  const { id } = await params;
  if (!lessonById(id)) notFound();
  return <Game player="guest" mode="lesson" lessonId={id} />;
}
