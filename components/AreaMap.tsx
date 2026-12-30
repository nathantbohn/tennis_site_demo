import Image from "next/image";
import type { CSSProperties } from "react";
import type { MapLabel, SiteInfo } from "@/data/types";
import { ExternalIcon } from "@/components/Icons";

/**
 * Text sits on a soft halo of the map's ground colour, so a name stays
 * readable where it crosses a road or a building.
 */
const halo = "[text-shadow:0_0_2px_#e6f1ed,0_0_2px_#e6f1ed,0_0_4px_#e6f1ed,0_0_6px_#e6f1ed]";

const anchorShift = { start: "0", middle: "-50%", end: "-100%" } as const;
const anchorOrigin = { start: "left center", middle: "center", end: "right center" } as const;

function labelStyle(label: MapLabel): CSSProperties {
  const anchor = label.anchor ?? "middle";
  // A name that follows its road is lifted off the line by about its own
  // height, so the road stays visible beside it.
  const along = label.rotate === undefined ? "" : ` rotate(${label.rotate}deg) translateY(-0.95em)`;
  return {
    left: `${label.x}%`,
    top: `${label.y}%`,
    transform: `translate(${anchorShift[anchor]}, -50%)${along}`,
    transformOrigin: anchorOrigin[anchor],
  };
}

/**
 * The area map on the Contact page: a drawn image (public/map.svg, made by
 * scripts/make-map.mjs) with the road and place names laid over it as real
 * text, so they are the same readable size on a phone and on a desktop.
 * What shows depends on the width of the map itself, not of the screen
 * (container queries): `wideOnly` names appear once the map is 32rem wide.
 *
 * The whole map is one link to Google Maps. It is a picture, not an embedded
 * map: nothing to load from a third party, and a finger scrolling the page
 * never gets caught in it.
 */
export function AreaMap({ site }: { site: SiteInfo }) {
  const map = site.areaMap;
  if (!map) return null;
  const { address } = site;
  const alt = `Map showing ${site.name} at ${address.street}, ${address.city}${
    address.landmark ? `. ${address.landmark}` : ""
  }.`;
  return (
    <figure>
      <a
        href={site.links.map}
        target="_blank"
        rel="noopener noreferrer"
        className="@container relative block overflow-hidden rounded-[2rem] bg-sage-100 shadow-lift ring-1 ring-inset ring-slate-500/20"
        style={{ aspectRatio: `${map.width} / ${map.height}` }}
      >
        <Image
          src={map.image}
          alt={alt}
          fill
          unoptimized
          sizes="(min-width: 48rem) 40rem, 100vw"
          className="object-cover"
        />
        <span aria-hidden="true">
          {map.labels.map((label) => (
            <span
              key={`${label.text}-${label.x}-${label.y}`}
              style={labelStyle(label)}
              className={`absolute whitespace-nowrap text-sm leading-none text-slate-800 @xl:text-base @xl:leading-none ${halo} ${
                label.kind === "place" ? "font-semibold" : "font-medium"
              } ${label.wideOnly ? "hidden @lg:block" : ""}`}
            >
              {label.text}
            </span>
          ))}
          <svg
            viewBox="0 0 48 60"
            className="absolute h-10 w-auto -translate-x-1/2 -translate-y-full drop-shadow-md"
            style={{ left: `${map.pin.x}%`, top: `${map.pin.y}%` }}
          >
            <path d="M24 58S4 34 4 21a20 20 0 0 1 40 0c0 13-20 37-20 37Z" fill="#33454a" />
            <circle cx="24" cy="21" r="8" fill="#e5f4c7" />
          </svg>
          {/* Beside the pin, taking only the room the map has to its right. */}
          <span
            className="absolute w-max -translate-y-1/2 rounded-lg bg-slate-800 px-2 py-1.5 text-[0.9375rem] font-semibold leading-tight text-white shadow-lift"
            style={{
              left: `calc(${map.pin.x}% + 1.125rem)`,
              top: `calc(${map.pin.y}% - 1.375rem)`,
              maxWidth: `calc(${100 - map.pin.x}% - 1.625rem)`,
            }}
          >
            {site.name}
          </span>
        </span>
        <span className="absolute bottom-3 right-3 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-base font-semibold text-slate-800 shadow-lift ring-1 ring-inset ring-slate-500/20">
          Open map<span className="sr-only"> in Google Maps</span>
          <ExternalIcon />
        </span>
      </a>
      <figcaption className="mt-2 text-base text-ink-muted">
        {map.creditUrl ? (
          <a
            href={map.creditUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 underline decoration-slate-500/40 underline-offset-4 hover:decoration-slate-800"
          >
            {map.credit}
          </a>
        ) : (
          map.credit
        )}
      </figcaption>
    </figure>
  );
}
