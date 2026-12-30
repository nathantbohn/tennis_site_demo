"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearPreviewEdits } from "@/lib/preview-edits";
import { useEditedPricing, useEditedSchedule } from "@/lib/preview-edits-context";

const actionClass =
  "inline-flex min-h-11 items-center justify-center rounded-full px-4 text-base font-semibold ring-1 ring-inset ring-white/40 transition-colors hover:bg-white/10 active:bg-white/15";

/**
 * Shown on the public pages while this tab holds admin preview edits, so it
 * is always clear that what is on screen is a preview only this tab can see,
 * and there is a way back to the admin and a way to discard the edits. The
 * admin preview has its own banner, so this stays out of it.
 */
export function PreviewEditsNotice() {
  const pathname = usePathname();
  const schedule = useEditedSchedule();
  const pricing = useEditedPricing();
  if (pathname.startsWith("/admin-preview") || (!schedule && !pricing)) return null;
  const adminHref = schedule ? "/admin-preview/schedule" : "/admin-preview/pricing";
  return (
    <div role="status" className="on-dark bg-slate-900 text-cream-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
        <p className="text-base leading-snug">
          <span className="font-semibold">Preview.</span> You are seeing your edits from the admin. Only this
          tab shows them.
        </p>
        <div className="flex shrink-0 gap-2">
          <Link href={adminHref} className={actionClass}>
            Back to admin
          </Link>
          <button type="button" onClick={clearPreviewEdits} className={actionClass}>
            Discard edits
          </button>
        </div>
      </div>
    </div>
  );
}
