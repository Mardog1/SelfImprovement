import { redirect } from "next/navigation";
import ForgotForm from "@/components/ForgotForm";
import { mailReady } from "@/lib/mail";

export const dynamic = "force-dynamic";

export default function Forgot() {
  if (!mailReady()) redirect("/login");
  return <ForgotForm />;
}
