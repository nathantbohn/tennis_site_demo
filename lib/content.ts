/**
 * Data access layer.
 *
 * Phase 1 reads the JSON files in /data. Phase 2 replaces the bodies of these
 * functions with Prisma queries that return the same shapes, so every page
 * already awaits them as if they were remote.
 */
import siteJson from "@/data/site.json";
import servicesJson from "@/data/services.json";
import pricingJson from "@/data/pricing.json";
import scheduleJson from "@/data/schedule.json";
import postsJson from "@/data/posts.json";
import tournamentsJson from "@/data/tournaments.json";
import {
  DAYS_OF_WEEK,
  type Post,
  type PriceItem,
  type Reviewable,
  type ScheduleEntry,
  type Service,
  type SiteInfo,
  type Tournament,
} from "@/data/types";
import { fingerprint } from "@/lib/fingerprint";
import { todayInClubTimeZone } from "@/lib/format";
import type { ContentVersions } from "@/lib/preview-edits";
import { groupScheduleByDay, sortSchedule, type ScheduleDay } from "@/lib/schedule";
import {
  sampleDatesWrittenFor,
  sampleShiftDays,
  shiftCalendarDate,
  shiftTimestamp,
} from "@/lib/sample-dates";

/**
 * Drops the `todo` review notes. Rows of these lists are handed to client
 * components, so whatever is on them ends up in the page source; the notes
 * are for whoever edits the JSON, not for visitors.
 */
function withoutNotes<Row extends Reviewable>(rows: Row[]): Row[] {
  return rows.map((row) => {
    const copy = { ...row };
    delete copy.todo;
    return copy;
  });
}

const site = siteJson as SiteInfo;
const services = servicesJson as Service[];
const pricing = withoutNotes(pricingJson as PriceItem[]);
const schedule = withoutNotes(scheduleJson as ScheduleEntry[]);
const posts = postsJson as Post[];
const tournaments = withoutNotes(tournamentsJson as Tournament[]);

validate();

export async function getSite(): Promise<SiteInfo> {
  return site;
}

export async function getServices(): Promise<Service[]> {
  return services;
}

export async function getPricing(): Promise<PriceItem[]> {
  return pricing;
}

export async function getPriceItems(ids: string[]): Promise<PriceItem[]> {
  return ids
    .map((id) => pricing.find((item) => item.id === id))
    .filter((item): item is PriceItem => Boolean(item));
}

/** Monday first, then by start time. */
export async function getSchedule(): Promise<ScheduleEntry[]> {
  return sortSchedule(schedule);
}

export type { ScheduleDay };

/** Schedule grouped by day, Monday first. Days with nothing on are omitted. */
export async function getScheduleByDay(): Promise<ScheduleDay[]> {
  return groupScheduleByDay(schedule);
}

/**
 * A fingerprint of the schedule and of the price list as the site has them.
 * The admin preview saves its edits against these (lib/preview-edits.ts), so
 * edits made before the data changed are not laid over the new data.
 */
export async function getContentVersions(): Promise<ContentVersions> {
  return { schedule: fingerprint(schedule), pricing: fingerprint(pricing) };
}

/**
 * Newest first. The posts are samples until the Instagram feed is wired in
 * (Phase 2), so their dates roll forward with the calendar: see
 * lib/sample-dates.ts.
 */
export async function getLatestPosts(limit = 3, now: Date = new Date()): Promise<Post[]> {
  const shift = sampleShiftDays(now);
  return posts
    .map((post) => ({ ...post, publishedAt: shiftTimestamp(post.publishedAt, shift) }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

/**
 * Every tournament, soonest first, open or closed. The sample events' dates
 * roll forward with the calendar (see lib/sample-dates.ts); real ones will
 * come back exactly as stored.
 */
export async function getTournaments(now: Date = new Date()): Promise<Tournament[]> {
  const shift = sampleShiftDays(now);
  return tournaments
    .map((t) => ({
      ...t,
      startDate: shiftCalendarDate(t.startDate, shift),
      ...(t.endDate ? { endDate: shiftCalendarDate(t.endDate, shift) } : {}),
      registrationCloses: shiftCalendarDate(t.registrationCloses, shift),
    }))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

/**
 * Tournaments still taking applications, soonest first. "Open" is derived,
 * not stored: registration stays open through the day `registrationCloses`
 * falls on, judged in the club's time zone (America/New_York). Closed events
 * are dropped here, so they never reach the tournaments list or the
 * application form's select.
 */
export async function getUpcomingTournaments(now: Date = new Date()): Promise<Tournament[]> {
  const today = todayInClubTimeZone(now);
  return (await getTournaments(now)).filter((t) => t.registrationCloses >= today);
}

/**
 * Fails the build (or the dev server) with a readable message when a JSON
 * file has been edited into a shape the pages cannot render.
 */
function validate(): void {
  const problems: string[] = [];
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  const date = /^\d{4}-\d{2}-\d{2}$/;

  if (!/^\+[1-9]\d{6,14}$/.test(site.phone)) {
    problems.push(`site.phone must be E.164 (got "${site.phone}")`);
  }
  for (const h of site.hours) {
    if (!time.test(h.open) || !time.test(h.close)) {
      problems.push(`site.hours "${h.label}" must use HH:MM times`);
    }
  }

  if (!site.hoursLabel) {
    problems.push("site.hoursLabel is required (the short answer to 'when are you open?')");
  }

  if (site.areaMap) {
    const { image, width, height, pin, labels } = site.areaMap;
    const onMap = (n: number) => Number.isFinite(n) && n >= 0 && n <= 100;
    if (!image.startsWith("/")) problems.push(`site.areaMap.image must be a path under /public (got "${image}")`);
    if (!(width > 0) || !(height > 0)) problems.push("site.areaMap needs the image's width and height");
    if (!onMap(pin.x) || !onMap(pin.y)) problems.push("site.areaMap.pin must be percentages from 0 to 100");
    for (const label of labels) {
      if (!onMap(label.x) || !onMap(label.y)) {
        problems.push(`site.areaMap label "${label.text}" must sit at percentages from 0 to 100`);
      }
    }
  }

  const pricingIds = new Set(pricing.map((p) => p.id));
  if (pricingIds.size !== pricing.length) problems.push("pricing has a duplicate id");
  for (const s of services) {
    for (const id of s.pricingIds) {
      if (!pricingIds.has(id)) {
        problems.push(`service "${s.id}" points at unknown pricing id "${id}"`);
      }
    }
    if (s.options?.some((o) => !o.name.trim() || !o.detail.trim())) {
      problems.push(`service "${s.id}" has an option without a name or a detail`);
    }
    if (s.description.length === 0 && !s.options?.length && s.includes.length === 0) {
      problems.push(`service "${s.id}" has nothing to say: give it a description, options or includes`);
    }
  }

  const scheduleIds = new Set<string>();
  for (const e of schedule) {
    if (!DAYS_OF_WEEK.includes(e.day)) {
      problems.push(`schedule "${e.id}" has unknown day "${e.day}"`);
    }
    if (!time.test(e.start)) {
      problems.push(`schedule "${e.id}" needs an HH:MM start time`);
    }
    if (e.end !== undefined && (!time.test(e.end) || e.start >= e.end)) {
      problems.push(`schedule "${e.id}" needs its HH:MM end time after its start`);
    }
    if (scheduleIds.has(e.id)) problems.push(`duplicate schedule id "${e.id}"`);
    scheduleIds.add(e.id);
  }

  for (const p of posts) {
    if (Number.isNaN(Date.parse(p.publishedAt))) {
      problems.push(`post "${p.id}" has an unparseable publishedAt`);
    }
  }

  for (const t of tournaments) {
    for (const [field, value] of [
      ["startDate", t.startDate],
      ["endDate", t.endDate ?? t.startDate],
      ["registrationCloses", t.registrationCloses],
    ] as const) {
      if (!date.test(value)) {
        problems.push(`tournament "${t.id}" ${field} must be YYYY-MM-DD`);
      }
    }
    if (t.divisions.length === 0) {
      problems.push(`tournament "${t.id}" needs at least one division`);
    }
  }

  if (sampleDatesWrittenFor !== undefined && !date.test(sampleDatesWrittenFor)) {
    problems.push(`demo.sampleDatesWrittenFor must be YYYY-MM-DD (got "${sampleDatesWrittenFor}")`);
  }

  if (problems.length > 0) {
    throw new Error(`Invalid content in /data:\n- ${problems.join("\n- ")}`);
  }
}
