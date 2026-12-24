import { getMe } from "@/lib/supabase/server";
import { bestScores, LESSONS, starsFor } from "@/lib/curriculum";
import HomeButton from "@/components/HomeButton";
import Land from "@/components/Land";

export default async function LandPage() {
  const { supabase, profile } = await getMe();
  const { data } = await supabase.from("game_results").select("lesson_id, score, total").eq("child_id", profile!.id).limit(5000);
  const best = bestScores(data);
  const stars = LESSONS.reduce((s, l) => s + starsFor(best.get(l.id)), 0);
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex items-center gap-4"><HomeButton /><h1 className="text-2xl font-extrabold sm:text-3xl">Миний нутаг</h1></div>
      <Land childId={profile!.id} stars={stars} />
    </div>
  );
}
