"use client";
import { useActionState, useState } from "react";
import { Pic } from "./Rich";
import { AVATARS } from "@/lib/avatars";
import { createChild } from "@/app/actions";
import { moveGuestTo, useGuest } from "@/lib/guest";

export default function AddChild({ taken }: { taken: string[] }) {
  // Stars collected on this device before registering go to the child who earned them.
  const guest = useGuest();
  const [carry, setCarry] = useState(true);
  // Kept in state: React empties a form after its action, also when something is wrong.
  const [name, setName] = useState("");
  const [grade, setGrade] = useState<string | null>(null);
  const won = guest?.best.size ?? 0;
  const [state, action, pending] = useActionState(async (before: Awaited<ReturnType<typeof createChild>> | null, form: FormData) => {
    const now = await createChild(before, form);
    if (now.childId) {
      if (carry) moveGuestTo(now.childId);
      setName(""); setGrade(null);
    }
    return now;
  }, null);
  // A picture no other child has, so children who can't read can tell theirs apart.
  const free = AVATARS.find((a) => !taken.includes(a)) ?? AVATARS[0];
  return (
    <form key={taken.join()} action={action} className="card grid gap-3 sm:grid-cols-2">
      <h2 className="text-xl font-extrabold sm:col-span-2">Хүүхэд нэмэх</h2>
      <input className="input" name="name" placeholder="Хүүхдийн нэр (ж: Тэмүүлэн)" aria-label="Хүүхдийн нэр" minLength={2} maxLength={30} value={name} onChange={(e) => setName(e.target.value)} required />
      <select className="input" name="grade" aria-label="Анги" value={grade ?? String(guest?.grade ?? "")} onChange={(e) => setGrade(e.target.value)} required>
        <option value="" disabled>Анги сонгох</option>
        <option value="1">1-р анги</option>
        <option value="2">2-р анги</option>
      </select>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        {AVATARS.map((a) => (
          <label key={a} className="cursor-pointer rounded-2xl border-[3px] border-transparent p-1.5 has-[:checked]:border-grape has-[:checked]:bg-[#f3efff]">
            <input type="radio" name="avatar" value={a} defaultChecked={a === free} className="sr-only" /><Pic e={a} size={52} />
          </label>
        ))}
      </div>
      {won > 0 && (
        <label className="flex items-center gap-3 rounded-2xl bg-[#fff1d6] p-3 font-bold sm:col-span-2">
          <input type="checkbox" checked={carry} onChange={(e) => setCarry(e.target.checked)} className="h-6 w-6 shrink-0" />
          Энэ төхөөрөмж дээр зочноор тоглосон {won} хичээлийн одыг энэ хүүхдэд шилжүүлэх
          {carry && <input type="hidden" name="guest" value={JSON.stringify(Object.fromEntries(guest!.best))} />}
        </label>
      )}
      {state?.error && <p className="text-rose-600 sm:col-span-2">{state.error}</p>}
      {state?.ok && <p className="text-emerald-600 sm:col-span-2">{state.ok}</p>}
      <button className="btn sm:col-span-2" disabled={pending}>Хадгалах</button>
    </form>
  );
}
