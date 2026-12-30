import type { ReactNode } from "react";
import { SiteFrame } from "@/components/SiteFrame";

/**
 * Layout for the public pages. The folder name is a route group: it gives
 * these pages the site's header and footer without adding anything to their
 * URLs, and leaves /admin-preview free to have a frame of its own.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteFrame>{children}</SiteFrame>;
}
