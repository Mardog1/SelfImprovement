"use client";
import { useActionState } from "react";
import { Pic } from "./Rich";
import { createChild } from "@/app/actions";

const AVATARS = ["🐻", "🐰", "🦊", "🐼", "🐯", "🦁", "🐸", "🦄"];

export default function AddChild() {
  const [state, action, pending] = useActionState(createChild, null);
  return (
    <form action={action} className="card grid gap-3 sm:grid-cols-2">
      <h2 className="text-xl font-extrabold sm:col-span-2">Хүүхэд нэмэх</h2>
      <input className="input" name="name" placeholder="Хүүхдийн нэр (ж: Тэмүүлэн)" required />
      <select className="input" name="grade" defaultValue="1">
        <option value="1">1-р анги</option>
        <option value="2">2-р анги</option>
      </select>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        {AVATARS.map((a, i) => (
          <label key={a} className="cursor-pointer rounded-2xl border-[3px] border-transparent p-1.5 has-[:checked]:border-grape has-[:checked]:bg-[#f3efff]">
            <input type="radio" name="avatar" value={a} defaultChecked={i === 0} className="sr-only" /><Pic e={a} size={52} />
          </label>
        ))}
      </div>
      {state?.error && <p className="text-rose-600 sm:col-span-2">{state.error}</p>}
      {state?.ok && <p className="text-emerald-600 sm:col-span-2">{state.ok}</p>}
      <button className="btn sm:col-span-2" disabled={pending}>Хадгалах</button>
    </form>
  );
}
