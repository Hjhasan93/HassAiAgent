import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

// Self-hosted variable fonts (from @fontsource-variable): no network calls at build
// time, which keeps CI deterministic, and no third-party font requests for visitors.
const mulish = localFont({
  src: "../../node_modules/@fontsource-variable/mulish/files/mulish-latin-wght-normal.woff2",
  weight: "200 1000",
  variable: "--font-mulish",
  display: "swap",
});
const instrument = localFont({
  src: "../../node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-instrument",
  display: "swap",
});
const sourceCode = localFont({
  src: "../../node_modules/@fontsource-variable/source-code-pro/files/source-code-pro-latin-wght-normal.woff2",
  weight: "200 900",
  variable: "--font-source-code",
  display: "swap",
});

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
