import { notFound } from "next/navigation";
import Game from "@/components/Game";
import { SUBJECTS, type SubjectId } from "@/lib/curriculum";
import { getMe } from "@/lib/supabase/server";

export default async function QuizPage({ params }: PageProps<"/kid/quiz/[subject]">) {
  const { subject } = await params;
  if (!(subject in SUBJECTS)) notFound();
  const { profile } = await getMe();
  return <Game player={profile!.id} mode="quiz" grade={(profile!.grade ?? 1) as 1 | 2} subject={subject as SubjectId} />;
}
