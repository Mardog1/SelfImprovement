import SignupForm from "@/components/SignupForm";

export const dynamic = "force-dynamic";

export default function Signup() {
  return <SignupForm needsCode={Boolean(process.env.FAMILY_CODE) || process.env.NODE_ENV === "production"} />;
}
