import { getMe } from "@/lib/supabase/server";
import { bucket, CLIP, fromOwner, VERSION } from "@/lib/voice-store";

type Ctx = RouteContext<"/api/voice/[version]/[key]">;

/** One clip, for the owner's family. A new recording gets a new version, so browsers may keep it. */
export async function GET(_: Request, { params }: Ctx) {
  const { version, key } = await params;
  if (!VERSION.test(version) || !CLIP.test(key)) return new Response(null, { status: 400 });
  const { profile } = await getMe();
  if (!profile?.trusted) return new Response(null, { status: 401 });
  const { data } = await bucket().download(`${version}/${key}.mp3`);
  if (!data) return new Response(null, { status: 404 });
  return new Response(data, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=31536000, immutable" } });
}

/** Stores one clip. Owner's PC only. */
export async function PUT(req: Request, { params }: Ctx) {
  const { version, key } = await params;
  const body = Buffer.from(await req.arrayBuffer());
  if (!fromOwner(req, body)) return new Response(null, { status: 401 });
  if (!VERSION.test(version) || !CLIP.test(key) || !body.length || body.length > 2_000_000) return new Response(null, { status: 400 });
  const { error } = await bucket().upload(`${version}/${key}.mp3`, body, { upsert: true, contentType: "audio/mpeg", cacheControl: "31536000" });
  return error ? Response.json({ error: error.message }, { status: 502 }) : new Response(null, { status: 204 });
}
