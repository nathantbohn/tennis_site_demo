import type { Metadata } from "next";
import { getSchedule, getSite } from "@/lib/content";
import { smsHref, telHref } from "@/lib/phone";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { MessageIcon, PhoneIcon } from "@/components/Icons";
import { LiveSchedule } from "@/components/preview/live";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Weekly schedule",
  description:
    "Clinics, junior programs, leagues and drop-in play at DeLand Tennis Club, by day.",
  openGraph: { title: "Weekly schedule", url: "/schedule" },
};

export default async function SchedulePage() {
  const [site, entries] = await Promise.all([getSite(), getSchedule()]);
  const { season, notes } = site.schedule;

  return (
    <>
      <Container className="pt-12 md:pt-20">
        <SectionHeading
          as="h1"
          eyebrow="Schedule"
          title="Weekly schedule"
          lede={`Clinics, junior programs, leagues and drop-in play, day by day. Call or text ${site.owner.firstName} to join a session or to set up court time.`}
        />
        {season || notes.length > 0 ? (
          <div className="mt-6 max-w-2xl rounded-2xl bg-sage-100 p-5 ring-1 ring-inset ring-slate-500/20">
            {season ? <p className="text-lg font-semibold text-slate-800">{season} schedule</p> : null}
            {notes.length > 0 ? (
              <ul className={`space-y-1.5 text-base ${season ? "mt-2" : ""}`}>
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </Container>

      <LiveSchedule entries={entries} />

      <Container className="mt-16">
        <div className="on-dark rounded-3xl bg-slate-800 p-6 text-white sm:p-10 md:flex md:items-center md:justify-between md:gap-10">
          <div className="max-w-xl">
            <h2 className="font-display soft text-3xl font-medium tracking-tight">Want a court or a lesson?</h2>
            <p className="mt-3 leading-relaxed text-sage-100">
              Court time and private lessons are by appointment. Call or text {site.owner.firstName} with
              the day and time you have in mind.
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row md:mt-0 md:shrink-0">
            <ButtonLink href={telHref(site.phone)} size="lg" external>
              <PhoneIcon />
              Call
            </ButtonLink>
            {site.phoneAcceptsSms ? (
              <ButtonLink
                href={smsHref(site.phone, `Hi ${site.owner.firstName}, I'd like to book a court.`)}
                size="lg"
                variant="secondary"
                external
              >
                <MessageIcon />
                Text
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </Container>
    </>
  );
}
