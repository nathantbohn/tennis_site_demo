import type { Metadata } from "next";
import { getPriceItems, getPricing, getServices, getSite } from "@/lib/content";
import { resolveCtaHref } from "@/lib/cta";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { ArrowIcon, CheckIcon } from "@/components/Icons";
import { LiveMembershipTable, LiveServicePrices } from "@/components/preview/live";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceOptions } from "@/components/ServiceOptions";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Private lessons, clinics, leagues, junior programs, memberships and a pro shop on six lit Har-Tru courts in DeLand, Florida.",
  openGraph: { title: "Services", url: "/services" },
};

/** `cta.action` values that reach the club directly; anything else is a link to a page. */
const CONTACT_ACTIONS = ["call", "text", "email"];

export default async function ServicesPage() {
  const [site, services, allPricing] = await Promise.all([getSite(), getServices(), getPricing()]);
  const membershipRates = allPricing.filter((item) => item.category === "membership");
  const withPricing = await Promise.all(
    services.map(async (service) => ({
      service,
      pricing: await getPriceItems(service.pricingIds),
    })),
  );

  return (
    <>
      <Container className="pb-4 pt-12 md:pt-20">
        <SectionHeading
          as="h1"
          eyebrow="Services"
          title="Lessons, clinics, leagues and court time"
          lede={`Everything below is run by ${site.owner.firstName} and his team. If you are not sure where to start, call or text and describe your game; he will point you to the right thing.`}
        />
      </Container>

      {/*
        One frame for every service: its number, name and one-liner on the
        left, what it has to say on the right. The right side is built from
        whatever the service carries (a table of options, paragraphs, a
        list, prices), so the six sections do not repeat one mould. No
        picture slots: until there are photos, a drawing per section is
        filler.
      */}
      <div className="mt-8 divide-y divide-slate-500/20 border-t border-slate-500/20">
        {withPricing.map(({ service, pricing }, i) => {
          const ctaContext = `I'm interested in ${service.name.toLowerCase()}.`;
          // A button that reaches the club is the main one; a link to another page is quieter.
          const reachesClub = CONTACT_ACTIONS.includes(service.cta.action);
          return (
            <section
              key={service.id}
              id={service.id}
              aria-labelledby={`${service.id}-title`}
              className="py-10 lg:py-16"
            >
              <Container className="lg:grid lg:grid-cols-12 lg:gap-x-12">
                <div className="lg:col-span-5">
                  <p className="text-lg font-semibold text-slate-800">{String(i + 1).padStart(2, "0")}</p>
                  <h2
                    id={`${service.id}-title`}
                    className="font-display soft mt-1 text-3xl font-medium leading-tight tracking-tight text-slate-800 sm:text-4xl"
                  >
                    {service.name}
                  </h2>
                  <p className="mt-2 text-xl font-semibold text-slate-800">{service.tagline}</p>
                  {service.audience ? (
                    <p className="mt-3 max-w-2xl text-base font-medium text-ink-muted">
                      <span className="font-semibold text-ink">For:</span> {service.audience}
                    </p>
                  ) : null}
                </div>
                <div className="mt-6 flex max-w-2xl flex-col gap-5 lg:col-span-7 lg:mt-0 lg:pt-9">
                  {service.options?.length ? <ServiceOptions options={service.options} /> : null}
                  {service.description.length > 0 ? (
                    <div className="space-y-3 leading-relaxed">
                      {service.description.map((para) => (
                        <p key={para}>{para}</p>
                      ))}
                    </div>
                  ) : null}
                  {service.includes.length > 0 ? (
                    <ul className="space-y-2">
                      {service.includes.map((line) => (
                        <li key={line} className="flex items-start gap-2.5 text-base">
                          <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-slate-500" />
                          {line}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <LiveServicePrices ids={service.pricingIds} items={pricing} />
                  <ButtonLink
                    href={resolveCtaHref(service.cta.action, site, ctaContext)}
                    variant={reachesClub ? "primary" : "quiet"}
                    className="mt-2 sm:self-start"
                    size="lg"
                  >
                    {service.cta.label}
                    <ArrowIcon />
                  </ButtonLink>
                </div>
              </Container>
            </section>
          );
        })}
      </div>

      {membershipRates.length > 0 ? (
        // The negative margin cancels the footer's top margin, so the band runs straight into the footer.
        <section
          id="membership"
          aria-labelledby="membership-title"
          className="-mb-20 bg-sage-100/60 py-14 md:py-20"
        >
          <Container className="md:grid md:grid-cols-12 md:gap-12">
            <div className="md:col-span-5">
              <SectionHeading
                eyebrow="Membership"
                id="membership-title"
                title="Membership rates"
                lede={`Choose the plan and the term that fit, then call or text ${site.owner.firstName} to join.`}
              />
            </div>
            <div className="mt-8 md:col-span-7 md:mt-0">
              <LiveMembershipTable rates={membershipRates} caption={`Membership rates at ${site.name}`} />
              {site.membership.notes.map((note) => (
                <p key={note} className="mt-4 text-base text-ink-muted">
                  {note}
                </p>
              ))}
              {site.membership.benefits.length > 0 ? (
                <>
                  <h3 className="mt-10 text-sm font-semibold uppercase tracking-[0.16em] text-slate-800">
                    Membership benefits
                  </h3>
                  <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                    {site.membership.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5 text-base">
                        <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-slate-500" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              <ButtonLink
                href={resolveCtaHref("text", site, "I'd like to ask about membership.")}
                className="mt-8 w-full sm:w-auto"
                size="lg"
              >
                Text {site.owner.firstName} about joining
                <ArrowIcon />
              </ButtonLink>
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
