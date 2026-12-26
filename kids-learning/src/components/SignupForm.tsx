"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { signUp } from "@/app/actions";
import { useGuest } from "@/lib/guest";
import PasswordInput from "./PasswordInput";

export default function SignupForm({ invite }: { invite?: string }) {
  const [state, action, pending] = useActionState(signUp, null);
  // React empties a form after its action. Fields held in state keep what was typed when something is wrong.
  const [email, setEmail] = useState("");
  const [code, setCode] = useState(invite ?? "");
  const played = (useGuest()?.best.size ?? 0) > 0;
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-6">
      <form action={action} className="card space-y-4">
        <h1 className="text-2xl font-extrabold">Эцэг эхийн бүртгэл</h1>
        {invite ? <p>Таныг гэр бүлд нь урьсан байна. Бүртгүүлмэгц хүүхдүүдээ харна.</p>
          : <p>Хүүхдийн тань од, ахиц хадгалагдаж, өөр утаснаас ч үргэлжилнэ.{played && " Энэ төхөөрөмж дээр цуглуулсан од ч бүртгэлд шилжинэ."}</p>}
        <input className="input" name="email" type="email" placeholder="Имэйл" aria-label="Имэйл" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <PasswordInput placeholder="Нууц үг (8+ тэмдэгт)" fresh />
        <PasswordInput name="password2" placeholder="Нууц үгээ дахин бичнэ үү" fresh />
        {invite ? <input type="hidden" name="code" value={invite} /> : (
          <details>
            <summary className="cursor-pointer text-sm font-bold text-soft">Надад гэр бүлийн код бий</summary>
            <input className="input mt-2" name="code" autoComplete="off" placeholder="Гэр бүлийн код" aria-label="Гэр бүлийн код" value={code} onChange={(e) => setCode(e.target.value)} />
          </details>
        )}
        {state?.error && <p role="alert" className="text-rose-600">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>Бүртгүүлэх</button>
        <p className="text-center text-sm"><Link className="font-bold text-sky-600" href="/privacy">Сайт юу хадгалдаг вэ?</Link></p>
        <p className="text-center text-sm">Бүртгэлтэй юу? <Link className="font-bold text-sky-600" href="/login">Нэвтрэх</Link></p>
      </form>
    </main>
  );
}
