"use client";

/**
 * "Live" twins of the components that show the schedule and the prices.
 *
 * Each one takes the site's own data from the server, exactly as its plain
 * twin does, and renders that twin. The one difference: when this browser
 * tab holds edits made in /admin-preview (lib/preview-edits.ts), it renders
 * those instead, so an edit in the admin preview shows up on the public
 * pages. Visitors who never open the admin preview get the same HTML as
 * before.
 *
 * Phase 2: the real admin writes to the database and pages read it on the
 * server, so each <LiveX> goes back to its plain <X> and this file goes.
 */
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import type { PriceItem, ScheduleEntry } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { membershipTable } from "@/lib/pricing";
import { HomePricing, type HomePricingClub } from "@/components/HomePricing";
import { MembershipTable } from "@/components/MembershipTable";
import { ScheduleBoard } from "@/components/ScheduleTable";
import { ServicePrices } from "@/components/ServicePrices";
import { useEditedPricing, useEditedSchedule } from "@/lib/preview-edits-context";

function sameSession(a: ScheduleEntry, b: ScheduleEntry): boolean {
  return (
    a.day === b.day &&
    a.start === b.start &&
    (a.end ?? "") === (b.end ?? "") &&
    a.activity === b.activity &&
    (a.court ?? "") === (b.court ?? "") &&
    a.kind === b.kind &&
    (a.notes ?? "") === (b.notes ?? "")
  );
}

/**
 * The weekly schedule (jump links, legend and a section per day). With
 * preview edits it also marks the rows that were added or changed, and a
 * link ending in #session-<id> (the admin's "See it on the site") is brought
 * to the middle of the screen, since each row exists once per layout and so
 * cannot carry an id of its own.
 */
export function LiveSchedule({ entries }: { entries: ScheduleEntry[] }) {
  const edited = useEditedSchedule();
  const rows = edited ?? entries;

  const changed = useMemo(() => {
    if (!edited) return undefined;
    const original = new Map(entries.map((entry) => [entry.id, entry]));
    return new Set(
      edited
        .filter((entry) => {
          const before = original.get(entry.id);
          return !before || !sameSession(before, entry);
        })
        .map((entry) => entry.id),
    );
  }, [edited, entries]);

  const shownFor = useRef<string | null>(null);
  useEffect(() => {
    const match = /^#session-(.+)$/.exec(window.location.hash);
    if (!match || shownFor.current === match[1]) return;
    const id = decodeURIComponent(match[1]);
    const frame = requestAnimationFrame(() => {
      const row = [...document.querySelectorAll<HTMLElement>("[data-session]")].find(
        (node) => node.dataset.session === id && node.getClientRects().length > 0,
      );
      if (!row) return;
      shownFor.current = match[1];
      row.scrollIntoView({ block: "center", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [rows]);

  return <ScheduleBoard entries={rows} changed={changed} />;
}

/** The home page's rates block. `pricing` is the whole price list. */
export function LiveHomePricing({ pricing, club }: { pricing: PriceItem[]; club: HomePricingClub }) {
  const edited = useEditedPricing();
  return <HomePricing pricing={edited ?? pricing} club={club} />;
}

/** The prices beside one service. `items` are that service's prices, `ids` their ids in order. */
export function LiveServicePrices({ ids, items }: { ids: string[]; items: PriceItem[] }) {
  const edited = useEditedPricing();
  const shown = edited
    ? ids.map((id) => edited.find((item) => item.id === id)).filter((item): item is PriceItem => Boolean(item))
    : items;
  return <ServicePrices items={shown} />;
}

/** The membership rates table. `rates` are the membership price items. */
export function LiveMembershipTable({ rates, caption }: { rates: PriceItem[]; caption: string }) {
  const edited = useEditedPricing();
  const table = membershipTable(edited ?? rates);
  if (table.rows.length === 0) return null;
  return <MembershipTable table={table} caption={caption} />;
}

/**
 * One list item stating what the featured pass costs, for the "Book a court"
 * panel. Renders nothing when there is no featured pass.
 */
export function LivePassFact({
  pass,
  className,
  icon,
}: {
  pass: PriceItem | null;
  className?: string;
  icon?: ReactNode;
}) {
  const edited = useEditedPricing();
  const item = edited ? (edited.find((candidate) => candidate.featured) ?? null) : pass;
  if (!item) return null;
  return (
    <li className={className}>
      {icon}
      {item.name}: {item.unit} of court time for {formatPrice(item.price)}
    </li>
  );
}
