/**
 * Rolling dates for the demo's sample content.
 *
 * The tournaments and posts in /data are placeholders until the owner's real
 * ones arrive. Dated once, they go stale: the events pass, the application
 * form empties, and "Latest from the club" stops looking recent. So while
 * data/demo.json names the Monday they were written for, every sample date is
 * moved forward by the number of whole weeks since then. Whole weeks keep a
 * Saturday event on a Saturday.
 *
 * Only lib/content.ts and the admin preview's sample applications use this.
 * Phase 2 reads real dates from the database and this file is deleted.
 */
import demoJson from "@/data/demo.json";
import type { DemoSettings } from "@/data/types";
import { todayInClubTimeZone } from "@/lib/format";

const demo = demoJson as DemoSettings;

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

/** Calendar date "YYYY-MM-DD" → noon UTC, so day arithmetic never crosses a DST edge. */
const atNoonUtc = (ymd: string) => Date.parse(`${ymd}T12:00:00Z`);

/** The Monday the samples were dated for, or undefined when dates show as written. */
export const sampleDatesWrittenFor: string | undefined = demo.sampleDatesWrittenFor;

/**
 * How many days to move the sample dates forward today: a multiple of 7,
 * and never negative. "Today" is the club's calendar date, not the server's.
 */
export function sampleShiftDays(now: Date = new Date()): number {
  if (!sampleDatesWrittenFor) return 0;
  const elapsed = atNoonUtc(todayInClubTimeZone(now)) - atNoonUtc(sampleDatesWrittenFor);
  return Math.max(0, Math.floor(elapsed / WEEK_MS)) * 7;
}

/** "2026-12-28" moved forward by `days` → "YYYY-MM-DD". */
export function shiftCalendarDate(ymd: string, days: number): string {
  if (days === 0) return ymd;
  return new Date(atNoonUtc(ymd) + days * DAY_MS).toISOString().slice(0, 10);
}

/** A UTC ISO timestamp moved forward by `days`, same time of day. */
export function shiftTimestamp(iso: string, days: number): string {
  if (days === 0) return iso;
  return new Date(Date.parse(iso) + days * DAY_MS).toISOString();
}
