import { notFound } from "next/navigation";
import Game from "@/components/Game";
import { lessonById } from "@/lib/curriculum";
import { getMe } from "@/lib/supabase/server";

export default async function LessonPage({ params }: PageProps<"/kid/lesson/[id]">) {
  const { id } = await params;
  if (!lessonById(id)) notFound();
  const { profile } = await getMe();
  return <Game player={profile!.id} mode="lesson" lessonId={id} />;
}
