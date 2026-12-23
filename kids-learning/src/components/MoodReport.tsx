import { answerLines, cleanAnswers, DIMENSIONS, level, looksRushed, needsSupport, type Dimension, type MoodSummary } from "@/lib/mood";
import { aiReady } from "@/lib/ai";
import Markdown from "./Markdown";
import { Pic } from "./Rich";
import SuggestButton from "./SuggestButton";

type Check = { id: number; answers: unknown; summary: MoodSummary; analysis: string | null; created_at: string };
const day = (d: string) => new Date(d).toLocaleDateString("mn-MN", { timeZone: "Asia/Ulaanbaatar" });

/** Parent corner: what the child's check-ins say, the change since last time, and the AI analysis. */
export default function MoodReport({ checks }: { checks: Check[] }) {
  const [now, ...older] = checks;
  if (!now) {
    return (
      <section className="card space-y-3">
        <h2 className="text-xl font-extrabold">Сэтгэл санаа</h2>
        <p>Одоогоор тест хийгээгүй байна. Хүүхэд тань «Миний сэтгэл» тоглоомыг тоглоход дүн нь энд гарна.</p>
      </section>
    );
  }
  const answers = cleanAnswers(now.answers);
  const dims = (Object.keys(DIMENSIONS) as Dimension[]).filter((d) => now.summary[d] !== undefined);
  const low = dims.filter((d) => level(now.summary[d]!).key !== "good").sort((a, b) => now.summary[a]! - now.summary[b]!);
  const prev = older[0];
  return (
    <section className="card space-y-5">
      <div>
        <h2 className="text-xl font-extrabold">Сэтгэл санаа</h2>
        <p className="text-sm text-soft">{day(now.created_at)}. Энэ бол онош биш, хүүхэдтэйгээ ярилцах сэдвийн дохио. 7 хоногт 1 удаа хийхэд хангалттай.</p>
      </div>
      {looksRushed(answers) && <p className="rounded-2xl bg-[#fff1d6] p-4">Хүүхэд яаран дарсан байж магадгүй. Тайван үед нь хажууд нь суугаад дахин тоглуулж үзээрэй.</p>}
      {needsSupport(now.summary) && <p className="rounded-2xl bg-[#ffe6ec] p-4">Хэд хэдэн сэдэвт хэцүү гэж хариулжээ. Тайван ярилцаарай. Санаа зовоож байвал сургуулийн сэтгэл зүйч, эсвэл Хүүхдийн тусламжийн утас <strong>108</strong>-д хандаарай.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {dims.map((d) => {
          const v = now.summary[d]!, lv = level(v), was = prev?.summary[d];
          return (
            <div key={d} className="flex items-center gap-3 rounded-2xl border-2 border-line p-3">
              <Pic e={DIMENSIONS[d].icon} size={40} />
              <div className="flex-1">
                <div className="flex justify-between font-extrabold"><span>{DIMENSIONS[d].name}</span><span>{lv.label}</span></div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full" style={{ width: `${Math.max(6, v)}%`, background: lv.color }} /></div>
                {was !== undefined && Math.abs(v - was) >= 25 && <p className="mt-1 text-sm text-soft">Өмнөхөөс {v > was ? "дээшилсэн" : "доошилсон"}</p>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-[#f3efff] p-5">
        <h3 className="mb-2 text-lg font-extrabold">AI дүн шинжилгээ</h3>
        {now.analysis ? <Markdown text={now.analysis} /> : aiReady() ? <SuggestButton moodId={now.id} /> : <p className="text-soft">AI түлхүүр тохируулсны дараа тест бүрийн дүн шинжилгээ энд автоматаар гарна. Одоохондоо доорх бэлэн зөвлөмжийг ашиглаарай.</p>}
      </div>

      {low.length > 0 && !now.analysis && (
        <div className="space-y-2">
          <h3 className="text-lg font-extrabold">Юу ярилцах вэ?</h3>
          {low.slice(0, 3).map((d) => <p key={d}><strong>{DIMENSIONS[d].name}:</strong> {DIMENSIONS[d].talk}</p>)}
        </div>
      )}
      <details><summary className="cursor-pointer font-bold text-grape">Хүүхдийн хариултууд</summary><ul className="mt-2 space-y-1">{answerLines(answers).map((l) => <li key={l}>{l}</li>)}</ul></details>
      {older.some((o) => o.analysis) && (
        <details><summary className="cursor-pointer font-bold text-grape">Өмнөх дүн шинжилгээ</summary>{older.filter((o) => o.analysis).map((o) => <div key={o.id} className="mt-3 border-t border-line pt-3"><p className="text-sm text-soft">{day(o.created_at)}</p><Markdown text={o.analysis!} /></div>)}</details>
      )}
    </section>
  );
}
