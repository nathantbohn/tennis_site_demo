import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Fraunces } from "next/font/google";
import { getContentVersions, getSite } from "@/lib/content";
import { getSiteUrl, isLiveSite } from "@/lib/site-url";
import { PreviewEditsProvider } from "@/lib/preview-edits-context";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-dm-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    metadataBase: getSiteUrl(site),
    title: {
      default: `${site.name} · Tennis in ${site.address.city}, ${site.address.state}`,
      template: `%s · ${site.name}`,
    },
    description: site.description,
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      url: "/",
    },
    twitter: { card: "summary_large_image" },
    // Only the club's own domain is indexable. A demo or preview deployment
    // carries sample content under the club's name, so it says "noindex".
    robots: isLiveSite(site) ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#cee3de",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const versions = await getContentVersions();
  return (
    // data-scroll-behavior tells Next that globals.css turns on smooth
    // scrolling, so it switches it off while it moves to the top of a new
    // page. Without it a menu tap can leave the next page scrolled part-way.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${dmSans.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-slate-800 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        {/*
          The frame around the page (header, main, footer) comes from the
          route's own layout: app/(site)/layout.tsx for the public pages,
          app/admin-preview/layout.tsx for the admin preview.

          The provider is Phase 1 only: it lets the public pages show edits
          made in /admin-preview in this browser tab (lib/preview-edits.ts).
          It adds nothing for anyone who has not edited something there.
        */}
        <PreviewEditsProvider versions={versions}>{children}</PreviewEditsProvider>
      </body>
    </html>
  );
}
