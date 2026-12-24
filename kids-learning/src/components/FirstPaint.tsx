import { headers } from "next/headers";
import OpeningScreen from "@/components/OpeningScreen";

/** Opening the site by its address: sends the loading screen at once, before the content is ready. */
export default async function FirstPaint({ content }: { content: () => Promise<React.ReactNode> }) {
  const opening = (await headers()).get("sec-fetch-dest") === "document";
  return <OpeningScreen opening={opening}><Content content={content} /></OpeningScreen>;
}

const Content = ({ content }: { content: () => Promise<React.ReactNode> }) => content();
