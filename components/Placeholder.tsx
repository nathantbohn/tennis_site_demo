import type { PlaceholderImage } from "@/data/types";
import { CourtLines } from "@/components/CourtLines";

const variantClass: Record<PlaceholderImage["variant"], string> = {
  court: "ph-court",
  dusk: "ph-dusk",
  grass: "ph-grass",
  clubhouse: "ph-clubhouse",
  ball: "ph-ball",
};

const linesOpacity: Record<PlaceholderImage["variant"], string> = {
  court: "opacity-80",
  dusk: "opacity-40",
  grass: "opacity-70",
  clubhouse: "opacity-0",
  ball: "opacity-50",
};

type Props = {
  image: PlaceholderImage;
  className?: string;
  /**
   * Label the slot for the owner: `true` shows "Photo to come" and the shot
   * the slot is waiting for, a string shows that text. Off by default, so the
   * drawing stands on its own.
   */
  note?: boolean | string;
};

/**
 * A court drawn in the site's own colours, where a photograph will go once
 * there is one. It is decoration: assistive tech skips it, because
 * `image.alt` describes the photo that is planned, not the drawing on
 * screen. When a real photo replaces it, that text becomes its alt.
 */
export function Placeholder({ image, className = "", note = false }: Props) {
  return (
    <div aria-hidden="true" className={`relative isolate overflow-hidden ${variantClass[image.variant]} ${className}`}>
      <CourtLines className={`absolute inset-0 h-full w-full ${linesOpacity[image.variant]}`} />
      {note ? (
        <span className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-ink/60 px-2.5 py-1 text-base text-white backdrop-blur-sm">
          {typeof note === "string" ? note : `Photo to come · ${image.alt}`}
        </span>
      ) : null}
    </div>
  );
}
