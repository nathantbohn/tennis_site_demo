"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { PriceItem, ScheduleEntry } from "@/data/types";
import { AdminPreviewProvider, useAdminPreview } from "@/lib/admin-preview/store";
import type { AdminApplication } from "@/lib/admin-preview/types";
import { ArrowIcon } from "@/components/Icons";
import logo from "@/public/logo.png";

const TABS = [
  { href: "/admin-preview/schedule", label: "Schedule" },
  { href: "/admin-preview/pricing", label: "Pricing" },
  { href: "/admin-preview/applications", label: "Applications" },
] as const;

const onDarkButtonClass =
  "inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-base font-semibold ring-1 ring-inset ring-white/40 transition-colors hover:bg-white/10 active:bg-white/15";

/** The admin's own top bar: whose admin this is, and the way out to the public site. */
function AdminHeader({ clubName }: { clubName: string }) {
  return (
    <header className="on-dark bg-slate-900 text-white">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <p className="flex min-w-0 items-center gap-2.5">
          <Image src={logo} alt="" sizes="40px" className="h-10 w-10 shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-lg font-semibold">{clubName}</span>
            <span className="block text-base text-cream-100/85">Site admin</span>
          </span>
        </p>
        <Link href="/" className={onDarkButtonClass}>
          View site
        </Link>
      </div>
    </header>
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
    <div className="bg-lime-300 px-4 text-ink">
      <div className="mx-auto flex min-h-11 w-full max-w-2xl flex-wrap items-center justify-between gap-x-4 sm:px-2">
        <p role="status" className="py-2 text-base font-semibold leading-snug">
          Preview only. Edits stay in this tab.
        </p>
        {hasEdits ? (
          <button
            type="button"
            onClick={discardEdits}
            className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-ink/50 underline-offset-4 hover:decoration-ink"
          >
            Discard edits
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** The three screens. Sticks to the top so a long list never hides the way to the others. */
function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin preview sections" className="sticky top-0 z-30 border-b border-slate-500/20 bg-white">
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
 * Confirms the latest change. A save links to where it shows on the public
 * site; a removal offers Undo. It stays until the next change, a tap on its
 * close button, or leaving the admin: nothing here disappears on a timer.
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
          {saved.undo ? (
            <button type="button" onClick={saved.undo} className={onDarkButtonClass}>
              Undo
            </button>
          ) : null}
          {saved.href ? (
            <Link
              href={saved.href}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-lime-500 px-4 text-base font-semibold text-ink hover:bg-lime-600"
            >
              See it on the site
              <ArrowIcon />
            </Link>
          ) : null}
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
 * The frame for everything under /admin-preview: the state provider (see
 * lib/admin-preview/store.tsx), the admin's own top bar, the "not connected"
 * banner, the tabs between the three screens and the saved confirmation.
 * The public header and footer are not here: those belong to the public
 * pages' layout (app/(site)/layout.tsx), so this reads as a separate place.
 */
export function AdminPreviewShell({
  children,
  clubName,
  initialSchedule,
  initialPricing,
  initialApplications,
}: {
  children: ReactNode;
  clubName: string;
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
      <div className="flex flex-1 flex-col bg-sage-100">
        <AdminHeader clubName={clubName} />
        <PreviewBanner />
        <AdminTabs />
        {/* Room at the bottom so the saved confirmation never sits on the last row. */}
        <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-28 pt-6 sm:px-6">
          {children}
        </main>
        <SavedToast />
      </div>
    </AdminPreviewProvider>
  );
}
