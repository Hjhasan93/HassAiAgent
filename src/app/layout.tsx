import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Mulish, Source_Code_Pro } from "next/font/google";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const mulish = Mulish({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-mulish", display: "swap" });
const instrument = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument",
  display: "swap",
});
const sourceCode = Source_Code_Pro({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-source-code", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: "Kestrel AI — Production AI Engineering Agency", template: "%s · Kestrel AI" },
  description:
    "Kestrel AI architects, fine-tunes and deploys production agents and enterprise RAG pipelines with evaluation harnesses built in from day one.",
  openGraph: { type: "website", siteName: "Kestrel AI" },
};

export const viewport: Viewport = { themeColor: "#070B14", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${mulish.variable} ${instrument.variable} ${sourceCode.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Icon font: next/font can't load ligature icon fonts. display=block avoids flashing raw ligature text;
            this is the App Router root layout, so it loads on every page. */}
        {/* eslint-disable-next-line @next/next/google-font-display, @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,300..500,0..1,0&display=block"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
