import Link from "next/link";
import EnterButton from "@/components/EnterButton";
import Mascot from "@/components/Mascot";
import { Pic } from "@/components/Rich";
import Scene from "@/components/Scene";
import { kidColor } from "@/lib/avatars";
import FirstPaint from "@/components/FirstPaint";
import { deviceKids } from "@/lib/family";
import { kidEnter } from "../actions";

export const dynamic = "force-dynamic";

export default function KidLogin() {
  return <><Scene tone="dawn" /><FirstPaint content={pictures} /></>;
}

async function pictures() {
  const kids = await deviceKids();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-7 p-6 text-center">
      <div className="flex items-end justify-center gap-3"><Mascot mood="happy" size={110} /><h1 className="mb-6 rounded-3xl rounded-bl-sm bg-white px-6 py-4 text-2xl font-extrabold shadow-lg sm:text-3xl">Хэн тоглох вэ?</h1></div>
      {!kids && (
        <div className="card space-y-4 text-lg">
          <p>Аав, ээжээ дуудаарай. Энэ төхөөрөмж дээр эцэг эх нэг удаа нэвтэрнэ.</p>
          <Link className="btn inline-block" href="/login">Аав, ээж нэвтрэх</Link>
          <p><Link className="font-extrabold text-grape" href="/try">Бүртгэлгүй тоглож үзэх</Link></p>
        </div>
      )}
      {kids && !kids.length && (
        <p className="card text-lg">Аав, ээж чинь эхлээд <Link className="font-extrabold text-grape" href="/login">эцэг эхийн буланд</Link> чамайг нэмнэ.</p>
      )}
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        {(kids ?? []).map((k, i) => (
          <form key={k.id} action={kidEnter.bind(null, k.id)}>
            <EnterButton avatar={k.avatar} className={`group h-full w-full rounded-[36px] p-4 sm:p-7 text-white transition active:translate-y-1 ${kidColor(i)}`}>
              <span className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-white/30 sm:h-44 sm:w-44"><Pic e={k.avatar} size={104} className="transition group-hover:scale-110" /></span>
              <span className="display mt-4 block text-2xl font-extrabold [overflow-wrap:anywhere] sm:text-3xl">{k.display_name}</span>
              <span className="mt-1 block text-xl font-bold">{k.grade}-р анги</span>
            </EnterButton>
          </form>
        ))}
      </div>
      <Link href={kids ? "/login" : "/"} className="mx-auto rounded-full bg-white/90 px-6 py-3 font-extrabold shadow">{kids ? "Аав, ээжид" : "Буцах"}</Link>
    </main>
  );
}
