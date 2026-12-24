import EnterButton from "@/components/EnterButton";
import { Pic } from "@/components/Rich";
import { kidEnter } from "@/app/actions";
import { kidColor } from "@/lib/avatars";
import { deviceKids } from "@/lib/family";

type Kid = { id: string; display_name: string; avatar: string };

const chip = "flex w-full min-w-0 items-center gap-2 rounded-full p-1.5 pr-3 text-lg font-extrabold text-white";

function Face({ kid }: { kid: Kid }) {
  return (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/40"><Pic e={kid.avatar} size={38} /></span>
      <span className="truncate">{kid.display_name}</span>
    </>
  );
}

export function KidNow({ kid, i = 0 }: { kid: Kid; i?: number }) {
  return <div aria-current="true" className={`${chip} ${kidColor(i)} ring-4 ring-white`}><Face kid={kid} /></div>;
}

/** Everyone who plays on this device, on top of the child's home page. Tapping another face switches to that child. */
export default async function KidSwitch({ current }: { current: Kid }) {
  const kids = await deviceKids();
  if (!kids || !kids.some((k) => k.id === current.id)) return <div className="max-w-60 flex-1"><KidNow kid={current} /></div>;
  return (
    <section aria-label="Хэн тоглож байна?" className="flex min-w-0 flex-1 gap-3">
      {kids.map((k, i) => (
        <div key={k.id} className="min-w-14 max-w-52 flex-1">
          {k.id === current.id ? <KidNow kid={k} i={i} /> : (
            <form action={kidEnter.bind(null, k.id)}>
              <EnterButton avatar={k.avatar} className={`${chip} ${kidColor(i)} opacity-70 transition active:translate-y-1`}><Face kid={k} /></EnterButton>
            </form>
          )}
        </div>
      ))}
    </section>
  );
}
