"use client";
import Link from "next/link";
import { setGuestGrade, useGuest } from "@/lib/guest";
import AutoReadToggle from "./AutoReadToggle";
import GuestGrade from "./GuestGrade";
import HomeSections from "./HomeSections";

export default function GuestHome() {
  const guest = useGuest();
  if (!guest) return null;
  if (!guest.grade) return <GuestGrade />;
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex items-center gap-3">
        <button type="button" onClick={() => setGuestGrade(null)} aria-label={`${guest.grade}-р анги. Анги солих`} className="display h-14 rounded-full bg-white/90 px-6 text-xl font-extrabold shadow transition active:translate-y-1">{guest.grade}-р анги</button>
        <div className="ml-auto flex shrink-0 gap-3"><AutoReadToggle /></div>
      </header>
      <HomeSections base="/try" grade={guest.grade} best={guest.best} player="guest" />
      <p className="rounded-3xl bg-white/90 px-5 py-3 text-center text-sm font-bold text-soft">
        Аав, ээжид: бүртгэл хэрэггүй. Од, ахиц зөвхөн энэ төхөөрөмж дээр хадгалагдана. Алдахгүйн тулд <Link href="/signup" className="text-grape">бүртгүүлээрэй</Link>.
      </p>
    </div>
  );
}
