import { setChildAvatar } from "@/app/actions";
import { AVATARS } from "@/lib/avatars";
import { Pic } from "./Rich";

/** Parent corner: change the picture a child taps to get in. */
export default function AvatarPicker({ childId, avatar }: { childId: string; avatar: string }) {
  return (
    <section className="card space-y-3">
      <h2 className="text-xl font-extrabold">Хүүхдийн зураг</h2>
      <p>Хүүхэд энэ зургаар өөрийгөө таньж ордог. Хүүхэд бүрд өөр зураг сонгоорой.</p>
      <div className="flex flex-wrap gap-2">
        {AVATARS.map((a) => (
          <form key={a} action={setChildAvatar.bind(null, childId, a)}>
            <button aria-label={`Зураг ${a}`} aria-pressed={a === avatar} className={`rounded-2xl border-[3px] p-1.5 ${a === avatar ? "border-grape bg-[#f3efff]" : "border-transparent"}`}><Pic e={a} size={52} /></button>
          </form>
        ))}
      </div>
    </section>
  );
}
