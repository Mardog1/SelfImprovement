import { redirect } from "next/navigation";
import { getMe } from "@/lib/supabase/server";

/** The mood check is for the owner's family: other families' answers are not collected. */
export default async function MoodLayout({ children }: LayoutProps<"/kid/mood">) {
  const { profile } = await getMe();
  if (!profile?.trusted) redirect("/kid");
  return children;
}
