/** Shared Tailwind classes for the /admin-preview forms and cards, so the schedule and pricing editors read as one system. */
export const adminInputClass =
  "block w-full min-h-11 rounded-lg border border-slate-500/30 bg-white px-3 text-base text-ink placeholder:text-ink-muted/70 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/25 aria-[invalid=true]:border-slate-800 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-slate-800/25";

export const adminLabelClass = "block text-base font-semibold text-ink-muted";

export const adminCardClass = "rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgb(16_22_26/0.08)] ring-1 ring-slate-500/15";

export const adminFormCardClass = "rounded-2xl bg-aqua-100 p-4 ring-1 ring-inset ring-slate-500/25";

/** A row's Edit or Remove button: an icon with its word, at least 44px tall, in ButtonLink's "quiet" treatment. */
export const adminRowButtonClass =
  "inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 text-base font-semibold text-ink ring-1 ring-inset ring-slate-500/40 transition-colors hover:bg-sage-100 active:bg-aqua-100";

/** The "yes, remove it" button. Dark, not red: red is kept for the one accent heading and form errors. */
export const adminRemoveButtonClass =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-slate-800 px-4 text-base font-semibold text-white transition-colors hover:bg-slate-900";

/** A text link on a line of its own, e.g. "See the public schedule". Tall enough to tap. */
export const adminTextLinkClass =
  "inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-ink underline decoration-slate-500/50 underline-offset-4 hover:decoration-slate-800";
