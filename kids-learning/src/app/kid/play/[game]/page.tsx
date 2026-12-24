import type { Viewport } from "next";
import { notFound } from "next/navigation";
import GameFrame from "@/components/GameFrame";
import { KID_GAMES } from "@/lib/kid-games";

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1 };

/** A game from public/games over the whole screen. The child's home stays in memory, so leaving is instant. */
export default async function PlayPage({ params, searchParams }: PageProps<"/kid/play/[game]">) {
  const { game } = await params;
  if (!Object.hasOwn(KID_GAMES, game)) notFound();
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === "string") query.set(k, v);
  return <GameFrame src={`/games/${game}.html?${query}`} title={KID_GAMES[game]} />;
}
