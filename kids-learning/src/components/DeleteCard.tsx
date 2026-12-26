"use client";
import { useActionState } from "react";
import { deleteAccount, deleteChild } from "@/app/account-actions";
import PasswordInput from "./PasswordInput";

const RED = "rounded-xl border-2 border-rose-600 px-4 py-2 font-bold text-rose-600 disabled:opacity-60";

/** Parent corner: delete one child and everything the site keeps about them. */
export function DeleteChild({ childId, name }: { childId: string; name: string }) {
  const [state, action, pending] = useActionState(deleteChild.bind(null, childId), null);
  return (
    <details className="card">
      <summary className="cursor-pointer font-bold text-soft">Хүүхдийн мэдээллийг устгах</summary>
      <form action={action} className="mt-4 space-y-3">
        <p>Нэр, анги, бүх дүн, од бүрмөсөн устана. Буцаах боломжгүй. Батлахын тулд <b>{name}</b> гэж бичнэ үү.</p>
        <input className="input" name="name" autoComplete="off" placeholder="Хүүхдийн нэр" aria-label="Хүүхдийн нэрийг бичиж батлах" required />
        {state?.error && <p role="alert" className="text-rose-600">{state.error}</p>}
        <button className={RED} disabled={pending}>Бүрмөсөн устгах</button>
      </form>
    </details>
  );
}

/** Parent corner: delete the account. What goes with it depends on whether another parent stays. */
export function DeleteAccount({ lastParent }: { lastParent: boolean }) {
  const [state, action, pending] = useActionState(deleteAccount, null);
  return (
    <details className="card">
      <summary className="cursor-pointer font-bold text-soft">Бүртгэлээ устгах</summary>
      <form action={action} className="mt-4 space-y-3">
        <p>{lastParent ? "Таны бүртгэл, бүх хүүхэд, тэдний дүн, од бүрмөсөн устана." : "Зөвхөн таны бүртгэл устана. Хүүхдүүд, дүн нь гэр бүлийн нөгөө эцэг эхэд үлдэнэ."} Буцаах боломжгүй. Батлахын тулд нууц үгээ бичнэ үү.</p>
        <PasswordInput placeholder="Нууц үг" />
        {state?.error && <p role="alert" className="text-rose-600">{state.error}</p>}
        <button className={RED} disabled={pending}>Бүрмөсөн устгах</button>
      </form>
    </details>
  );
}
