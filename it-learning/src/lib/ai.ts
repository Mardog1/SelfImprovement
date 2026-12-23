import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { ownerOnly } from "./gate";

export type AiResult<T> = { data: T } | { error: string; locked?: true };

// The only place that knows which provider and model answer. Change AI_MODEL to try another Claude model.
const MODEL = process.env.AI_MODEL || "claude-sonnet-5-6";
const gate = async () =>
  process.env.ANTHROPIC_API_KEY ? ownerOnly() : { error: "AI түлхүүр (ANTHROPIC_API_KEY) тохируулаагүй байна." };

function explain(e: unknown): { error: string } {
  if (e instanceof Anthropic.AuthenticationError) return { error: "AI түлхүүр буруу эсвэл хүчингүй байна." };
  if (e instanceof Anthropic.PermissionDeniedError) return { error: "Энэ түлхүүр AI моделийг ашиглах эрхгүй байна." };
  if (e instanceof Anthropic.RateLimitError) return { error: "Хэт олон хүсэлт. Түр хүлээгээд дахин оролдоно уу." };
  if (e instanceof Anthropic.APIConnectionError) return { error: "AI сервертэй холбогдож чадсангүй." };
  if (e instanceof Anthropic.APIError) {
    console.error("AI request failed", e.status, e.message);
    return {
      error: /credit balance/i.test(e.message)
        ? "Anthropic Console дээрх үлдэгдэл хүрэлцэхгүй байна."
        : `AI алдаа гарлаа (${e.status ?? "?"}). Дахин оролдоно уу.`,
    };
  }
  console.error("AI reply unusable", e);
  return { error: "AI-ийн хариу дутуу ирлээ. Дахин оролдоно уу." };
}

const REFUSED = { error: "AI энэ хүсэлтэд хариулж чадсангүй. Өөрөөр асуугаад үзээрэй." };

const base = {
  model: MODEL,
  max_tokens: 16000,
  // A declined request is retried on another model in the same call.
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default",
} as const;

export async function aiText(system: string, messages: Anthropic.Beta.BetaMessageParam[]): Promise<AiResult<string>> {
  const blocked = await gate();
  if (blocked) return blocked;
  try {
    const res = await new Anthropic().beta.messages.create({
      ...base,
      betas: [...base.betas],
      output_config: { effort: "low" },
      system,
      messages,
    });
    if (res.stop_reason === "refusal") return REFUSED;
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("").trim();
    return text ? { data: text } : { error: "Хоосон хариу ирлээ. Дахин оролдоно уу." };
  } catch (e) {
    return explain(e);
  }
}

export async function aiJson<S extends z.ZodType>(schema: S, system: string, prompt: string): Promise<AiResult<z.infer<S>>> {
  const blocked = await gate();
  if (blocked) return blocked;
  try {
    const res = await new Anthropic().beta.messages.parse({
      ...base,
      betas: [...base.betas],
      output_config: { effort: "medium", format: betaZodOutputFormat(schema) },
      system,
      messages: [{ role: "user", content: prompt }],
    });
    if (res.stop_reason === "refusal") return REFUSED;
    if (res.stop_reason !== "end_turn") return explain(new Error(`stop_reason ${res.stop_reason}`));
    return { data: schema.parse(res.parsed_output) };
  } catch (e) {
    return explain(e);
  }
}
