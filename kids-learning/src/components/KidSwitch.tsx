import EnterButton from "@/components/EnterButton";
import { Pic } from "@/components/Rich";
import { kidEnter } from "@/app/actions";
import { kidColor } from "@/lib/avatars";
import { deviceKids } from "@/lib/family";

/** Everyone who plays on this device, on top of the child's home page. Tapping another face switches to that child. */
export default async function KidSwitch({ current }: { current: string }) {
  const kids = await deviceKids();
  if (!kids || kids.length < 2 || !kids.some((k) => k.id === current)) return null;
  const face = "relative flex w-full flex-col items-center gap-1 rounded-[28px] p-3 text-white";
  return (
    <section aria-label="Хэн тоглож байна?" className="grid grid-cols-2 gap-4 sm:mx-auto sm:max-w-md">
      {kids.map((k, i) => {
        const inside = (
          <>
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/30"><Pic e={k.avatar} size={64} /></span>
            <span className="max-w-full truncate text-xl font-extrabold">{k.display_name}</span>
          </>
        );
        return k.id === current ? (
          <div key={k.id} aria-current="true" className={`${face} ${kidColor(i)} ring-[6px] ring-white`}>
            {inside}
            <span className="absolute -right-2 -top-2"><Pic e="✅" size={36} /></span>
          </div>
        ) : (
          <form key={k.id} action={kidEnter.bind(null, k.id)}>
            <EnterButton className={`${face} ${kidColor(i)} opacity-75 transition active:translate-y-1`}>{inside}</EnterButton>
          </form>
        );
      })}
    </section>
  );
}
