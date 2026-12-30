"use client";

/**
 * React access to the admin preview's edits (lib/preview-edits.ts), for the
 * admin preview itself and for the public components that show them
 * (components/preview). The root layout mounts the provider once with the
 * versions of the site's own schedule and pricing; edits made against any
 * other version are ignored.
 */
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import type { PriceItem, ScheduleEntry } from "@/data/types";
import { previewEditsStore, type ContentVersions, type PreviewEdits } from "@/lib/preview-edits";

const VersionsContext = createContext<ContentVersions | null>(null);

export function PreviewEditsProvider({
  versions,
  children,
}: {
  versions: ContentVersions;
  children: ReactNode;
}) {
  return <VersionsContext.Provider value={versions}>{children}</VersionsContext.Provider>;
}

export function usePreviewVersions(): ContentVersions {
  const versions = useContext(VersionsContext);
  if (!versions) throw new Error("usePreviewVersions must be used inside <PreviewEditsProvider>");
  return versions;
}

function useEdits(): PreviewEdits {
  return useSyncExternalStore(
    previewEditsStore.subscribe,
    previewEditsStore.getSnapshot,
    previewEditsStore.getServerSnapshot,
  );
}

/** This tab's edited schedule, or null when the schedule has not been edited. */
export function useEditedSchedule(): ScheduleEntry[] | null {
  const versions = usePreviewVersions();
  const { schedule } = useEdits();
  return schedule && schedule.version === versions.schedule ? schedule.rows : null;
}

/** This tab's edited price list (the whole list), or null when prices have not been edited. */
export function useEditedPricing(): PriceItem[] | null {
  const versions = usePreviewVersions();
  const { pricing } = useEdits();
  return pricing && pricing.version === versions.pricing ? pricing.rows : null;
}
