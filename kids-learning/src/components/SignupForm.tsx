"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/app/actions";

export default function SignupForm({ needsCode }: { needsCode: boolean }) {
  const [state, action, pending] = useActionState(signUp, null);
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-6">
      <form action={action} className="card space-y-4">
        <h1 className="text-2xl font-extrabold">Эцэг эхийн бүртгэл</h1>
        <input className="input" name="name" placeholder="Таны нэр" required />
        <input className="input" name="email" type="email" placeholder="Имэйл" required />
        <input className="input" name="password" type="password" placeholder="Нууц үг (8+ тэмдэгт)" required />
        {needsCode && <input className="input" name="code" type="password" autoComplete="off" placeholder="Гэр бүлийн код" required />}
        {state?.error && <p className="text-rose-600">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>Бүртгүүлэх</button>
        <p className="text-center text-sm"><Link className="font-bold text-sky-600" href="/login">Нэвтрэх</Link></p>
      </form>
    </main>
  );
}
