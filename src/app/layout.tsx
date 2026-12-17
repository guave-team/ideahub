import type { Metadata } from "next";
import Image from "next/image";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { ClickSpark } from "@/components/click-spark";
import { OfflineBanner } from "@/components/offline-banner";
import { SiteHeader } from "@/components/site-header";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Bold, characterful font for titles (body text stays in Geist for easy reading)
const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false, // rarely used (code text), so it never competes with the main fonts
});

export const metadata: Metadata = {
  metadataBase: siteUrl, // turns relative links (images, canonical) into full addresses
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`, // a page titled "Linux Workshop" becomes "Linux Workshop · IdeaHub"
  },
  description: SITE_DESCRIPTION,
  // Link previews (Open Graph is the standard used by WhatsApp, Facebook, LinkedIn, Discord…)
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        <OfflineBanner />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t bg-muted/40 py-8">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-4 text-center text-sm text-muted-foreground sm:flex-row sm:justify-between sm:text-left">
            <div className="flex items-center gap-3">
              <Image src="/brand/cscc-logo.png" alt="CSCC logo" width={40} height={42} />
              <p>
                <span className="font-display font-bold text-foreground">IdeaHub</span> · made by and for the CSCC club
              </p>
            </div>
            <p>Propose · Vote · Build</p>
          </div>
        </footer>
        <ClickSpark />
      </body>
    </html>
  );
}
