import type { Metadata } from "next";
import { getPricing, getSite } from "@/lib/content";
import { formatCount, formatList, formatTime } from "@/lib/format";
import { formatPhone, mailtoHref, smsHref, telHref } from "@/lib/phone";
import { socialLinkLabel } from "@/lib/social";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { EmailText } from "@/components/EmailText";
import { CheckIcon, ExternalIcon, MailIcon, MessageIcon, PhoneIcon, PinIcon } from "@/components/Icons";
import { Placeholder } from "@/components/Placeholder";
import { LivePassFact } from "@/components/preview/live";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "About & contact",
  description:
    "Call, text, email or find DeLand Tennis Club: 2285 Country Club Rd, DeLand, FL. Meet Fred Schwan, USPTA pro and director of tennis.",
  openGraph: { title: "About & contact", url: "/contact" },
};

const actionClass =
  "flex min-h-20 items-center gap-4 rounded-2xl bg-white px-5 py-4 text-left ring-1 ring-inset ring-slate-500/30 transition-colors hover:bg-sage-100";

export default async function ContactPage() {
  const [site, pricing] = await Promise.all([getSite(), getPricing()]);
  const { address, owner, facility } = site;
  const hours = site.hours[0];
  const pass = pricing.find((item) => item.featured) ?? null;
  // What a first-time visitor needs to know before booking, straight from the data.
  const courtsFact =
    facility.courtCount && facility.surface
      ? `${formatCount(facility.courtCount)} ${facility.surface} courts${facility.lit ? ", lit for evening play" : ""}`
      : null;
  const bookText = `Hi ${owner.firstName}, I'd like to book a court on ___ at ___.`;

  return (
    <>
      <Container className="pt-12 md:pt-20">
        <SectionHeading
          as="h1"
          eyebrow="About & contact"
          title="Come see the courts"
          lede={`${owner.firstName} answers the phone himself. Call, text or email to set up a visit. We are ${address.landmark ? address.landmark.charAt(0).toLowerCase() + address.landmark.slice(1) : `at ${address.street}`}.`}
        />

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <a href={telHref(site.phone)} className={actionClass}>
            <PhoneIcon className="h-6 w-6 shrink-0 text-slate-800" />
            <span>
              <span className="block text-sm font-semibold uppercase tracking-[0.14em] text-ink-muted">Call</span>
              <span className="block text-lg font-semibold">{formatPhone(site.phone)}</span>
            </span>
          </a>
          {site.phoneAcceptsSms ? (
            <a href={smsHref(site.phone)} className={actionClass}>
              <MessageIcon className="h-6 w-6 shrink-0 text-slate-800" />
              <span>
                <span className="block text-sm font-semibold uppercase tracking-[0.14em] text-ink-muted">Text</span>
                <span className="block text-lg font-semibold">{formatPhone(site.phone)}</span>
              </span>
            </a>
          ) : null}
          <a href={mailtoHref(site.email)} className={actionClass}>
            <MailIcon className="h-6 w-6 shrink-0 text-slate-800" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold uppercase tracking-[0.14em] text-ink-muted">Email</span>
              <span className="block text-lg font-semibold">
                <EmailText email={site.email} />
              </span>
            </span>
          </a>
          <a href={site.links.directions} target="_blank" rel="noopener noreferrer" className={actionClass}>
            <PinIcon className="h-6 w-6 shrink-0 text-slate-800" />
            <span>
              <span className="block text-sm font-semibold uppercase tracking-[0.14em] text-ink-muted">Directions</span>
              <span className="block text-lg font-semibold">
                {address.street}
                <ExternalIcon className="ml-1.5 inline h-4 w-4 align-baseline text-ink-muted" />
              </span>
            </span>
          </a>
        </div>
      </Container>

      {/* Where and when */}
      <Container className="mt-14 grid gap-10 md:mt-20 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">
          <a
            href={site.links.map}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-[2rem] shadow-lift"
            aria-label={`Open ${site.name} in Google Maps`}
          >
            <Placeholder
              image={{
                variant: "map",
                alt: `Map showing ${site.name} at ${address.street}, ${address.city}`,
              }}
              className="aspect-[4/3] rounded-[2rem]"
              note="Map to come · tap to open Google Maps"
            />
          </a>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href={site.links.map} variant="secondary" external>
              Open in Google Maps
              <ExternalIcon />
            </ButtonLink>
            <ButtonLink href={site.links.googleBusiness} variant="quiet" external>
              Reviews and photos on Google
              <ExternalIcon />
            </ButtonLink>
          </div>
        </div>
        <div className="md:col-span-5">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-800">Where</h2>
          <address className="mt-2 text-2xl font-semibold not-italic leading-snug text-slate-800">
            {address.street}
            <br />
            {address.city}, {address.state} {address.zip}
          </address>
          {address.landmark ? <p className="mt-2 text-ink-muted">{address.landmark}.</p> : null}

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-slate-800">When</h2>
          <p className="mt-2 text-2xl font-semibold leading-snug text-slate-800">
            {hours ? `${hours.label}, ${formatTime(hours.open)} – ${formatTime(hours.close)}` : site.hoursLabel}
          </p>
          {site.hoursNote ? <p className="mt-2 leading-relaxed text-ink-muted">{site.hoursNote}</p> : null}

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-slate-800">Follow</h2>
          <ul className="mt-2 space-y-1">
            {site.social.map((s) => (
              <li key={s.platform}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-medium underline decoration-aqua-200 underline-offset-4 hover:decoration-slate-800"
                >
                  {socialLinkLabel(s)}
                  <ExternalIcon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* Book a court */}
      <Container className="mt-16 md:mt-24">
        <section
          id="book"
          aria-labelledby="book-heading"
          className="on-dark scroll-mt-32 rounded-3xl bg-slate-800 p-6 text-white sm:p-10 md:scroll-mt-24 md:grid md:grid-cols-12 md:gap-10"
        >
          <div className="md:col-span-7">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-lime-300">Book a court</p>
            <h2 id="book-heading" className="font-display soft mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
              Reserve by phone or text
            </h2>
            <p className="mt-4 leading-relaxed text-sage-100">
              Court time is by appointment. Tell {owner.firstName} the day and time you want and how
              many players, and he will set it up.
            </p>
            <ul className="mt-5 space-y-2 text-base text-sage-100">
              {courtsFact ? (
                <li className="flex items-start gap-2.5">
                  <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-lime-500" />
                  {courtsFact}
                </li>
              ) : null}
              <LivePassFact
                pass={pass}
                className="flex items-start gap-2.5"
                icon={<CheckIcon className="mt-1 h-4 w-4 shrink-0 text-lime-500" />}
              />
            </ul>
          </div>
          <div className="mt-8 flex flex-col gap-3 md:col-span-5 md:mt-0 md:justify-center">
            <ButtonLink href={telHref(site.phone)} size="lg" external>
              <PhoneIcon />
              Call {formatPhone(site.phone)}
            </ButtonLink>
            {site.phoneAcceptsSms ? (
              <ButtonLink href={smsHref(site.phone, bookText)} size="lg" variant="secondary" external>
                <MessageIcon />
                Text to book
              </ButtonLink>
            ) : null}
          </div>
        </section>
      </Container>

      {/* About */}
      <Container className="mt-16 md:mt-24" as="section" aria-labelledby="about-heading">
        <div id="about" className="scroll-mt-32 md:scroll-mt-24" />
        <div className="grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <Placeholder
              image={{ variant: "clubhouse", alt: `The clubhouse at ${site.name}, with the courts beside it` }}
              className="aspect-[4/5] rounded-[2rem]"
            />
          </div>
          <div className="md:col-span-7">
            <SectionHeading
              eyebrow="About the club"
              id="about-heading"
              title={facility.headline ?? `About ${site.name}`}
              lede={site.description}
            />
            <h3 className="mt-10 text-2xl font-semibold text-slate-800">{owner.name}</h3>
            <p className="mt-1 text-base font-medium text-slate-800">
              {owner.title} · {owner.credentials}
            </p>
            <div className="mt-4 space-y-4 leading-relaxed">
              {owner.bio.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
            {owner.affiliations && owner.affiliations.length > 0 ? (
              <p className="mt-4 text-base text-ink-muted">
                <span className="font-semibold text-ink">Affiliations:</span> {formatList(owner.affiliations)}
              </p>
            ) : null}
            <h3 className="mt-10 text-sm font-semibold uppercase tracking-[0.16em] text-slate-800">At the club</h3>
            <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {(facility.amenities ?? facility.highlights).map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-base">
                  <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-slate-500" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </>
  );
}
