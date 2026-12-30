/**
 * Views over the price list. Pure functions, so the public pages (server) and
 * the admin preview (browser) lay prices out the same way.
 */
import type { PriceItem } from "@/data/types";

export type MembershipRow = {
  /** Who the rate covers: "Single", "Family", ... */
  plan: string;
  /** Qualifier under the plan name: "55 and over". */
  note?: string;
  /** One price per term, in `terms` order. Undefined where no rate is set. */
  prices: (number | undefined)[];
};

export type MembershipTable = {
  /** Column headings: "3 months", "6 months", "1 year". */
  terms: string[];
  rows: MembershipRow[];
  /** The lowest rate in the table, for "from $150". */
  lowest?: number;
};

/**
 * Membership rates are stored one price item per plan and term. This folds
 * them into a table: a row per plan, a column per term, both in the order
 * they first appear in the list.
 */
export function membershipTable(items: PriceItem[]): MembershipTable {
  const rates = items.filter((item) => item.category === "membership");
  const terms: string[] = [];
  const rows: MembershipRow[] = [];
  for (const rate of rates) {
    if (!terms.includes(rate.unit)) terms.push(rate.unit);
  }
  for (const rate of rates) {
    let row = rows.find((r) => r.plan === rate.name);
    if (!row) {
      row = { plan: rate.name, prices: terms.map(() => undefined) };
      rows.push(row);
    }
    if (rate.description && !row.note) row.note = rate.description;
    row.prices[terms.indexOf(rate.unit)] = rate.price;
  }
  const all = rates.map((r) => r.price);
  return { terms, rows, lowest: all.length ? Math.min(...all) : undefined };
}

/** Everything that is not a membership rate, in list order. */
export function nonMembershipItems(items: PriceItem[]): PriceItem[] {
  return items.filter((item) => item.category !== "membership");
}
