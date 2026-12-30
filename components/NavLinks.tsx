"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav";

/** The site's one and only navigation. Client-side only for the active state. */
export function NavLinks({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={className}>
      {/*
        15px at every width. Five links at 15px need about 318px of text, so
        the side padding gives way first (2px on a 375px phone, growing as
        the screen does) instead of the type size. Under 375px the letter
        spacing tightens a touch so a 360px phone still gets one row.

        Under 360px (a 320px phone, or a larger one with its display zoomed,
        which many older readers use) five links cannot share a row at a
        readable size. Wrapping left "Contact" alone on a second row and made
        the sticky header a quarter of the screen, so there the "Home" link
        steps aside: the logo and club name beside it already go home.

        From sm the row has room to spare, so the links sit together on the
        left under the club's name instead of spreading edge to edge. From lg
        the header is a single row with the logo and buttons either side. The
        ul's negative margin matches the link padding so the first word lines
        up with the page gutter.
      */}
      <ul className="-mx-0.5 flex flex-wrap items-stretch justify-between min-[390px]:-mx-1 xs:-mx-1.5 sm:justify-start sm:gap-x-8 lg:mx-0 lg:flex-nowrap lg:justify-center lg:gap-x-1">
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <li key={item.href} className={item.href === "/" ? "max-[360px]:hidden" : undefined}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="relative flex min-h-11 items-center whitespace-nowrap px-0.5 text-[0.9375rem] font-medium tracking-tight text-aqua-100 transition-colors hover:text-white aria-[current=page]:text-white after:absolute after:inset-x-0.5 after:bottom-0 after:h-[3px] after:rounded-full after:bg-lime-500 after:opacity-0 after:transition-opacity aria-[current=page]:after:opacity-100 min-[375px]:tracking-normal min-[390px]:px-1 min-[390px]:after:inset-x-1 xs:px-1.5 xs:after:inset-x-1.5 lg:px-3 lg:after:inset-x-2"
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
