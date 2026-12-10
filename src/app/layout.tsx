import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { brand, siteUrl } from "@/site.config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: brand.name, template: `%s | ${brand.name}` },
  description: brand.description,
  // No root canonical/url: they would be inherited by every page. Each page
  // sets its own (posts do in blog/[slug]/page.tsx). Upgrade twitter.card to
  // summary_large_image when the OG image ships (M6 slice 6).
  // RSS autodiscovery only; no `canonical` here (see comment above).
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/rss.xml", title: `${brand.name} RSS` }],
    },
  },
  openGraph: {
    type: "website",
    siteName: brand.name,
  },
  twitter: {
    card: "summary",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
