import { redirect } from "next/navigation";
import { getMe } from "@/lib/supabase/server";
import Scene from "@/components/Scene";

export default async function KidLayout({ children }: LayoutProps<"/kid">) {
  const { profile } = await getMe();
  if (!profile) redirect("/kid-login");
  if (profile.role !== "child") redirect(profile.role === "admin" ? "/admin" : "/parent");
  return (
    <div className="flex flex-1 flex-col">
      <Scene />
      <main className="flex-1 p-4 pb-16">{children}</main>
    </div>
  );
}
