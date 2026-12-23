import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "itl_ai";
const MIN_PASSCODE = 12;

const digest = (s: string) => createHash("sha256").update(`itl:${s}`).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(digest(a)), Buffer.from(digest(b)));

// The deployed site is public, and AI calls and labs use up the owner's money or quota.
// Outside `npm run dev` they therefore work only for a browser that entered AI_PASSCODE.
export async function ownerOnly(): Promise<{ error: string; locked?: true } | null> {
  if (process.env.NODE_ENV === "development") return null;
  const pass = process.env.AI_PASSCODE ?? "";
  if (pass.length < MIN_PASSCODE)
    return { error: `Унтраалттай байна: AI_PASSCODE-г ${MIN_PASSCODE}-оос дээш тэмдэгтээр тохируулна уу.` };
  const got = (await cookies()).get(COOKIE)?.value ?? "";
  return same(got, digest(pass)) ? null : { error: "Үргэлжлүүлэхийн тулд нэвтрэх үгээ оруулна уу.", locked: true };
}

export async function openGate(input: string): Promise<boolean> {
  const pass = process.env.AI_PASSCODE ?? "";
  if (pass.length < MIN_PASSCODE || !same(input, pass)) return false;
  (await cookies()).set(COOKIE, digest(pass), {
    httpOnly: true,
    sameSite: "strict",
    secure: Boolean(process.env.VERCEL),
    maxAge: 60 * 60 * 24 * 90,
  });
  return true;
}
