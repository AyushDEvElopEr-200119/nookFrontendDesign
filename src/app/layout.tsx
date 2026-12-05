import type { Metadata, Viewport } from "next";
import { Noto_Naskh_Arabic, Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const arabic = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["500"], variable: "--font-arabic-src" });

export const metadata: Metadata = {
  title: "Nook | Compare hotel prices, no hidden fees, real deals",
  description:
    "Search hundreds of booking sites at once and find the best price for your next stay.",
};

export const viewport: Viewport = { themeColor: "#0b4b41" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
