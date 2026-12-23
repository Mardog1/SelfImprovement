"use server";

import { randomBytes } from "node:crypto";
import { APIError, Sandbox } from "@vercel/sandbox";
import type { AiResult } from "@/it/lib/ai";
import { ownerOnly } from "@/it/lib/gate";
import { checkScript, setupScript } from "@/it/lib/lab-scripts";
import { labById } from "@/it/lib/labs";

const MINUTES = 40; // the free Vercel plan allows 45
const NAME = /^itlab-[a-z-]+-[0-9a-f]{12}$/;
const GONE = { error: "Lab-ийн хугацаа дууссан байна. Дахин эхлүүлнэ үү." };

export type LabSession = { name: string; url: string; token: string; endsAt: number };

function explain(e: unknown): { error: string } {
  const status = e instanceof APIError ? e.response.status : undefined;
  console.error("Lab request failed", status, e instanceof Error ? e.message : e);
  if (status === 402) return { error: "Vercel-ийн үнэгүй lab-ийн квот дууссан байна. Дараагийн сард дахин нээгдэнэ." };
  if (status === 404 || status === 410) return GONE;
  if (status === 401 || status === 403 || /oidc|credential|token/i.test(e instanceof Error ? e.message : ""))
    return { error: "Vercel-ийн холболт алга эсвэл хугацаа нь дууссан. Компьютер дээрээ `vercel env pull .env.development.local` ажиллуулна уу." };
  return { error: "Lab ажиллуулж чадсангүй. Дахин оролдоно уу." };
}

async function terminal(sandbox: Sandbox, endsAt: number): Promise<LabSession> {
  const { url, token } = await sandbox.openInteractive();
  // The terminal server needs a moment after the machine boots.
  for (let i = 0; i < 20; i++) {
    const ok = await fetch(`https://${new URL(url).host}/health`, { cache: "no-store" }).then((r) => r.ok, () => false);
    if (ok) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  return { name: sandbox.name, url, token, endsAt };
}

/** Starts a fresh Linux machine on Vercel and prepares the lab in it. */
export async function startLab(labId: string): Promise<AiResult<LabSession>> {
  const lab = labById(String(labId));
  if (!lab) return { error: "Ийм lab алга." };
  const blocked = await ownerOnly();
  if (blocked) return blocked;
  let sandbox: Sandbox | undefined;
  try {
    sandbox = await Sandbox.create({
      name: `itlab-${lab.id}-${randomBytes(6).toString("hex")}`,
      resources: { vcpus: 1 },
      timeout: MINUTES * 60_000,
      persistent: false,
      networkPolicy: "deny-all", // these labs need no internet
    });
    const endsAt = Date.now() + MINUTES * 60_000;
    const setup = await sandbox.runCommand("bash", ["-c", setupScript(lab.id)]);
    if (setup.exitCode !== 0) throw new Error(`setup failed: ${await setup.stderr()}`);
    return { data: await terminal(sandbox, endsAt) };
  } catch (e) {
    await sandbox?.stop().catch(() => {});
    return explain(e);
  }
}

async function running(name: string): Promise<Sandbox | null> {
  if (!NAME.test(String(name))) return null;
  const sandbox = await Sandbox.get({ name });
  return sandbox.status === "running" ? sandbox : null;
}

/** A new terminal into a lab that is still running, for example after a page refresh. */
export async function reopenLab(name: string, endsAt: number): Promise<AiResult<LabSession>> {
  const blocked = await ownerOnly();
  if (blocked) return blocked;
  try {
    const sandbox = await running(name);
    return sandbox ? { data: await terminal(sandbox, Number(endsAt)) } : GONE;
  } catch (e) {
    return explain(e);
  }
}

/** One true or false per task, read from the machine itself. */
export async function checkLab(labId: string, name: string): Promise<AiResult<boolean[]>> {
  const lab = labById(String(labId));
  if (!lab) return { error: "Ийм lab алга." };
  const blocked = await ownerOnly();
  if (blocked) return blocked;
  try {
    const sandbox = await running(name);
    if (!sandbox) return GONE;
    const res = await sandbox.runCommand("bash", ["-c", checkScript(lab.id)]);
    const out = (await res.stdout()).trim();
    if (!/^[01]+$/.test(out) || out.length !== lab.tasks.length) throw new Error(`check printed: ${out}`);
    return { data: [...out].map((x) => x === "1") };
  } catch (e) {
    return explain(e);
  }
}

export async function stopLab(name: string): Promise<void> {
  if (await ownerOnly()) return;
  try {
    await (await running(name))?.stop();
  } catch {
    // It stops by itself when its time is up.
  }
}
