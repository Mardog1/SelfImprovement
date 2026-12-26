"use client";
import { LESSONS, starsFor, type SubjectId } from "@/lib/curriculum";
import { useGuest } from "@/lib/guest";
import Game from "./Game";
import GuestGrade from "./GuestGrade";
import HomeButton from "./HomeButton";
import Land from "./Land";
import SubjectRoad from "./SubjectRoad";

// The guests' pages that need the grade or the scores kept in the browser.

export function GuestRoad({ id }: { id: SubjectId }) {
  const guest = useGuest();
  if (!guest) return null;
  return guest.grade ? <SubjectRoad base="/try" id={id} grade={guest.grade} best={guest.best} /> : <GuestGrade />;
}

export function GuestQuiz({ id }: { id: SubjectId }) {
  const guest = useGuest();
  if (!guest) return null;
  return guest.grade ? <Game player="guest" mode="quiz" grade={guest.grade} subject={id} /> : <GuestGrade />;
}

export function GuestLand() {
  const guest = useGuest();
  if (!guest) return null;
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex items-center gap-4"><HomeButton /><h1 className="text-2xl font-extrabold sm:text-3xl">Миний нутаг</h1></div>
      <Land childId="guest" stars={LESSONS.reduce((s, l) => s + starsFor(guest.best.get(l.id)), 0)} />
    </div>
  );
}
