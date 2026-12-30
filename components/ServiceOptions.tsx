import type { CSSProperties } from "react";
import type { ServiceOption } from "@/data/types";

/**
 * The choices within a service, such as a junior program's age groups.
 *
 * On a phone it is a short table, one line each: the name on the left, the
 * detail on the right. From 640px the options stand side by side under a
 * rule, as many columns as there are options.
 */
export function ServiceOptions({ options }: { options: ServiceOption[] }) {
  return (
    <dl
      style={{ "--cols": options.length } as CSSProperties}
      className="border-t border-slate-500/20 sm:grid sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))] sm:gap-x-5 sm:border-t-0"
    >
      {options.map((option) => (
        <div
          key={option.name}
          className="flex items-baseline justify-between gap-4 border-b border-slate-500/20 py-3 sm:block sm:border-b-0 sm:border-t-2 sm:border-slate-800 sm:pb-0 sm:pt-3"
        >
          <dt className="text-lg font-semibold text-slate-800">{option.name}</dt>
          <dd className="text-right text-base text-ink-muted sm:mt-0.5 sm:text-left">{option.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
