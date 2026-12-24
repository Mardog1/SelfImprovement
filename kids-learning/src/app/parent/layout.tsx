import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/supabase/server";
import { signOut } from "../actions";

export default async function ParentLayout({ children }: LayoutProps<"/parent">) {
  const { profile } = await getMe();
  if (!profile) redirect("/login");
  if (profile.role === "child") redirect("/kid");
  return (
    <div className="flex flex-1 flex-col bg-[#f6f5fc]">
      <header className="flex flex-wrap items-center gap-4 border-b border-line bg-white px-6 py-3">
        <Link href="/parent" className="text-xl font-extrabold text-grape">Эцэг эхийн булан</Link>
        <Link href="/parent/plan" className="text-slate-600 hover:text-grape">Хичээлийн төлөвлөгөө</Link>
        {profile.role === "admin" && <Link href="/admin" className="text-slate-600 hover:text-grape">Админ</Link>}
        <Link href="/kid-login" className="rounded-full bg-grape px-4 py-1.5 font-extrabold text-white">Хүүхэд тоглох</Link>
        <span className="ml-auto text-sm text-slate-500">{profile.display_name}</span>
        <form action={signOut}><button className="rounded-lg border px-3 py-1 text-sm">Гарах</button></form>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</main>
    </div>
  );
}
