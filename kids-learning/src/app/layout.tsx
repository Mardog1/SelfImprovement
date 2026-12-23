import type { Metadata } from "next";
import { Nunito, Rubik } from "next/font/google";
import "./globals.css";

// "cyrillic-ext" holds the Mongolian letters Ө and Ү; without it they fall back to another font.
// Not every font that lists it really has them (Unbounded and Sofia Sans do not), so check before changing.
const nunito = Nunito({ variable: "--font-body", subsets: ["latin", "cyrillic", "cyrillic-ext"] });
const rubik = Rubik({ variable: "--font-display", subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["700", "800"] });

export const metadata: Metadata = {
  title: "Тоглоод сурцгаая",
  description: "1–2-р ангийн хүүхдэд зориулсан тоглоомон сургалт",
  // A family site: keep it out of search engines.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${nunito.variable} ${rubik.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
