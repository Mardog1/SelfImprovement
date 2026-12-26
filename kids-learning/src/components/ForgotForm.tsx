"use client";
import Link from "next/link";
import { useActionState } from "react";
import { emailResetLink } from "@/app/account-actions";

export default function ForgotForm() {
  const [state, action, pending] = useActionState(emailResetLink, null);
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-6">
      <form action={action} className="card space-y-4">
        <h1 className="text-2xl font-extrabold">Нууц үгээ мартсан уу?</h1>
        {state?.ok ? <p role="status">{state.ok}</p> : (
          <>
            <p>Бүртгүүлсэн имэйлээ бичнэ үү. Шинэ нууц үг тавих линк явуулна.</p>
            <input className="input" name="email" type="email" placeholder="Имэйл" aria-label="Имэйл" autoComplete="email" required />
            {state?.error && <p role="alert" className="text-rose-600">{state.error}</p>}
            <button className="btn w-full" disabled={pending}>Линк авах</button>
          </>
        )}
        <p className="text-center text-sm"><Link className="font-bold text-sky-600" href="/login">Нэвтрэх хуудас руу буцах</Link></p>
      </form>
    </main>
  );
}
