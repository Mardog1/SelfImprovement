import Link from "next/link";
import { notFound } from "next/navigation";
import { getMe, type Profile } from "@/lib/supabase/server";
import { SUBJECTS, LESSONS, lessonsFor, type SubjectId } from "@/lib/curriculum";
import AvatarPicker from "@/components/AvatarPicker";
import { DeleteChild } from "@/components/DeleteCard";
import GradePicker from "@/components/GradePicker";
import MoodReport from "@/components/MoodReport";
import { Pic } from "@/components/Rich";
import SuggestButton from "@/components/SuggestButton";
import Markdown from "@/components/Markdown";

export default async function ChildPage({ params }: PageProps<"/parent/child/[id]">) {
  const { id } = await params;
  const { supabase, profile } = await getMe();
  const { data: child } = await supabase.from("profiles").select("*").eq("id", id).eq("role", "child").single<Profile>();
  if (!child) notFound();
  const grade = (child.grade ?? 1) as 1 | 2;

  const [{ data: results }, { data: moods }, { data: suggestions }] = await Promise.all([
    supabase.from("game_results").select("*").eq("child_id", id).order("created_at", { ascending: false }).limit(200),
    supabase.from("mood_checks").select("*").eq("child_id", id).order("created_at", { ascending: false }).limit(5),
    supabase.from("ai_suggestions").select("*").eq("child_id", id).order("created_at", { ascending: false }).limit(5),
  ]);
  const rs = results ?? [];
  const best = new Map<string, number>();
  for (const r of rs) best.set(r.lesson_id, Math.max(best.get(r.lesson_id) ?? 0, r.score / r.total));
  const weak = [...best.entries()].filter(([, v]) => v < 0.6).map(([lid]) => LESSONS.find((l) => l.id === lid)?.title).filter(Boolean);
  const minutes = Math.round(rs.reduce((s, r) => s + r.duration_sec, 0) / 60);

  return (
    <div className="space-y-6">
      <Link href="/parent" className="text-sky-700">← Буцах</Link>
      <div className="card flex items-center gap-4">
        <Pic e={child.avatar} size={76} />
        <div>
          <h1 className="text-3xl font-extrabold">{child.display_name}</h1>
          <p className="text-slate-500">{grade}-р анги · {rs.length} тоглоом · нийт {minutes} минут</p>
        </div>
      </div>
      <GradePicker childId={child.id} grade={grade} />
      <AvatarPicker childId={child.id} avatar={child.avatar} />

      <section className="card space-y-4">
        <h2 className="text-xl font-extrabold">Хичээлээр ахиц</h2>
        {(Object.keys(SUBJECTS) as SubjectId[]).map((s) => {
          const ls = lessonsFor(grade, s);
          if (!ls.length) return null;
          const mastered = ls.filter((l) => (best.get(l.id) ?? 0) >= 0.6).length;
          const quiz = rs.find((r) => r.lesson_id === `${grade}-${s}-quiz`);
          return (
            <div key={s}>
              <div className="flex justify-between text-sm font-bold">
                <span><Pic e={SUBJECTS[s].icon} size={22} /> {SUBJECTS[s].name}</span>
                <span>{mastered}/{ls.length} сэдэв{quiz ? ` · сүүлийн шалгалт ${Math.round((quiz.score / quiz.total) * 100)}%` : ""}</span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full ${SUBJECTS[s].color}`} style={{ width: `${(mastered / ls.length) * 100}%` }} />
              </div>
            </div>
          );
        })}
        {weak.length > 0 && <p className="rounded-xl bg-amber-50 p-3">Давтах хэрэгтэй: {weak.join(", ")}</p>}
      </section>

      {child.trusted && <MoodReport checks={moods ?? []} />}

      {child.trusted && (
        <section className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold">AI зөвлөмж</h2>
            <SuggestButton childId={id} />
          </div>
          {!suggestions?.length && <p className="text-slate-500">Хүүхдийн тоглосон дүн, сэтгэл санааны асуулгад тулгуурлан AI танд гэртээ хийх зөвлөмж гаргана. Хүүхдийн нэр AI руу илгээгдэхгүй.</p>}
          {suggestions?.map((s) => (
            <div key={s.id} className="rounded-2xl bg-violet-50 p-4">
              <p className="mb-2 text-sm text-slate-500">{new Date(s.created_at).toLocaleString("mn-MN")}</p>
              <Markdown text={s.content} />
            </div>
          ))}
        </section>
      )}

      <section className="card">
        <h2 className="mb-3 text-xl font-extrabold">Сүүлийн тоглоомууд</h2>
        <table className="w-full text-sm">
          <tbody>
            {rs.slice(0, 15).map((r) => (
              <tr key={r.id} className="border-t">
                <td className="py-2">{new Date(r.created_at).toLocaleDateString("mn-MN")}</td>
                <td>{r.kind === "quiz" ? "🏆 " : ""}{LESSONS.find((l) => l.id === r.lesson_id)?.title ?? `${SUBJECTS[r.subject as SubjectId]?.name} шалгалт`}</td>
                <td className="text-right font-bold">{r.score}/{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {child.family_id === profile?.family_id && <DeleteChild childId={child.id} name={child.display_name} />}
    </div>
  );
}
