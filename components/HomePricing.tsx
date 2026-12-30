import type { PriceItem } from "@/data/types";
import { formatList, formatPrice } from "@/lib/format";
import { membershipTable, nonMembershipItems } from "@/lib/pricing";
import { AcePass } from "@/components/AcePass";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { ArrowIcon } from "@/components/Icons";
import { PriceList } from "@/components/PriceList";
import { SectionHeading } from "@/components/SectionHeading";

export type HomePricingClub = {
  shortName: string;
  /** E.164, for the pass card's call button. */
  phone: string;
  ownerFirstName: string;
};

/**
 * The home page's "Membership and rates" block, from the price list alone:
 * the featured pass as a punch card, the other prices as a menu, and a
 * one-line pointer to the membership rates.
 */
export function HomePricing({ pricing, club }: { pricing: PriceItem[]; club: HomePricingClub }) {
  const pass = pricing.find((item) => item.featured);
  const others = nonMembershipItems(pricing).filter((item) => item !== pass);
  const membership = membershipTable(pricing);
  // The pass card below says what the pass is; the lede only points at it.
  const lede = pass ? `Join for a season or a year, or start with the ${pass.name}.` : "Join for a season or a year.";

  return (
    // Two columns from lg. On an upright tablet the pass card needs more than
    // the 270px a five-twelfths column leaves it, so the block stacks there.
    <Container className="lg:grid lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-5">
        <SectionHeading eyebrow="Rates" id="pricing-heading" title="Membership and rates" lede={lede} />
        {pass ? (
          <div className="mt-8 max-w-md lg:max-w-none">
            <AcePass item={pass} site={club} />
          </div>
        ) : null}
      </div>
      <div className="mt-12 max-w-2xl lg:col-span-7 lg:mt-0 lg:max-w-none lg:pt-2">
        <PriceList items={others} />
        {membership.lowest !== undefined ? (
          <section aria-labelledby="pricing-membership" className={others.length > 0 ? "mt-8" : ""}>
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
          {club.ownerFirstName} for the current ones.
        </p>
      </div>
    </Container>
  );
}
