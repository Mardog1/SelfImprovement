"use client";
import { useState } from "react";
import { changeFamilyCode } from "@/app/actions";

/** The family's own code: the other parent registers with it and sees the same children. */
export default function InviteCard({ code }: { code?: string }) {
  const [copied, setCopied] = useState(false);
  if (!code) return null;
  const share = async () => {
    const url = `${location.origin}/signup?code=${code}`;
    if (navigator.share) return navigator.share({ title: "Тоглоод сурцгаая", text: "Манай гэр бүлд нэгдээрэй", url }).catch(() => {});
    await navigator.clipboard.writeText(url).then(() => setCopied(true), () => {});
  };
  return (
    <section className="card space-y-3">
      <h2 className="text-xl font-extrabold">Гэр бүлийн код</h2>
      <p>Нөхөр, эхнэрээ энэ кодоор урина. Бүртгүүлмэгц та хоёр ижил хүүхдүүдээ, ахицыг нь харна. Гэр бүлийн гадна хүнд бүү өгөөрэй.</p>
      <p className="display select-all text-3xl font-extrabold tracking-wider text-grape">{code.replace(/(\d{4})(?=\d)/g, "$1 ")}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={share}>{copied ? "Линк хуулагдлаа" : "Урилга илгээх"}</button>
        <form action={changeFamilyCode}><button className="rounded-xl border px-4 py-2 font-bold">Код солих</button></form>
      </div>
    </section>
  );
}
