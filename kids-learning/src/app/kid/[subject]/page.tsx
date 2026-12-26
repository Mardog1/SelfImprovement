import { notFound } from "next/navigation";
import SubjectRoad from "@/components/SubjectRoad";
import { SUBJECTS, bestScores, type SubjectId } from "@/lib/curriculum";
import { getMe } from "@/lib/supabase/server";

export default async function SubjectPage({ params }: PageProps<"/kid/[subject]">) {
  const { subject } = await params;
  if (!Object.hasOwn(SUBJECTS, subject)) notFound();
  const id = subject as SubjectId;
  const { supabase, profile } = await getMe();
  const { data } = await supabase.from("game_results").select("lesson_id, score, total").eq("child_id", profile!.id).eq("subject", id).limit(5000);
  return <SubjectRoad base="/kid" id={id} grade={(profile!.grade ?? 1) as 1 | 2} best={bestScores(data)} />;
}
