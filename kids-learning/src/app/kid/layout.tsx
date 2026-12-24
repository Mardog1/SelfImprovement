import { redirect } from "next/navigation";
import { getMe } from "@/lib/supabase/server";
import FirstPaint from "@/components/FirstPaint";
import Scene from "@/components/Scene";

export default function KidLayout({ children }: LayoutProps<"/kid">) {
  return (
    <div className="flex flex-1 flex-col">
      <Scene />
      <FirstPaint content={async () => {
        const { profile } = await getMe();
        if (!profile) redirect("/kid-login");
        if (profile.role !== "child") redirect(profile.role === "admin" ? "/admin" : "/parent");
        return <main className="flex-1 p-4 pb-16">{children}</main>;
      }} />
    </div>
  );
}
