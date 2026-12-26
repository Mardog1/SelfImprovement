import { getMe } from "@/lib/supabase/server";

// Mongolian speech for browsers without a Mongolian voice (Chrome, tablets).
// Works only when AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are set; the key stays on the server.

const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET(req: Request) {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  const ready = Boolean(key && region && /^[a-z0-9]+$/.test(region));
  const url = new URL(req.url);
  if (url.searchParams.has("check")) return Response.json({ ok: ready && Boolean((await getMe()).profile?.trusted) }); // paid speech is for the owner's family
  if (!ready) return new Response(null, { status: 503 });

  const { profile } = await getMe();
  if (!profile?.trusted) return new Response(null, { status: 401 });
  const text = (url.searchParams.get("text") ?? "").slice(0, 400);
  if (!text.trim()) return new Response(null, { status: 400 });
  const voice = url.searchParams.get("voice") === "male" ? "mn-MN-BataaNeural" : "mn-MN-YesuiNeural";

  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key!,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "kids-learning",
    },
    body: `<speak version="1.0" xml:lang="mn-MN"><voice name="${voice}"><prosody rate="-10%">${xml(text)}</prosody></voice></speak>`,
  });
  if (!res.ok) return new Response(null, { status: 502 });
  return new Response(res.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=2592000, immutable" } });
}
