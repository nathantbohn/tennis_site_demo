import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminPreviewShell } from "@/components/admin-preview/AdminPreviewShell";
import { getMockApplications } from "@/lib/admin-preview/mockData";
import { sampleShiftDays } from "@/lib/sample-dates";

/**
 * A UI-only preview of the Phase 2 admin (schedule, pricing, tournament
 * applications) — see CLAUDE.md's Phase 2 section. No auth, no database:
 * everything lives in client state via AdminPreviewShell and resets on
 * reload. Not linked from the public nav (lib/nav.ts); kept out of the
 * sitemap and disallowed in robots.txt, and every page here is noindexed
 * as a second layer, since none of that actually prevents someone with
 * the URL from opening it.
 */
export const metadata: Metadata = {
  title: { template: "%s · Admin preview", default: "Admin preview" },
  robots: { index: false, follow: false },
};

// The sample applications carry dates that roll forward with the calendar
// (see lib/sample-dates.ts). They are worked out here, on the server, and
// handed down, so the first render in the browser matches the server's.
// Re-render at most hourly so those dates do not freeze at build time.
export const revalidate = 3600;

export default function AdminPreviewLayout({ children }: { children: ReactNode }) {
  const applications = getMockApplications(sampleShiftDays());
  return <AdminPreviewShell initialApplications={applications}>{children}</AdminPreviewShell>;
}
