"use client";
import { setGuestGrade } from "@/lib/guest";
import Mascot from "./Mascot";
import { Pic } from "./Rich";

/** A guest's first page: which grade's lessons to show. */
export default function GuestGrade() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-7 pt-10 text-center">
      <div className="flex items-end justify-center gap-3"><Mascot mood="happy" size={110} /><h1 className="mb-6 rounded-3xl rounded-bl-sm bg-white px-6 py-4 text-2xl font-extrabold shadow-lg sm:text-3xl">Чи хэддүгээр ангид вэ?</h1></div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        {([[1, "🐣", "from-[#7fd6f7] to-[#2f9fe0]"], [2, "🚀", "from-[#ffb072] to-[#fb7526]"]] as const).map(([g, e, look]) => (
          <button key={g} type="button" onClick={() => setGuestGrade(g)} className={`flex flex-col items-center gap-3 rounded-[36px] bg-gradient-to-br p-5 text-white shadow-lg transition active:translate-y-1 ${look}`}>
            <Pic e={e} size={104} />
            <span className="display whitespace-nowrap text-2xl font-extrabold sm:text-3xl">{g}-р анги</span>
          </button>
        ))}
      </div>
    </div>
  );
}
