import Scene from "@/components/Scene";

/** The guests' part: no account and no database. Progress stays in the guest's own browser (lib/guest.ts). */
export default function TryLayout({ children }: LayoutProps<"/try">) {
  return (
    <div className="flex flex-1 flex-col">
      <Scene />
      <main className="flex-1 p-4 pb-16">{children}</main>
    </div>
  );
}
