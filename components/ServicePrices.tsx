import type { PriceItem } from "@/data/types";
import { formatPrice } from "@/lib/format";

/** The prices that go with one service: name on the left, price and unit on the right. */
export function ServicePrices({ items }: { items: PriceItem[] }) {
  if (items.length === 0) return null;
  return (
    <ul
      className="mt-5 divide-y divide-slate-500/20 rounded-2xl bg-aqua-100 px-4 ring-1 ring-inset ring-slate-500/30"
      aria-label="Pricing"
    >
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5 text-base">
          <span className="font-medium">{item.name}</span>
          <span className="whitespace-nowrap">
            <span className="font-display text-xl font-medium text-slate-800">{formatPrice(item.price)}</span>{" "}
            <span className="text-ink-muted">{item.unit}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
