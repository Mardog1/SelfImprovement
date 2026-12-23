"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/actions";

export default function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-6">
      <form action={action} className="card space-y-4">
        <h1 className="text-2xl font-extrabold">Эцэг эхийн нэвтрэх</h1>
        {next && <input type="hidden" name="next" value={next} />}
        <input className="input" name="email" type="email" placeholder="Имэйл" required />
        <input className="input" name="password" type="password" placeholder="Нууц үг" required />
        {state?.error && <p className="text-rose-600">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>Нэвтрэх</button>
        <p className="text-center text-sm">Бүртгэлгүй юу? <Link className="font-bold text-sky-600" href="/signup">Бүртгүүлэх</Link></p>
      </form>
    </main>
  );
}
