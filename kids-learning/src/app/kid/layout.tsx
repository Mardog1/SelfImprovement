import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/supabase/server";
import AutoReadToggle from "@/components/AutoReadToggle";
import { Pic } from "@/components/Rich";
import Scene from "@/components/Scene";
import { kidLeave } from "../actions";

export default async function KidLayout({ children }: LayoutProps<"/kid">) {
  const { profile } = await getMe();
  if (!profile) redirect("/kid-login");
  if (profile.role !== "child") redirect(profile.role === "admin" ? "/admin" : "/parent");
  return (
    <div className="flex flex-1 flex-col">
      <Scene />
      <header className="flex items-center gap-3 p-4">
        <Link href="/kid" className="mr-auto flex items-center gap-3 rounded-full bg-white/90 py-1.5 pl-1.5 pr-5 text-xl font-extrabold shadow">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fff1d6]"><Pic e={profile.avatar} size={38} /></span>{profile.display_name}
        </Link>
        <AutoReadToggle />
        <form action={kidLeave}><button aria-label="Гарах" className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow"><Pic e="🚪" size={30} /></button></form>
      </header>
      <main className="flex-1 p-4 pb-16">{children}</main>
    </div>
  );
}
