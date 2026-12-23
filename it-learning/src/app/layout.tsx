import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import "./globals.css";

const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin", "cyrillic"], weight: ["400", "500", "700", "800"] });

export const metadata: Metadata = {
  title: "IT ур чадварын мод",
  description: "Өдөрт 1 цаг: IT-ийн суурь мэдлэгээс олон улсын гэрчилгээний түвшин хүртэл",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${rubik.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
