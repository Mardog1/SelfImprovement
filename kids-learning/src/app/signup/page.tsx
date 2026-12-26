import SignupForm from "@/components/SignupForm";

/** An invitation link carries the family's code: /signup?code=123456789012 */
export default async function Signup({ searchParams }: PageProps<"/signup">) {
  const { code } = await searchParams;
  return <SignupForm invite={typeof code === "string" && /^\d{12}$/.test(code) ? code : undefined} />;
}
