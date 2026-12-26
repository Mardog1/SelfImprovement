import ResetForm from "@/components/ResetForm";

/** The link the owner sends to a parent who forgot their password: /reset?t=… Opening it does not use it up. */
export default async function Reset({ searchParams }: PageProps<"/reset">) {
  const { t } = await searchParams;
  return <ResetForm token={typeof t === "string" ? t : ""} />;
}
