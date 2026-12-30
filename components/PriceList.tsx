import type { PriceItem, PricingCategory } from "@/data/types";
import { PriceRow } from "@/components/PriceRow";

const GROUPS: { category: PricingCategory; label: string }[] = [
  { category: "court", label: "Court time" },
  { category: "lesson", label: "Lessons" },
  { category: "clinic", label: "Clinics" },
  { category: "program", label: "Juniors" },
];

/** Menu-style price list with dotted leaders. Deliberately not a card grid. */
export function PriceList({ items }: { items: PriceItem[] }) {
  return (
    <div className="space-y-8">
      {GROUPS.map((group) => {
        const rows = items.filter((i) => i.category === group.category);
        if (rows.length === 0) return null;
        return (
          <section key={group.category} aria-labelledby={`pricing-${group.category}`}>
            <h3
              id={`pricing-${group.category}`}
              className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-800"
            >
              {group.label}
            </h3>
            <ul className="mt-3 divide-y divide-slate-500/20">
              {rows.map((item) => (
                <li key={item.id} className="py-3.5">
                  <PriceRow item={item} />
                  {item.description ? (
                    <p className="mt-1 text-base leading-relaxed text-ink-muted">{item.description}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
