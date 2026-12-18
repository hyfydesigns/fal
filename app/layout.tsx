import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteUrl } from "@/lib/util";
import "./globals.css";

const atkinson = localFont({
  src: [
    { path: "./fonts/atkinson-hyperlegible-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/atkinson-hyperlegible-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-atkinson",
});
const patua = localFont({ src: "./fonts/patua-one-latin-400-normal.woff2", weight: "400", variable: "--font-patua", adjustFontFallback: "Times New Roman" });

export const metadata: Metadata = { metadataBase: new URL(siteUrl()) };
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${atkinson.variable} ${patua.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
