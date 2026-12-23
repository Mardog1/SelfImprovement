import "server-only";
import { getMe } from "@/lib/supabase/server";

// The IT part belongs to the owner, and its AI calls and labs use the owner's money or quota.
// A layout does not protect server actions, so every IT action checks this as well.
export async function ownerOnly(): Promise<{ error: string } | null> {
  const { profile } = await getMe();
  return profile?.role === "admin" ? null : { error: "Энэ хэсэг зөвхөн админд нээлттэй. Дахин нэвтэрнэ үү." };
}
