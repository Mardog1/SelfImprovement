import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/supabase/server";
import "./it.css";

// "cyrillic-ext" holds the Mongolian letters Ө and Ү.
const rubik = Rubik({ variable: "--font-it", subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["400", "500", "700", "800"] });

export const metadata: Metadata = {
  title: "IT ур чадварын мод",
  description: "Өдөрт 1 цаг: IT-ийн суурь мэдлэгээс олон улсын гэрчилгээний түвшин хүртэл",
  robots: { index: false },
};

export default async function MargadLayout({ children }: LayoutProps<"/margad">) {
  const { profile } = await getMe();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect(profile.role === "child" ? "/kid" : "/parent");
  return <div className={`${rubik.variable} it flex min-h-dvh flex-col`}>{children}</div>;
}
