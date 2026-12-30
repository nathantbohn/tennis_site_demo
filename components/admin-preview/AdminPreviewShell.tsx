"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { PriceItem, ScheduleEntry } from "@/data/types";
import { AdminPreviewProvider, useAdminPreview } from "@/lib/admin-preview/store";
import type { AdminApplication } from "@/lib/admin-preview/types";
import { ArrowIcon } from "@/components/Icons";

const TABS = [
  { href: "/admin-preview/schedule", label: "Schedule" },
  { href: "/admin-preview/pricing", label: "Pricing" },
  { href: "/admin-preview/applications", label: "Applications" },
] as const;

function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin preview sections" className="border-b border-slate-500/20 bg-white">
      <ul className="mx-auto flex w-full max-w-2xl">
        {TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className="relative flex min-h-13 items-center justify-center px-2 text-center text-base font-semibold text-ink-muted transition-colors hover:text-ink aria-[current=page]:text-slate-800 after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full after:bg-lime-500 after:opacity-0 after:transition-opacity aria-[current=page]:after:opacity-100"
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Not connected to anything — no database, no auth, nothing sent anywhere.
 * Always visible on every admin-preview screen, not dismissible, so it is
 * never possible to forget this is a demo mid-walkthrough. Once something
 * has been edited it also offers the way back to the site's own data.
 */
function PreviewBanner() {
  const { hasEdits, discardEdits } = useAdminPreview();
  return (
    <div className="on-dark bg-slate-900 px-4 py-2 text-cream-100">
      <div className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-center gap-x-4">
        <p role="status" className="text-center text-base font-semibold uppercase tracking-[0.1em]">
          Preview — not connected · edits stay in this tab
        </p>
        {hasEdits ? (
          <button
            type="button"
            onClick={discardEdits}
            className="inline-flex min-h-11 items-center px-2 text-base font-semibold underline decoration-lime-300 underline-offset-4 hover:decoration-white"
          >
            Discard edits
          </button>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Confirms the latest change and links to where it shows on the public site.
 * It stays until the next change, a tap on its close button, or leaving the
 * admin: nothing here disappears on a timer.
 */
function SavedToast() {
  const { saved, dismissSaved } = useAdminPreview();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      {saved ? (
        <div
          key={saved.id}
          className="on-dark pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-2xl bg-slate-900 py-2 pl-4 pr-2 text-white shadow-lift"
        >
          <p className="min-w-0 flex-1 text-base font-medium leading-snug">{saved.message}</p>
          <Link
            href={saved.href}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-lime-500 px-4 text-base font-semibold text-ink hover:bg-lime-600"
          >
            {saved.linkLabel}
            <ArrowIcon />
          </Link>
          <button
            type="button"
            onClick={dismissSaved}
            aria-label="Dismiss"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl leading-none hover:bg-white/10"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Everything under /admin-preview shares this shell: the state provider
 * (see lib/admin-preview/store.tsx), the "not connected" banner, and the
 * tab nav between the three screens. The public site's own header and
 * footer still wrap this (Next's root layout applies to every route), so
 * this shell leans on strong, distinct styling — a dark banner and a
 * white tab bar — to read clearly as a separate admin surface rather than
 * another public page.
 */
export function AdminPreviewShell({
  children,
  initialSchedule,
  initialPricing,
  initialApplications,
}: {
  children: ReactNode;
  /** The site's own schedule and price list, read on the server (see app/admin-preview/layout.tsx). */
  initialSchedule: ScheduleEntry[];
  initialPricing: PriceItem[];
  /** The sample applications, dated on the server. */
  initialApplications: AdminApplication[];
}) {
  return (
    <AdminPreviewProvider
      initialSchedule={initialSchedule}
      initialPricing={initialPricing}
      initialApplications={initialApplications}
    >
      <div className="min-h-[60vh] bg-sage-100">
        <PreviewBanner />
        <AdminTabs />
        {/* Room at the bottom so the saved confirmation never sits on the last row. */}
        <div className="mx-auto w-full max-w-2xl px-4 pb-28 pt-6 sm:px-6">{children}</div>
        <SavedToast />
      </div>
    </AdminPreviewProvider>
  );
}
