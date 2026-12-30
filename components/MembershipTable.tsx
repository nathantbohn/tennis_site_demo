import type { MembershipTable as MembershipRates } from "@/lib/pricing";
import { formatPrice } from "@/lib/format";

/**
 * Membership rates as one table: a row per plan, a column per term. It stays
 * a real table at phone width (four narrow columns fit 360px), so the rates
 * read across without sideways scrolling.
 */
export function MembershipTable({ table, caption }: { table: MembershipRates; caption: string }) {
  return (
    <table className="w-full text-left text-base">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b-2 border-slate-800 align-bottom text-slate-800">
          <th scope="col" className="py-3 pr-2 font-semibold">
            Plan
          </th>
          {table.terms.map((term) => (
            <th key={term} scope="col" className="py-3 pl-3 text-right font-semibold">
              {term}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-500/20">
        {table.rows.map((row) => (
          <tr key={row.plan}>
            <th scope="row" className="py-3.5 pr-2 font-medium">
              {row.plan}
              {row.note ? <span className="block font-normal text-ink-muted">{row.note}</span> : null}
            </th>
            {row.prices.map((price, i) => (
              <td key={table.terms[i]} className="py-3.5 pl-3 text-right align-top">
                {price === undefined ? (
                  <span className="text-ink-muted">n/a</span>
                ) : (
                  <span className="font-display text-lg font-medium text-slate-800 sm:text-xl">
                    {formatPrice(price)}
                  </span>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
