"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { signIn } from "@/app/actions";
import PasswordInput from "./PasswordInput";

export default function LoginForm({ next, reset, byEmail }: { next?: string; reset?: boolean; byEmail?: boolean }) {
  const [state, action, pending] = useActionState(signIn, null);
  // React empties a form after its action. Fields held in state keep what was typed when something is wrong.
  const [email, setEmail] = useState("");
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-6">
      <form action={action} className="card space-y-4">
        <h1 className="text-2xl font-extrabold">Эцэг эхийн нэвтрэх</h1>
        {reset && <p className="text-emerald-600">Нууц үг солигдлоо. Шинэ нууц үгээрээ нэвтэрнэ үү.</p>}
        {next && <input type="hidden" name="next" value={next} />}
        <input className="input" name="email" type="email" placeholder="Имэйл" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <PasswordInput placeholder="Нууц үг" />
        {state?.error && <p className="text-rose-600">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>Нэвтрэх</button>
        {byEmail ? <p className="text-center text-sm"><Link className="font-bold text-sky-600" href="/forgot">Нууц үгээ мартсан уу?</Link></p> : (
          <details className="text-center text-sm">
            <summary className="cursor-pointer font-bold text-soft">Нууц үгээ мартсан уу?</summary>
            <p className="mt-2">Танд энэ сайтыг өгсөн хүнд бүртгүүлсэн имэйлээ хэлээрэй. Сайтын эзэн шинэ нууц үг тавих линк явуулна.</p>
          </details>
        )}
        <p className="text-center text-sm">Бүртгэлгүй юу? <Link className="font-bold text-sky-600" href="/signup">Бүртгүүлэх</Link></p>
      </form>
    </main>
  );
}
