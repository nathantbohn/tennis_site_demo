import type { Metadata } from "next";
import Link from "next/link";
import { getLatestPosts, getPricing, getServices, getSite } from "@/lib/content";
import { BOOK_HREF } from "@/lib/nav";
import { formatPhone, smsHref, telHref } from "@/lib/phone";
import { ButtonLink } from "@/components/ButtonLink";
import { ContactStrip } from "@/components/ContactStrip";
import { Container } from "@/components/Container";
import { Eyebrow } from "@/components/Eyebrow";
import { ArrowIcon, PhoneIcon } from "@/components/Icons";
import { LatestPosts } from "@/components/LatestPosts";
import { Placeholder } from "@/components/Placeholder";
import { LiveHomePricing } from "@/components/preview/live";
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
            {site.phoneAcceptsSms ? (
              <p className="mt-5 text-base text-ink-muted">
                Prefer to text?{" "}
                <a
                  href={smsHref(site.phone)}
                  className="py-3 font-medium text-ink underline decoration-aqua-200 underline-offset-4 hover:decoration-slate-800"
                >
                  Send a message
                </a>
                .
              </p>
            ) : null}
          </div>

          {/* A Har-Tru court from above, with the club's motto pinned to it. */}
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
          </div>
        </Container>
      </section>

      <ContactStrip site={site} />

      {/* What we do: a numbered list, not a card grid. Each row opens its section on Services. */}
      <section aria-labelledby="services-heading" className="py-14 md:py-24">
        <Container className="md:grid md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-10">
          <div className="md:col-span-5 md:col-start-1 md:row-start-1">
            <SectionHeading
              eyebrow="What we do"
              id="services-heading"
              title="Everything from a first swing to tournament play"
            />
          </div>
          <ol className="mt-8 divide-y divide-slate-500/20 border-y border-slate-500/20 md:col-span-7 md:col-start-6 md:row-span-2 md:row-start-1 md:mt-0">
            {services.map((service, i) => (
              <li key={service.id}>
                <Link
                  href={`/services#${service.id}`}
                  className="group flex items-baseline gap-4 py-4 transition-colors hover:bg-sage-100 sm:gap-6 sm:px-3 md:py-5"
                >
                  <span className="w-8 shrink-0 text-lg font-semibold text-slate-800">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.375rem] font-semibold leading-tight text-slate-800 md:text-2xl">
                      {service.name}
                    </span>
                    <span className="mt-1 block text-base text-ink-muted">{service.tagline}</span>
                  </span>
                  <ArrowIcon className="h-5 w-5 shrink-0 self-center text-slate-800 transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-6 md:col-span-5 md:col-start-1 md:row-start-2">
            <ButtonLink href="/services" variant="quiet">
              All services
              <ArrowIcon />
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* Pricing and the ACE PASS. */}
      <section id="pricing" aria-labelledby="pricing-heading" className="bg-sage-100/60 py-14 md:py-24">
        <LiveHomePricing
          pricing={pricing}
          club={{ shortName: site.shortName, phone: site.phone, ownerFirstName: site.owner.firstName }}
        />
      </section>

      <LatestPosts posts={posts} site={site} />

      {/* Meet the pro. The one heading in the club's dark red (the tournament
          form's error text is the only other red): a single mission-style
          heading for the person behind the club, not spread across every
          section. Words only until there is a portrait to go with them. The
          negative margin cancels the footer's top margin, so this band runs
          straight into the footer with no strip of page colour between. */}
      <section aria-labelledby="visit-heading" className="-mb-20 bg-lime-100 py-14 md:py-24">
        <Container className="md:grid md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <SectionHeading
              eyebrow={`Meet ${site.owner.firstName}`}
              id="visit-heading"
              title={`${site.owner.name}, ${site.owner.title.toLowerCase()}`}
              tone="accent"
            />
          </div>
          <div className="mt-4 md:col-span-7 md:mt-0 md:pt-8">
            <p className="max-w-2xl text-lg leading-relaxed text-ink-muted">{site.owner.bio[0]}</p>
            <ButtonLink href="/contact#about" variant="primary" className="mt-7">
              More about {site.owner.firstName} and the club
              <ArrowIcon />
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
