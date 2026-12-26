"use client";
import { useActionState } from "react";
import { resetPassword } from "@/app/account-actions";
import PasswordInput from "./PasswordInput";

export default function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword.bind(null, token), null);
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-6">
      <form action={action} className="card space-y-4">
        <h1 className="text-2xl font-extrabold">Шинэ нууц үг</h1>
        <p>Шинэ нууц үгээ хоёр удаа бичнэ үү. Дараа нь имэйлээрээ нэвтэрнэ.</p>
        <PasswordInput placeholder="Нууц үг (8+ тэмдэгт)" fresh />
        <PasswordInput name="password2" placeholder="Нууц үгээ дахин бичнэ үү" fresh />
        {state?.error && <p role="alert" className="text-rose-600">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>Хадгалах</button>
      </form>
    </main>
  );
}
