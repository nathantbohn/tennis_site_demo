import type { Metadata } from "next";
import Link from "next/link";
import { getLatestPosts, getPricing, getServices, getSite } from "@/lib/content";
import { formatList, formatPrice, formatTime } from "@/lib/format";
import { BOOK_HREF } from "@/lib/nav";
import { formatPhone, smsHref, telHref } from "@/lib/phone";
import { membershipTable, nonMembershipItems } from "@/lib/pricing";
import { AcePass } from "@/components/AcePass";
import { ButtonLink } from "@/components/ButtonLink";
import { ContactStrip } from "@/components/ContactStrip";
import { Container } from "@/components/Container";
import { Eyebrow } from "@/components/Eyebrow";
import { ArrowIcon, PhoneIcon } from "@/components/Icons";
import { LatestPosts } from "@/components/LatestPosts";
import { Placeholder } from "@/components/Placeholder";
import { PriceList } from "@/components/PriceList";
import { SectionHeading } from "@/components/SectionHeading";

// "Latest from the club" shows dated posts, and the sample ones roll forward
// with the calendar (see lib/sample-dates.ts), so re-render at most hourly
// instead of freezing the dates at build time.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const title = `${site.name} · Tennis in ${site.address.city}, ${site.address.state}`;
  return {
    title: { absolute: title },
    description: site.description,
    openGraph: { title, description: site.description, url: "/" },
  };
}

export default async function HomePage() {
  const [site, services, pricing, posts] = await Promise.all([
    getSite(),
    getServices(),
    getPricing(),
    getLatestPosts(3),
  ]);
  const acePass = pricing.find((p) => p.featured) ?? pricing[0];
  const otherPricing = nonMembershipItems(pricing).filter((p) => p !== acePass);
  const membership = membershipTable(pricing);
  const hours = site.hours[0];
  const openLine = hours
    ? `${hours.label.toLowerCase()}, ${formatTime(hours.open)} – ${formatTime(hours.close)}`
    : site.hoursLabel.charAt(0).toLowerCase() + site.hoursLabel.slice(1);

  return (
    <>
      {/* Hero: editorial split, not a photo with text over it. */}
      <section className="overflow-hidden">
        <Container className="grid gap-10 pb-14 pt-10 md:grid-cols-12 md:items-center md:gap-8 md:pb-20 md:pt-16">
          <div className="md:col-span-7">
            <Eyebrow>{site.hero.eyebrow}</Eyebrow>
            <h1 className="font-display soft mt-4 text-[2.5rem] font-medium leading-[1.02] tracking-tight text-slate-800 sm:text-5xl md:text-[3.75rem]">
              {site.hero.headline}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">{site.hero.lede}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href={telHref(site.phone)} size="lg" external>
                <PhoneIcon />
                Call {formatPhone(site.phone)}
              </ButtonLink>
              <ButtonLink href={BOOK_HREF} variant="secondary" size="lg">
                Book a court
                <ArrowIcon />
              </ButtonLink>
            </div>
            <p className="mt-5 text-base text-ink-muted">
              {site.phoneAcceptsSms ? (
                <>
                  Prefer to text?{" "}
                  <a
                    href={smsHref(site.phone)}
                    className="font-medium text-ink underline decoration-aqua-200 underline-offset-4 hover:decoration-slate-800"
                  >
                    Send a message
                  </a>
                  .{" "}
                </>
              ) : null}
              Open {openLine}.
            </p>
          </div>

          <div className="relative md:col-span-5">
            <Placeholder
              image={{
                variant: "court",
                alt: `The courts at ${site.name} in late-afternoon light`,
              }}
              className="aspect-[4/3] rounded-[2rem] shadow-lift sm:aspect-[5/4] md:aspect-[4/5]"
            />
            <p
              className="absolute -top-3 right-3 rotate-3 rounded-full bg-cream-100 px-3.5 py-1.5 text-base font-semibold text-slate-800 shadow-lift md:-right-3"
              aria-label={`Club motto: ${site.tagline}`}
            >
              {site.tagline}.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Facility highlights">
              {site.facility.highlights.map((h) => (
                <li
                  key={h}
                  className="rounded-full bg-aqua-100 px-3 py-1.5 text-base font-medium leading-snug text-slate-800 ring-1 ring-inset ring-slate-500/20"
                >
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <ContactStrip site={site} />

      {/* What we do: a numbered list, not a card grid. */}
      <section aria-labelledby="services-heading" className="py-16 md:py-24">
        <Container className="md:grid md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5">
            <SectionHeading
              eyebrow="What we do"
              id="services-heading"
              title="Everything from a first swing to tournament play"
              lede={`Run by ${site.owner.name}, ${site.owner.credentials}. Pick what fits and ${site.owner.firstName} will sort out the rest.`}
            />
            <ButtonLink href="/services" variant="quiet" className="mt-6">
              All services
              <ArrowIcon />
            </ButtonLink>
          </div>
          <ol className="mt-10 divide-y divide-slate-500/20 border-y border-slate-500/20 md:col-span-7 md:mt-0">
            {services.map((service, i) => (
              <li key={service.id}>
                <Link
                  href={`/services#${service.id}`}
                  className="group flex items-baseline gap-4 py-5 transition-colors hover:bg-sage-100 sm:gap-6 sm:px-3"
                >
                  <span className="w-8 shrink-0 text-lg font-semibold text-slate-800">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-2xl font-semibold leading-tight text-slate-800">
                      {service.name}
                    </span>
                    <span className="mt-1 block text-base text-ink-muted">{service.tagline}</span>
                  </span>
                  <ArrowIcon className="h-5 w-5 shrink-0 self-center text-slate-800 transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Pricing and the ACE PASS. */}
      <section id="pricing" aria-labelledby="pricing-heading" className="bg-sage-100/60 py-16 md:py-24">
        <Container className="md:grid md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <SectionHeading
              eyebrow="Rates"
              id="pricing-heading"
              title="Membership and rates"
              lede={`Join for a season or a year, or start with the ${acePass.name}: ${acePass.unit} of court time for one flat price.`}
            />
            <div className="mt-8">
              <AcePass item={acePass} site={site} />
            </div>
          </div>
          <div className="mt-12 md:col-span-7 md:mt-0 md:pt-2">
            <PriceList items={otherPricing} />
            {membership.lowest !== undefined ? (
              <section aria-labelledby="pricing-membership" className="mt-8">
                <h3
                  id="pricing-membership"
                  className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-800"
                >
                  Membership
                </h3>
                <p className="mt-3 leading-relaxed">
                  {formatList(membership.rows.map((row, i) => (i === 0 ? row.plan : row.plan.toLowerCase())))}{" "}
                  memberships, for {formatList(membership.terms, "or")}, from{" "}
                  <span className="font-display text-xl font-medium text-slate-800">
                    {formatPrice(membership.lowest)}
                  </span>
                  .
                </p>
                <ButtonLink href="/services#membership" variant="quiet" className="mt-4">
                  See all membership rates
                  <ArrowIcon />
                </ButtonLink>
              </section>
            ) : null}
            <p className="mt-8 text-base text-ink-muted">
              Rates for clinics, leagues and junior programs change with the season. Call or text{" "}
              {site.owner.firstName} for the current ones.
            </p>
          </div>
        </Container>
      </section>

      <LatestPosts posts={posts} site={site} />

      {/* Meet Fred / plan your visit. The one heading in the club's dark red
          (the tournament form's error text is the only other red) — a single
          mission-style heading introducing the person behind the club, not
          spread across every section. */}
      <section aria-labelledby="visit-heading" className="bg-lime-100 py-16 md:py-24">
        <Container className="grid gap-10 md:grid-cols-12 md:items-center">
          <div className="mx-auto w-56 md:col-span-4 md:w-full md:max-w-xs">
            <Placeholder
              image={{
                variant: "clubhouse",
                alt: `${site.owner.name} on the clubhouse porch, racquet in hand`,
              }}
              className="aspect-square rounded-full"
              note={false}
            />
            <p className="mt-3 text-center text-base text-ink-muted" aria-hidden="true">
              Photo to come · {site.owner.firstName} on the clubhouse porch
            </p>
          </div>
          <div className="md:col-span-8">
            <SectionHeading
              eyebrow={`Meet ${site.owner.firstName}`}
              id="visit-heading"
              title={`${site.owner.name}, ${site.owner.title.toLowerCase()}`}
              lede={site.owner.bio[0]}
              tone="accent"
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href="/contact#about" variant="primary">
                About the club
                <ArrowIcon />
              </ButtonLink>
              <ButtonLink href={site.links.directions} variant="quiet" external>
                Get directions
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
