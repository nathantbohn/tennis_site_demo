import type { ReactNode } from "react";
import { getSite } from "@/lib/content";
import { JsonLd } from "@/components/JsonLd";
import { PreviewEditsNotice } from "@/components/preview/PreviewEditsNotice";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/**
 * The public site's frame: header, main and footer. Every public page gets
 * it from app/(site)/layout.tsx, and the 404 page wraps itself in it, since
 * a not-found page only inherits the root layout. The admin preview has its
 * own frame (components/admin-preview/AdminPreviewShell.tsx).
 */
export async function SiteFrame({ children }: { children: ReactNode }) {
  const site = await getSite();
  return (
    <>
      <SiteHeader site={site} />
      {/* Phase 1 only: says so when the page is showing admin preview edits. */}
      <PreviewEditsNotice />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter site={site} />
      <JsonLd site={site} />
    </>
  );
}
