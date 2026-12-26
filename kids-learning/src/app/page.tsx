import Link from "next/link";
import { redirect } from "next/navigation";
import { deviceTrusted } from "@/lib/family";
import { getMe } from "@/lib/supabase/server";
import Mascot from "@/components/Mascot";
import { Pic } from "@/components/Rich";
import Scene from "@/components/Scene";

export default async function Home() {
  const { profile } = await getMe();
  // Where children already play, open their pictures at once.
  if (!profile && (await deviceTrusted())) redirect("/kid-login");
  if (profile) redirect(profile.role === "child" ? "/kid" : profile.role === "admin" ? "/admin" : "/parent");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
      <Scene />
      <div className="flex items-end"><Pic e="📖" size={84} className="bob mb-8" /><Mascot mood="happy" size={190} /><Pic e="🚀" size={84} className="bob mb-16" /></div>
      <h1 className="text-4xl font-extrabold text-white [text-shadow:0_4px_0_#2b6fc0] sm:text-6xl">Тоглоод сурцгаая!</h1>
      {/* Families who already play here are sent on above, so this button is for guests: no account needed. */}
      <Link href="/try" className="btn btn-sun px-16 py-6 text-3xl">Тоглох</Link>
      <Link href="/login" className="rounded-full bg-white/90 px-6 py-3 font-extrabold text-ink shadow">Аав, ээжид</Link>
    </main>
  );
}
