import type { Metadata } from "next";
import { getPriceItems, getPricing, getServices, getSite } from "@/lib/content";
import { resolveCtaHref } from "@/lib/cta";
import { formatPrice } from "@/lib/format";
import { membershipTable } from "@/lib/pricing";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { ArrowIcon, CheckIcon } from "@/components/Icons";
import { MembershipTable } from "@/components/MembershipTable";
import { Placeholder } from "@/components/Placeholder";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Private lessons, clinics, leagues, junior programs, memberships and a pro shop on six lit Har-Tru courts in DeLand, Florida.",
  openGraph: { title: "Services", url: "/services" },
};

export default async function ServicesPage() {
  const [site, services, allPricing] = await Promise.all([getSite(), getServices(), getPricing()]);
  const membership = membershipTable(allPricing);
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

      <div className="mt-8 divide-y divide-slate-500/20">
        {withPricing.map(({ service, pricing }, i) => {
          const flip = i % 2 === 1;
          const ctaContext = `I'm interested in ${service.name.toLowerCase()}.`;
          return (
            <section
              key={service.id}
              id={service.id}
              aria-labelledby={`${service.id}-title`}
              className="py-12 md:py-16"
            >
              <Container className="grid gap-8 md:grid-cols-12 md:items-center md:gap-12">
                <div className={`md:col-span-5 ${flip ? "md:order-2" : ""}`}>
                  <Placeholder
                    image={service.image}
                    className={`aspect-[4/3] ${flip ? "rounded-[2rem] rounded-tl-md" : "rounded-[2rem] rounded-br-md"}`}
                  />
                </div>
                <div className={`md:col-span-7 ${flip ? "md:order-1" : ""}`}>
                  <p className="text-lg font-semibold text-slate-800">{String(i + 1).padStart(2, "0")}</p>
                  <h2
                    id={`${service.id}-title`}
                    className="font-display soft mt-1 text-3xl font-medium leading-tight tracking-tight text-slate-800 sm:text-4xl"
                  >
                    {service.name}
                  </h2>
                  <p className="mt-2 text-xl font-semibold text-slate-800">{service.tagline}</p>
                  <p className="mt-4 text-base font-medium text-ink-muted">
                    <span className="font-semibold text-ink">For:</span> {service.audience}
                  </p>
                  <div className="mt-4 space-y-3 leading-relaxed">
                    {service.description.map((para) => (
                      <p key={para}>{para}</p>
                    ))}
                  </div>
                  <ul className="mt-5 space-y-2">
                    {service.includes.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-base">
                        <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-slate-500" />
                        {line}
                      </li>
                    ))}
                  </ul>
                  {pricing.length > 0 ? (
                    <ul
                      className="mt-5 divide-y divide-slate-500/20 rounded-2xl bg-aqua-100 px-4 ring-1 ring-inset ring-slate-500/30"
                      aria-label="Pricing"
                    >
                      {pricing.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5 text-base"
                        >
                          <span className="font-medium">{item.name}</span>
                          <span className="whitespace-nowrap">
                            <span className="font-display text-xl font-medium text-slate-800">
                              {formatPrice(item.price)}
                            </span>{" "}
                            <span className="text-ink-muted">{item.unit}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <ButtonLink
                    href={resolveCtaHref(service.cta.action, site, ctaContext)}
                    className="mt-7 w-full sm:w-auto"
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

      {membership.rows.length > 0 ? (
        <section
          id="membership"
          aria-labelledby="membership-title"
          className="scroll-mt-32 bg-sage-100/60 py-14 md:scroll-mt-24 md:py-20"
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
              <MembershipTable table={membership} caption={`Membership rates at ${site.name}`} />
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
