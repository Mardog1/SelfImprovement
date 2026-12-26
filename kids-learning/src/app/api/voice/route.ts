import { getMe } from "@/lib/supabase/server";
import { bucket, CLIP, fromOwner, storedClips, VERSION, type Pack } from "@/lib/voice-store";

/** For the owner's family only. Which voice version is in use and what it can say. */
export async function GET() {
  const { profile } = await getMe();
  if (!profile?.trusted) return new Response(null, { status: 401 });
  const { data } = await bucket().download("current.json");
  return new Response(data ? await data.text() : "null", { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
}

/** Puts an uploaded version into use (or an older one back). Owner's PC only: scripts/voice/upload.mjs. */
export async function PUT(req: Request) {
  const body = Buffer.from(await req.arrayBuffer());
  if (!fromOwner(req, body)) return new Response(null, { status: 401 });
  const pack = JSON.parse(body.toString()) as Pack;
  if (!VERSION.test(pack.version) || !Array.isArray(pack.clips) || !pack.clips.length || !pack.clips.every((c) => CLIP.test(c))) return new Response(null, { status: 400 });
  // Never point the site at clips that did not arrive.
  const stored = await storedClips(pack.version);
  const missing = pack.clips.filter((c) => !stored.has(c));
  if (missing.length) return Response.json({ missing }, { status: 409 });
  const { error } = await bucket().upload("current.json", JSON.stringify({ version: pack.version, clips: pack.clips }), { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) return Response.json({ error: error.message }, { status: 502 });
  return Response.json({ version: pack.version, clips: pack.clips.length });
}
