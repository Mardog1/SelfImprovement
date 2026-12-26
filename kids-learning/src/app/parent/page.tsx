import Link from "next/link";
import { getMe, type Profile } from "@/lib/supabase/server";
import { familyCode } from "@/lib/family";
import AddChild from "@/components/AddChild";
import { DeleteAccount } from "@/components/DeleteCard";
import DeviceCard from "@/components/DeviceCard";
import InviteCard from "@/components/InviteCard";
import { Pic } from "@/components/Rich";
import VoiceCheck from "@/components/VoiceCheck";

export default async function ParentHome() {
  const { supabase, profile } = await getMe();
  const { data: kids } = await supabase.from("profiles").select("*").eq("family_id", profile!.family_id).eq("role", "child").order("created_at").returns<Profile[]>();
  const { count: parents } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("family_id", profile!.family_id).neq("role", "child");
  const ids = (kids ?? []).map((k) => k.id);
  const { data: results } = ids.length
    ? await supabase.from("game_results").select("child_id, score, total, created_at").in("child_id", ids)
    : { data: [] };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Миний хүүхдүүд</h1>
      {!kids?.length && <p className="text-slate-600">Одоогоор хүүхэд бүртгээгүй байна. Доороос нэмээрэй. Хүүхэд тань «Тоглох» дээр дараад нэрээ сонгоод орно.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {(kids ?? []).map((k) => {
          const rs = (results ?? []).filter((r) => r.child_id === k.id);
          const avg = rs.length ? Math.round((rs.reduce((s, r) => s + r.score / r.total, 0) / rs.length) * 100) : null;
          const week = rs.filter((r) => Date.now() - new Date(r.created_at).getTime() < 7 * 864e5).length;
          return (
            <Link key={k.id} href={`/parent/child/${k.id}`} className="card flex items-center gap-4 transition hover:shadow-xl">
              <Pic e={k.avatar} size={64} />
              <div className="flex-1">
                <div className="text-xl font-extrabold">{k.display_name}</div>
                <div className="text-sm text-slate-500">{k.grade}-р анги</div>
                <div className="mt-1 text-sm">Энэ 7 хоногт {week} тоглоом · дундаж {avg === null ? "байхгүй" : `${avg}%`}</div>
              </div>
              <span className="text-2xl">→</span>
            </Link>
          );
        })}
      </div>
      <AddChild taken={(kids ?? []).map((k) => k.avatar)} />
      <InviteCard code={await familyCode(profile!.family_id)} />
      <DeviceCard />
      <VoiceCheck />
      {profile!.role === "parent" && <DeleteAccount lastParent={parents === 1} />}
      <p className="text-center"><Link href="/privacy" className="font-bold text-sky-700">Сайт юу хадгалдаг вэ?</Link></p>
    </div>
  );
}
