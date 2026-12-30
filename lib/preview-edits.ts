/**
 * Edits made in /admin-preview.
 *
 * Phase 1 has no database, so an edit cannot really change the site. To let
 * the owner see what editing will feel like, the admin preview keeps its
 * schedule and pricing edits in this browser tab (sessionStorage), and the
 * components in components/preview lay them over the site's own data on the
 * public pages. Nobody else sees them, nothing is sent anywhere, and closing
 * the tab or pressing "Discard edits" throws them away.
 *
 * Each saved list remembers the version (a fingerprint, see
 * lib/content.ts#getContentVersions) of the data it was edited from. When
 * the site's data changes, for example after a deploy, older edits no longer
 * match and are ignored instead of bringing stale rows back.
 *
 * Phase 2 deletes this file: the real admin writes to the database and the
 * pages read it on the server.
 */
import type { PriceItem, ScheduleEntry } from "@/data/types";

export type ContentVersions = { schedule: string; pricing: string };

type Edited<Row> = { version: string; rows: Row[] };

export type PreviewEdits = {
  schedule?: Edited<ScheduleEntry>;
  pricing?: Edited<PriceItem>;
};

const STORAGE_KEY = "admin-preview-edits-v1";
const NONE: PreviewEdits = {};

// `undefined` until the first read in the browser. After that this is the
// copy of record; sessionStorage only carries it across reloads.
let current: PreviewEdits | undefined;
const listeners = new Set<() => void>();

function isEdited(value: unknown): value is Edited<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Edited<unknown>).version === "string" &&
    Array.isArray((value as Edited<unknown>).rows)
  );
}

function read(): PreviewEdits {
  if (current !== undefined) return current;
  current = NONE;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (typeof parsed === "object" && parsed !== null) {
      const { schedule, pricing } = parsed as Record<string, unknown>;
      current = {
        ...(isEdited(schedule) ? { schedule: schedule as Edited<ScheduleEntry> } : {}),
        ...(isEdited(pricing) ? { pricing: pricing as Edited<PriceItem> } : {}),
      };
    }
  } catch {
    // Storage is blocked or holds something unreadable: start with no edits.
  }
  return current;
}

function write(next: PreviewEdits): void {
  current = next;
  try {
    if (next.schedule || next.pricing) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage is blocked: the edits still hold until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

/** The three functions React's useSyncExternalStore wants. */
export const previewEditsStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: read,
  /** On the server, and while the browser hydrates, there are no edits. */
  getServerSnapshot: (): PreviewEdits => NONE,
};

/** Saves the edited schedule. `null` drops the schedule edits and leaves the price edits alone. */
export function saveScheduleEdits(version: string, rows: ScheduleEntry[] | null): void {
  const { pricing } = read();
  write({ ...(pricing ? { pricing } : {}), ...(rows ? { schedule: { version, rows } } : {}) });
}

/** Saves the edited price list. `null` drops the price edits and leaves the schedule edits alone. */
export function savePricingEdits(version: string, rows: PriceItem[] | null): void {
  const { schedule } = read();
  write({ ...(schedule ? { schedule } : {}), ...(rows ? { pricing: { version, rows } } : {}) });
}

export function clearPreviewEdits(): void {
  write(NONE);
}
