import type { PriceItem } from "@/data/types";
import { PriceRow } from "@/components/PriceRow";

/** The prices that go with one service, in the same menu rows as the home page's price list. */
export function ServicePrices({ items }: { items: PriceItem[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="divide-y divide-slate-500/20 border-y border-slate-500/20" aria-label="Pricing">
      {items.map((item) => (
        <li key={item.id} className="py-3.5">
          <PriceRow item={item} />
        </li>
      ))}
    </ul>
  );
}
