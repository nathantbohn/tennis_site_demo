/**
 * Ordering and grouping for the weekly schedule. Pure functions, so the
 * server (lib/content.ts) and the browser (the preview overlay in
 * components/preview) arrange rows the same way.
 */
import { DAYS_OF_WEEK, type DayOfWeek, type ScheduleEntry } from "@/data/types";

export type ScheduleDay = { day: DayOfWeek; entries: ScheduleEntry[] };

/** Monday first, then by start time. Returns a new array. */
export function sortSchedule(entries: ScheduleEntry[]): ScheduleEntry[] {
  return [...entries].sort(
    (a, b) =>
      DAYS_OF_WEEK.indexOf(a.day) - DAYS_OF_WEEK.indexOf(b.day) ||
      a.start.localeCompare(b.start),
  );
}

/** Schedule grouped by day, Monday first. Days with nothing on are omitted. */
export function groupScheduleByDay(entries: ScheduleEntry[]): ScheduleDay[] {
  const sorted = sortSchedule(entries);
  return DAYS_OF_WEEK.map((day) => ({
    day,
    entries: sorted.filter((entry) => entry.day === day),
  })).filter((group) => group.entries.length > 0);
}
