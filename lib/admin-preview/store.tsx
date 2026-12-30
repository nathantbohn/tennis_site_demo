"use client";

/**
 * State for /admin-preview. There is no database and no API call: this is a
 * UI preview of the Phase 2 admin, not the real thing.
 *
 * Schedule and pricing start from the site's own data (handed down by the
 * server layout) so editing them here previews editing the actual content
 * shape. Edits to them are kept in this browser tab by lib/preview-edits.ts,
 * which is also what lets the public pages show them: this provider holds no
 * copy of its own, it reads and writes that store. Closing the tab, or
 * "Discard edits", goes back to the site's data.
 *
 * Applications have no real data to start from (Phase 1 never stores a
 * submitted application, see lib/applications.ts), so
 * lib/admin-preview/mockData.ts invents a plausible set, which the server
 * layout dates and passes in. Their status changes live in memory only and
 * reset on reload.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { PriceItem, PricingCategory, ScheduleEntry } from "@/data/types";
import type { AdminApplication, ApplicationStatus } from "@/lib/admin-preview/types";
import { clearPreviewEdits, savePricingEdits, saveScheduleEdits } from "@/lib/preview-edits";
import { useEditedPricing, useEditedSchedule, usePreviewVersions } from "@/lib/preview-edits-context";

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

/**
 * Confirmation of the latest change. A save or an add says where to see it
 * on the public site; a removal offers to undo it instead.
 */
export type SavedNotice = {
  /** New on every change, so the same message twice is still announced. */
  id: number;
  message: string;
  /** Where the change shows on the public site. */
  href?: string;
  /** Puts back what the change removed. */
  undo?: () => void;
};

type AdminPreviewContextValue = {
  schedule: ScheduleEntry[];
  addScheduleEntry: (entry: Omit<ScheduleEntry, "id">) => void;
  updateScheduleEntry: (id: string, entry: Omit<ScheduleEntry, "id">) => void;
  deleteScheduleEntry: (id: string) => void;

  pricing: PriceItem[];
  addPriceItem: (item: Omit<PriceItem, "id">) => void;
  updatePriceItem: (id: string, item: Omit<PriceItem, "id">) => void;
  deletePriceItem: (id: string) => void;

  applications: AdminApplication[];
  setApplicationStatus: (id: string, status: ApplicationStatus) => void;

  /** True while this tab holds schedule or pricing edits. */
  hasEdits: boolean;
  /** Throws the edits away: the admin and the public pages go back to the site's data. */
  discardEdits: () => void;

  saved: SavedNotice | null;
  dismissSaved: () => void;
};

const AdminPreviewContext = createContext<AdminPreviewContextValue | null>(null);

/** One session on the public schedule page (see LiveSchedule in components/preview/live.tsx). */
function sessionHref(id: string): string {
  return `/schedule#session-${encodeURIComponent(id)}`;
}

/** Where a price change shows: membership rates are on Services, the rest on Home. */
function pricingHref(category: PricingCategory): string {
  return category === "membership" ? "/services#membership" : "/#pricing";
}

export function AdminPreviewProvider({
  children,
  initialSchedule,
  initialPricing,
  initialApplications,
}: {
  children: ReactNode;
  initialSchedule: ScheduleEntry[];
  initialPricing: PriceItem[];
  initialApplications: AdminApplication[];
}) {
  const versions = usePreviewVersions();
  const editedSchedule = useEditedSchedule();
  const editedPricing = useEditedPricing();
  const schedule = editedSchedule ?? initialSchedule;
  const pricing = editedPricing ?? initialPricing;

  const [applications, setApplications] = useState<AdminApplication[]>(() =>
    initialApplications.map((application) => ({ ...application })),
  );
  const [saved, setSaved] = useState<SavedNotice | null>(null);

  const announce = useCallback((message: string, action: Pick<SavedNotice, "href" | "undo">) => {
    setSaved((previous) => ({ id: (previous?.id ?? 0) + 1, message, ...action }));
  }, []);
  const dismissSaved = useCallback(() => setSaved(null), []);
  const discardEdits = useCallback(() => {
    clearPreviewEdits();
    setSaved(null);
  }, []);

  const value = useMemo<AdminPreviewContextValue>(() => {
    const commitSchedule = (rows: ScheduleEntry[], message: string, href: string) => {
      saveScheduleEdits(versions.schedule, rows);
      announce(message, { href });
    };
    const commitPricing = (rows: PriceItem[], message: string, category: PricingCategory) => {
      savePricingEdits(versions.pricing, rows);
      announce(message, { href: pricingHref(category) });
    };
    return {
      schedule,
      addScheduleEntry: (entry) => {
        const id = makeId("schedule");
        commitSchedule([...schedule, { ...entry, id }], "Added.", sessionHref(id));
      },
      updateScheduleEntry: (id, entry) =>
        commitSchedule(
          // Keep whatever the form does not edit; a cleared field arrives as undefined and wins.
          schedule.map((row) => (row.id === id ? { ...row, ...entry, id } : row)),
          "Saved.",
          sessionHref(id),
        ),
      deleteScheduleEntry: (id) => {
        const row = schedule.find((candidate) => candidate.id === id);
        if (!row) return;
        // What the tab held before: its edited list, or null for "no edits yet".
        const before = editedSchedule;
        saveScheduleEdits(
          versions.schedule,
          schedule.filter((candidate) => candidate.id !== id),
        );
        announce("Removed.", {
          undo: () => {
            saveScheduleEdits(versions.schedule, before);
            announce("Put back.", { href: sessionHref(id) });
          },
        });
      },

      pricing,
      addPriceItem: (item) =>
        commitPricing([...pricing, { ...item, id: makeId("price") }], "Added.", item.category),
      updatePriceItem: (id, item) =>
        commitPricing(
          // Keep whatever the form does not edit (a pass's detail lines, for one).
          pricing.map((row) => (row.id === id ? { ...row, ...item, id } : row)),
          "Saved.",
          item.category,
        ),
      deletePriceItem: (id) => {
        const row = pricing.find((candidate) => candidate.id === id);
        if (!row) return;
        const before = editedPricing;
        savePricingEdits(
          versions.pricing,
          pricing.filter((candidate) => candidate.id !== id),
        );
        announce("Removed.", {
          undo: () => {
            savePricingEdits(versions.pricing, before);
            announce("Put back.", { href: pricingHref(row.category) });
          },
        });
      },

      applications,
      setApplicationStatus: (id, status) =>
        setApplications((rows) => rows.map((row) => (row.id === id ? { ...row, status } : row))),

      hasEdits: editedSchedule !== null || editedPricing !== null,
      discardEdits,

      saved,
      dismissSaved,
    };
  }, [
    schedule,
    pricing,
    applications,
    editedSchedule,
    editedPricing,
    versions,
    saved,
    announce,
    dismissSaved,
    discardEdits,
  ]);

  return <AdminPreviewContext.Provider value={value}>{children}</AdminPreviewContext.Provider>;
}

export function useAdminPreview(): AdminPreviewContextValue {
  const ctx = useContext(AdminPreviewContext);
  if (!ctx) {
    throw new Error("useAdminPreview must be used inside <AdminPreviewProvider>");
  }
  return ctx;
}
