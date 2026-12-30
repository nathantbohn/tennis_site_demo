import type { PriceItem } from "@/data/types";
import { formatPrice } from "@/lib/format";

/**
 * One line of a price list, menu-style: the name, a dotted leader, then the
 * price and its unit.
 *
 * Below 400px the name sits on its own line with "price + unit" under it and
 * no leader, so neither has to squeeze the other.
 */
export function PriceRow({ item }: { item: PriceItem }) {
  return (
    <p className="flex flex-col min-[400px]:flex-row min-[400px]:items-baseline min-[400px]:gap-2">
      <span className="font-medium">{item.name}</span>
      <span
        aria-hidden="true"
        className="leader hidden h-[1em] min-w-6 flex-1 text-slate-500/40 min-[400px]:block"
      />
      <span className="min-[400px]:whitespace-nowrap min-[400px]:text-right">
        <span className="font-display text-xl font-medium text-slate-800">{formatPrice(item.price)}</span>
        <span className="ml-1.5 text-base text-ink-muted">{item.unit}</span>
      </span>
    </p>
  );
}
