import { randomUUID } from "node:crypto";
import { Suspense } from "react";
import { getMe } from "@/lib/supabase/server";
import { bestScores } from "@/lib/curriculum";
import AutoReadToggle from "@/components/AutoReadToggle";
import EnterButton from "@/components/EnterButton";
import FreshHome from "@/components/FreshHome";
import HomeSections from "@/components/HomeSections";
import KidSwitch, { KidNow } from "@/components/KidSwitch";
import { Pic } from "@/components/Rich";
import { kidLeave } from "../actions";

// The browser may show this page again for an hour without asking; FreshHome then updates it at once.
export const unstable_dynamicStaleTime = 3600;

export default async function KidHome() {
  const { supabase, profile } = await getMe();
  const grade = (profile!.grade ?? 1) as 1 | 2;
  const { data: results } = await supabase.from("game_results").select("lesson_id, score, total").eq("child_id", profile!.id).limit(5000);
  const best = bestScores(results);
  const me = profile!;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <FreshHome render={randomUUID()} />
      <header className="flex items-center gap-3">
        <Suspense fallback={<div className="max-w-60 flex-1"><KidNow kid={me} /></div>}><KidSwitch current={me} /></Suspense>
        <div className="ml-auto flex shrink-0 gap-3">
          <AutoReadToggle />
          <form action={kidLeave}><EnterButton label="Гарах" className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow"><Pic e="🚪" size={30} /></EnterButton></form>
        </div>
      </header>

      <HomeSections base="/kid" grade={grade} best={best} player={me.id} mood={me.trusted} />
    </div>
  );
}
