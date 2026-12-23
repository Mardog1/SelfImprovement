import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export const aiReady = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** One Claude request with Mongolian error messages. The key never leaves the server. */
export async function askClaude(system: string, content: string): Promise<{ text: string } | { error: string }> {
  if (!aiReady()) return { error: "AI түлхүүр (ANTHROPIC_API_KEY) тохируулаагүй байна." };
  try {
    const res = await new Anthropic().beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      output_config: { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages: [{ role: "user", content }],
    });
    if (res.stop_reason === "refusal") return { error: "AI хариу гаргаж чадсангүй. Дараа дахин оролдоно уу." };
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
    return text ? { text } : { error: "Хоосон хариу ирлээ." };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return { error: "AI түлхүүр буруу байна." };
    if (e instanceof Anthropic.APIConnectionError) return { error: "AI сервертэй холбогдож чадсангүй." };
    if (e instanceof Anthropic.RateLimitError) return { error: "Хэт олон хүсэлт. Түр хүлээгээд дахин оролдоно уу." };
    if (e instanceof Anthropic.APIError) return { error: `AI алдаа (${e.status}).` };
    throw e;
  }
}
