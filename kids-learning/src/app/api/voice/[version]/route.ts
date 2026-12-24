import { fromOwner, storedClips, VERSION } from "@/lib/voice-store";

/** The clips already uploaded, so an interrupted upload can go on. Owner's PC only. */
export async function GET(req: Request, { params }: RouteContext<"/api/voice/[version]">) {
  const { version } = await params;
  if (!fromOwner(req, Buffer.alloc(0))) return new Response(null, { status: 401 });
  if (!VERSION.test(version)) return new Response(null, { status: 400 });
  return Response.json([...(await storedClips(version))]);
}
