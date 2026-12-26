import LoginForm from "@/components/LoginForm";
import { mailReady } from "@/lib/mail";

export default async function Login({ searchParams }: PageProps<"/login">) {
  const { next, reset } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : undefined} reset={reset === "1"} byEmail={mailReady()} />;
}
