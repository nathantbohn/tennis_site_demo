import tournamentsJson from "@/data/tournaments.json";
import type { Tournament } from "@/data/types";
import type { AdminApplication } from "@/lib/admin-preview/types";
import { shiftTimestamp } from "@/lib/sample-dates";

/**
 * Sample tournament applications for the /admin-preview demo. Phase 1 never
 * stores real applications (see lib/applications.ts), so there is no real
 * data to preview here — these are invented, with fictional 555 phone
 * numbers, referencing the real tournaments and divisions from
 * data/tournaments.json so the screen still feels grounded in the site's
 * actual content.
 *
 * `submittedAt` is written for the week of data/demo.json's
 * sampleDatesWrittenFor, like the sample tournaments and posts, and rolls
 * forward with them (see getMockApplications).
 */
type SeedApplication = Omit<AdminApplication, "tournamentName">;

const seed: SeedApplication[] = [
  {
    id: "app-mock-1",
    fullName: "Sofia Reyes",
    phone: "+13865550104",
    tournamentId: "mixed-doubles-social",
    division: "Mixed doubles 6.0–7.0",
    level: "Not sure yet",
    notes: "Total beginner, please pair me with someone patient!",
    status: "new",
    submittedAt: "2026-12-27T14:10:00Z",
  },
  {
    id: "app-mock-2",
    fullName: "Jordan Ellis",
    phone: "+13865550101",
    email: "jordan.ellis@example.com",
    tournamentId: "club-classic",
    division: "Men's singles 3.5",
    level: "3.5",
    status: "new",
    submittedAt: "2026-12-26T15:20:00Z",
  },
  {
    id: "app-mock-3",
    fullName: "Priya Nair",
    phone: "+13865550102",
    tournamentId: "doubles-shootout",
    division: "Women's doubles 4.0+",
    partnerName: "Casey Nair",
    level: "4.0",
    notes: "We'd like adjacent match times if possible — driving in from Orlando.",
    status: "confirmed",
    submittedAt: "2026-12-24T20:05:00Z",
  },
  {
    id: "app-mock-4",
    fullName: "Marcus Webb",
    phone: "+13865550103",
    email: "mwebb@example.com",
    tournamentId: "club-classic",
    division: "Mixed doubles 7.0",
    partnerName: "Dana Webb",
    status: "waitlisted",
    submittedAt: "2026-12-23T23:40:00Z",
  },
  {
    id: "app-mock-5",
    fullName: "Ben Okafor",
    phone: "+13865550105",
    email: "ben.okafor@example.com",
    tournamentId: "doubles-shootout",
    division: "Men's doubles 4.0+",
    partnerName: "Theo Park",
    level: "4.5",
    status: "confirmed",
    submittedAt: "2026-12-21T17:30:00Z",
  },
  {
    id: "app-mock-6",
    fullName: "Rachel Kim",
    phone: "+13865550106",
    tournamentId: "mixed-doubles-social",
    division: "Mixed doubles 8.0+",
    notes: "Can't make it after all — happy to give up the spot.",
    status: "declined",
    submittedAt: "2026-12-19T19:00:00Z",
  },
];

const tournamentNames = new Map(
  (tournamentsJson as Tournament[]).map((t) => [t.id, t.name] as const),
);

/**
 * The sample applications with `submittedAt` moved forward by `shiftDays`
 * (pass sampleShiftDays()) and each tournament's name looked up from
 * data/tournaments.json, so the two never drift apart.
 */
export function getMockApplications(shiftDays: number): AdminApplication[] {
  return seed.map((application) => ({
    ...application,
    tournamentName: tournamentNames.get(application.tournamentId) ?? application.tournamentId,
    submittedAt: shiftTimestamp(application.submittedAt, shiftDays),
  }));
}
