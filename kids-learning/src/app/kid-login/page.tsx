import Link from "next/link";
import EnterButton from "@/components/EnterButton";
import Mascot from "@/components/Mascot";
import { Pic } from "@/components/Rich";
import Scene from "@/components/Scene";
import { deviceKids } from "@/lib/family";
import { kidEnter } from "../actions";

export const dynamic = "force-dynamic";

export default async function KidLogin() {
  const kids = await deviceKids();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-7 p-6 text-center">
      <Scene tone="dawn" />
      <div className="flex items-end justify-center gap-3"><Mascot mood="happy" size={110} /><h1 className="mb-6 rounded-3xl rounded-bl-sm bg-white px-6 py-4 text-2xl font-extrabold shadow-lg sm:text-3xl">Хэн тоглох вэ?</h1></div>
      {!kids && (
        <div className="card space-y-4 text-lg">
          <p>Аав, ээжээ дуудаарай. Энэ төхөөрөмж дээр эцэг эх нэг удаа нэвтэрнэ.</p>
          <Link className="btn inline-block" href="/login">Аав, ээж нэвтрэх</Link>
        </div>
      )}
      {kids && !kids.length && (
        <p className="card text-lg">Аав, ээж чинь эхлээд <Link className="font-extrabold text-grape" href="/login">эцэг эхийн буланд</Link> чамайг нэмнэ.</p>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        {(kids ?? []).map((k) => (
          <form key={k.id} action={kidEnter.bind(null, k.id)}>
            <EnterButton className={`group w-full rounded-[40px] p-7 text-white transition active:translate-y-1 ${k.grade === 2 ? "bg-gradient-to-b from-[#a18bff] to-[#6a48f2] shadow-[0_9px_0_#4a2cc4]" : "bg-gradient-to-b from-[#ffc65c] to-[#ff9a1f] shadow-[0_9px_0_#cf7400]"}`}>
              <span className="mx-auto flex h-44 w-44 items-center justify-center rounded-full bg-white/30"><Pic e={k.avatar} size={132} className="transition group-hover:scale-110" /></span>
              <span className="display mt-4 block text-3xl font-extrabold">{k.display_name}</span>
              <span className="mt-1 block text-xl font-bold">{k.grade}-р анги</span>
            </EnterButton>
          </form>
        ))}
      </div>
      <Link href="/" className="mx-auto rounded-full bg-white/90 px-6 py-3 font-extrabold shadow">Буцах</Link>
    </main>
  );
}
