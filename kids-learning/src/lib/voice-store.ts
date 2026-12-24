import { createHash, createPublicKey, verify } from "node:crypto";
import { createServiceClient } from "./supabase/server";

// Server only. The clips live in the private Supabase bucket "voice":
//   v1/<clip>.mp3 … one folder per version of the voice
//   current.json     which version the site plays, and the clips it has

export type Pack = { version: string; clips: string[] };
export const VERSION = /^v\d{1,4}$/;
export const CLIP = /^[0-9a-f]{14}$/;
export const bucket = () => createServiceClient().storage.from("voice");

/** Public half of the key on the owner's PC (F:\voice-ai\site\upload-key.pem). It can check a signature, not make one. */
const OWNER_KEY = "MCowBQYDK2VwAyEA4HOeLkOv2CKWFJZJem4PjUbkN5bZbHI/+AvuNtPEvNU=";

/**
 * True when the request was signed on the owner's PC in the last five minutes. The signature covers
 * the method, the address and the body, so a copied one cannot be used for anything else.
 */
export function fromOwner(req: Request, body: Buffer) {
  const time = Number(req.headers.get("x-voice-time"));
  const sign = req.headers.get("x-voice-sign") ?? "";
  if (!time || Math.abs(Date.now() - time) > 300_000) return false;
  const said = [req.method, new URL(req.url).pathname, time, createHash("sha256").update(body).digest("hex")].join("\n");
  const key = createPublicKey({ key: Buffer.from(OWNER_KEY, "base64"), format: "der", type: "spki" });
  return verify(null, Buffer.from(said), key, Buffer.from(sign, "base64"));
}

/** The clips a version really has in the bucket. */
export async function storedClips(version: string) {
  const found = new Set<string>();
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await bucket().list(version, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw error;
    for (const f of data) found.add(f.name.replace(/\.mp3$/, ""));
    if (data.length < 1000) return found;
  }
}
