"use client";
import { useState, useTransition } from "react";
import { makeResetLink } from "@/app/account-actions";

/** Admin page: a link for a parent who forgot their password. */
export default function ResetLink({ parentId }: { parentId: string }) {
  const [said, setSaid] = useState<{ url?: string; error?: string }>({});
  const [busy, start] = useTransition();
  const make = () => start(async () => {
    const r = await makeResetLink(parentId);
    setSaid("path" in r ? { url: location.origin + r.path } : { error: r.error });
  });
  if (said.url) return (
    <div className="space-y-1 py-1">
      <input className="input text-sm" readOnly value={said.url} aria-label="Нууц үг сэргээх линк" onFocus={(e) => e.target.select()} />
      <p className="text-slate-500">Зөвхөн энэ хүнд өөрт нь явуулаарай. 24 цаг, нэг удаа ажиллана.</p>
    </div>
  );
  return (
    <>
      <button type="button" className="rounded-lg border px-3 py-1" disabled={busy} onClick={make}>Нууц үг сэргээх линк</button>
      {said.error && <p role="alert" className="text-rose-600">{said.error}</p>}
    </>
  );
}
