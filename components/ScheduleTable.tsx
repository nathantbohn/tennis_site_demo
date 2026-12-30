import type { ScheduleEntry, ScheduleKind } from "@/data/types";
import { DAY_LABELS, formatTimeRange } from "@/lib/format";
import { groupScheduleByDay, type ScheduleDay } from "@/lib/schedule";
import { Container } from "@/components/Container";

export const KIND_META: Record<ScheduleKind, { label: string; dot: string }> = {
  clinic: { label: "Clinic", dot: "bg-lime-600" },
  lesson: { label: "Lesson", dot: "bg-lime-300 ring-1 ring-slate-500/30" },
  junior: { label: "Juniors", dot: "bg-cream-100 ring-1 ring-slate-500/30" },
  league: { label: "League", dot: "bg-slate-800" },
  social: { label: "Social play", dot: "bg-aqua-200 ring-1 ring-slate-500/30" },
  open: { label: "Drop-in play", dot: "bg-slate-400 ring-1 ring-ink/20" },
};

function KindDot({ kind }: { kind: ScheduleKind }) {
  return (
    <span
      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${KIND_META[kind].dot}`}
      title={KIND_META[kind].label}
      aria-label={KIND_META[kind].label}
      role="img"
    />
  );
}

/** Marks a row that differs from the site's own schedule (see components/preview/live.tsx). */
function EditedTag() {
  return (
    <span className="rounded-full bg-lime-500 px-2 py-0.5 text-sm font-semibold leading-snug text-ink">Your edit</span>
  );
}

/**
 * One day of the weekly schedule. A real table from 640px up; below that,
 * the same rows stack into cards so nothing needs sideways scrolling.
 *
 * Each row carries `data-session` with its id, on both layouts, so a link
 * can point at one session whichever layout is showing. `changed` lists the
 * ids to mark as edited; the public site passes none.
 */
export function ScheduleDaySection({ group, changed }: { group: ScheduleDay; changed?: ReadonlySet<string> }) {
  const label = DAY_LABELS[group.day];
  const headingId = `day-${group.day.toLowerCase()}`;
  // Court assignments are optional; with none on this day, drop the column.
  const showCourt = group.entries.some((entry) => Boolean(entry.court));
  return (
    <section aria-labelledby={headingId} id={group.day.toLowerCase()}>
      <div className="flex items-baseline justify-between gap-4 border-b-2 border-slate-800 pb-2">
        <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-slate-800">
          {label}
        </h2>
        <p className="text-base text-ink-muted">
          {group.entries.length} {group.entries.length === 1 ? "session" : "sessions"}
        </p>
      </div>

      <table className="hidden w-full text-left text-base sm:table">
        <caption className="sr-only">{label} schedule</caption>
        <thead>
          <tr className="text-sm font-semibold uppercase tracking-[0.16em] text-ink-muted">
            <th scope="col" className="w-36 py-3 pr-4 font-semibold">
              Time
            </th>
            <th scope="col" className={`py-3 pr-4 font-semibold ${showCourt ? "" : "w-[36%]"}`}>
              Activity
            </th>
            {showCourt ? (
              <th scope="col" className="w-32 py-3 pr-4 font-semibold">
                Court
              </th>
            ) : null}
            <th scope="col" className="py-3 font-semibold">
              Notes
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-500/20">
          {group.entries.map((entry) => (
            <tr
              key={entry.id}
              data-session={entry.id}
              className={`align-top ${changed?.has(entry.id) ? "bg-lime-100" : ""}`}
            >
              <td
                className={`whitespace-nowrap py-3.5 pr-4 font-semibold tabular-nums ${changed?.has(entry.id) ? "pl-3" : ""}`}
              >
                {formatTimeRange(entry.start, entry.end)}
              </td>
              <td className="py-3.5 pr-4">
                {/* The dot holds the first line; a long name wraps beside it, not under it. */}
                <span className="flex items-start gap-2 font-medium">
                  <span className="flex h-6 shrink-0 items-center">
                    <KindDot kind={entry.kind} />
                  </span>
                  <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    {entry.activity}
                    {changed?.has(entry.id) ? <EditedTag /> : null}
                  </span>
                </span>
              </td>
              {showCourt ? <td className="py-3.5 pr-4">{entry.court}</td> : null}
              <td className="py-3.5 text-ink-muted">{entry.notes ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-slate-500/20 sm:hidden">
        {group.entries.map((entry) => (
          <li
            key={entry.id}
            data-session={entry.id}
            className={`py-4 ${changed?.has(entry.id) ? "border-l-4 border-l-lime-600 bg-lime-100 pl-3 pr-2" : ""}`}
          >
            <p className="flex flex-wrap items-center gap-2 text-base font-semibold tabular-nums text-slate-800">
              {formatTimeRange(entry.start, entry.end)}
              {entry.court ? (
                <>
                  <span className="text-ink-muted">·</span>
                  <span className="font-medium text-ink-muted">{entry.court}</span>
                </>
              ) : null}
              {changed?.has(entry.id) ? <EditedTag /> : null}
            </p>
            <p className="mt-1 flex items-start gap-2 text-lg font-medium leading-snug">
              <span className="flex h-[1.375em] shrink-0 items-center">
                <KindDot kind={entry.kind} />
              </span>
              {entry.activity}
            </p>
            {entry.notes ? <p className="mt-1 text-base text-ink-muted">{entry.notes}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The key to the coloured dots. Lists only the kinds that are on the schedule. */
export function ScheduleLegend({ kinds }: { kinds: ScheduleKind[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-base text-ink-muted" aria-label="Legend">
      {(Object.keys(KIND_META) as ScheduleKind[]).filter((kind) => kinds.includes(kind)).map((kind) => (
        <li key={kind} className="flex items-center gap-2">
          <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 rounded-full ${KIND_META[kind].dot}`} />
          {KIND_META[kind].label}
        </li>
      ))}
    </ul>
  );
}

/**
 * The whole weekly schedule from a flat list of rows: the jump-to-day links,
 * the legend, then a section per day. Days with nothing on are left out.
 * `changed` marks rows as edited (the admin preview's overlay uses it).
 */
export function ScheduleBoard({ entries, changed }: { entries: ScheduleEntry[]; changed?: ReadonlySet<string> }) {
  const days = groupScheduleByDay(entries);
  const kinds = [...new Set(entries.map((entry) => entry.kind))];
  if (days.length === 0) {
    return (
      <Container className="mt-8">
        <p className="text-lg text-ink-muted">Nothing is on the schedule right now.</p>
      </Container>
    );
  }
  return (
    <>
      <Container>
        <nav aria-label="Jump to day" className="mt-8 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-2">
            {days.map((group) => (
              <li key={group.day}>
                <a
                  href={`#${group.day.toLowerCase()}`}
                  className="inline-flex min-h-11 items-center rounded-full bg-aqua-100 px-4 text-base font-medium ring-1 ring-inset ring-slate-500/30 hover:bg-aqua-200"
                >
                  <span className="sm:hidden">{group.day}</span>
                  <span className="hidden sm:inline">{DAY_LABELS[group.day]}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-6">
          <ScheduleLegend kinds={kinds} />
        </div>
      </Container>

      <Container className="mt-10 space-y-12 md:mt-14 md:space-y-16">
        {days.map((group) => (
          <ScheduleDaySection key={group.day} group={group} changed={changed} />
        ))}
      </Container>
    </>
  );
}
