import type { ReactNode } from "react";

/**
 * Shown under the heading of a section that is still placeholder content, so
 * nobody mistakes the demo for real club information. Today that is only the
 * tournaments page: the schedule, rates and services come from the club's
 * current site. Delete the usage once the owner's real events are in /data.
 */
export function SampleNote({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-base text-ink-muted">{children}</p>;
}
