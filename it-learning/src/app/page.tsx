"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SkillTree } from "@/components/SkillTree";
import { PLACEMENT } from "@/lib/questions";
import { SKILLS } from "@/lib/skills";
import {
  clearPlacement,
  levelFromXp,
  loadPlacement,
  nodeStates,
  scoreBySkill,
  startingSkill,
  xpFrom,
} from "@/lib/progress";

// localStorage is read once on the client; the server renders the empty state.
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
let cache: { raw: string | null; val: ReturnType<typeof loadPlacement> } = { raw: null, val: null };
const snapshot = () => {
  const raw = localStorage.getItem("itl.placement.v1");
  if (raw !== cache.raw) cache = { raw, val: loadPlacement() };
  return cache.val;
};

export default function Home() {
  const result = useSyncExternalStore(subscribe, snapshot, () => null);
  const scores = result ? scoreBySkill(result.answers) : null;
  const states = nodeStates(scores);
  const start = result ? startingSkill(states) : null;
  const xp = result ? xpFrom(result.answers) : 0;
  const lvl = levelFromXp(xp);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3 text-white">
        <h1 className="text-xl font-extrabold">IT ур чадварын мод</h1>
        <div className="flex items-center gap-4 text-sm">
          <span className="rounded-lg bg-board px-2 py-1 font-extrabold text-ink">Түвшин {lvl.level}</span>
          <span>{xp} XP</span>
          <span className="hidden sm:inline">🔥 Streak: удахгүй</span>
        </div>
      </header>

      {!result ? (
        <section className="panel flex flex-col gap-3">
          <h2 className="text-2xl font-extrabold">Эхлээд түвшингээ тогтооё</h2>
          <p>
            {SKILLS.length} сэдвээс {PLACEMENT.length} асуулт, ойролцоогоор 30 минут. Асуултууд нь CompTIA, AWS, CNCF, Python Institute-ийн гэрчилгээний шалгалтын
            хэлбэрээр шинээр зохиогдсон. Мэдэхгүй асуултаа &quot;Мэдэхгүй&quot; гэж алгасаж болно, тэгвэл үр дүн илүү үнэн гарна.
          </p>
          <div>
            <Link href="/placement" className="btn">
              Түвшин тогтоох тест эхлэх →
            </Link>
          </div>
        </section>
      ) : (
        <section className="panel flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">
              {start ? `Чиний эхлэх цэг: ${start.name}` : "Бүх сэдвийг эзэмшжээ!"}
            </h2>
            <p className="text-sm">
              {start ? `Зорилтот шалгалт: ${start.exam}. Өдөр бүрийн 1 цагийн хичээл дараагийн алхамд нэмэгдэнэ.` : "Бүтэн mock шалгалтууд дараагийн алхамд нэмэгдэнэ."}
            </p>
          </div>
          <button
            className="btn-light text-sm"
            onClick={() => {
              clearPlacement();
              window.dispatchEvent(new StorageEvent("storage"));
            }}
          >
            Тестийг дахин өгөх
          </button>
        </section>
      )}

      <SkillTree states={states} scores={scores} start={start?.id ?? null} />
      <p className="text-center text-sm text-[#5b5a55]">
        Сэдвийн тестээс {80}%-аас дээш авбал тэр зангилаа эзэмшигдэж, дараагийнх нь нээгдэнэ.
      </p>
    </main>
  );
}
