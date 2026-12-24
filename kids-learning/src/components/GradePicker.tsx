"use client";
import { useActionState } from "react";
import { setChildGrade } from "@/app/actions";

/** Parent corner: move a child to another grade. Results are kept by lesson, so nothing is lost either way. */
export default function GradePicker({ childId, grade }: { childId: string; grade: 1 | 2 }) {
  const [state, action, pending] = useActionState(setChildGrade.bind(null, childId), null);
  return (
    <section className="card space-y-3">
      <h2 className="text-xl font-extrabold">Хүүхдийн анги</h2>
      <p>Анги солиход хичээл, сорил шинэ ангийнх болно. Өмнөх дүн, од хэвээр үлдэнэ. Буцааж сольж болно.</p>
      <form action={action} className="flex flex-wrap gap-3">
        {([1, 2] as const).map((g) => (
          <button key={g} name="grade" value={g} aria-pressed={g === grade} disabled={pending || g === grade}
            className={`rounded-2xl border-[3px] px-6 py-3 text-lg font-extrabold ${g === grade ? "border-grape bg-[#f3efff]" : "border-slate-200 bg-white"} ${pending ? "opacity-60" : ""}`}>
            {g}-р анги{g === grade ? " ✓" : ""}
          </button>
        ))}
      </form>
      <div aria-live="polite">
        {state?.error && <p className="text-rose-600">{state.error}</p>}
        {state?.ok && <p className="text-emerald-600">{state.ok}</p>}
      </div>
    </section>
  );
}
