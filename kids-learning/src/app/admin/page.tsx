import Link from "next/link";
import { redirect } from "next/navigation";
import ResetLink from "@/components/ResetLink";
import { createServiceClient, getMe, type Profile } from "@/lib/supabase/server";
import { signOut } from "../actions";

export default async function AdminPage() {
  const { supabase, profile } = await getMe();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect(profile.role === "child" ? "/kid" : "/parent");

  const [{ data: users }, { count: games }, { count: moods }] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at").returns<Profile[]>(),
    supabase.from("game_results").select("*", { count: "exact", head: true }),
    supabase.from("mood_checks").select("*", { count: "exact", head: true }),
  ]);
  const all = users ?? [];
  // Whole addresses: two families can share the part before the @, and a link must reach the right one.
  const { data: accounts } = await createServiceClient().auth.admin.listUsers({ perPage: 1000 });
  const emails = new Map(accounts.users.map((a) => [a.id, a.email]));
  const byRole = (r: string) => all.filter((u) => u.role === r);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-extrabold">Админ</h1>
        <Link href="/parent" className="text-sky-700">Эцэг эхийн булан</Link>
        <Link href="/kid-login" className="rounded-full bg-grape px-4 py-1.5 font-extrabold text-white">Хүүхэд тоглох</Link>
        <Link href="/margad" className="text-sky-700">Миний IT сургалт</Link>
        <form action={signOut} className="ml-auto"><button className="rounded-lg border px-3 py-1 text-sm">Гарах</button></form>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        {[["Эцэг эх", byRole("parent").length], ["Хүүхэд", byRole("child").length], ["Тоглоом", games ?? 0], ["Сэтгэлийн асуулга", moods ?? 0]].map(([k, v]) => (
          <div key={k} className="card text-center"><div className="text-3xl font-extrabold">{v}</div><div className="text-slate-500">{k}</div></div>
        ))}
      </div>
      <div className="card">
        <h2 className="mb-3 text-xl font-extrabold">Хэрэглэгчид</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500"><th>Нэр</th><th>Эрх</th><th>Анги</th><th>Эцэг эх</th></tr></thead>
          <tbody>
            {all.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="py-2">{u.avatar} {u.display_name}</td>
                <td>{u.role}</td>
                <td>{u.grade ?? "—"}</td>
                <td>{u.parent_id ? (u.role === "child" ? <Link className="text-sky-700" href={`/parent/child/${u.id}`}>{all.find((p) => p.id === u.parent_id)?.display_name}</Link> : "") : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h2 className="text-xl font-extrabold">Нууц үгээ мартсан эцэг эх</h2>
        <p className="mb-3 text-slate-500">Имэйлийг нь асууж, тухайн хүн мөн эсэхийг шалгаад линк гаргаж явуулна.</p>
        <ul className="divide-y">
          {byRole("parent").map((u) => (
            <li key={u.id} className="space-y-2 py-3">
              <p className="font-bold [overflow-wrap:anywhere]">{emails.get(u.id) ?? u.display_name}</p>
              <ResetLink parentId={u.id} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
