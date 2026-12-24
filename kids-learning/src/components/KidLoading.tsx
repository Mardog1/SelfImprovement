import Mascot from "@/components/Mascot";

/** Shown at once after a tap, while the next page is on its way. */
export default function KidLoading() {
  return <div role="status" aria-label="Уншиж байна" className="flex justify-center pt-24"><Mascot mood="happy" size={150} className="bob" /></div>;
}
