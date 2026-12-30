import Image from "next/image";
import Link from "next/link";
import type { SiteInfo } from "@/data/types";
import { BOOK_HREF } from "@/lib/nav";
import { telHref } from "@/lib/phone";
import { PhoneIcon } from "@/components/Icons";
import { ButtonLink } from "@/components/ButtonLink";
import { NavLinks } from "@/components/NavLinks";
import logo from "@/public/logo.png";

/**
 * Sticky on every screen size. On phones and tablets it is two rows:
 * wordmark plus the Call and Book actions, then the five page links. From
 * lg the same nav sits between them in a single row; an upright tablet
 * (768 to 834px) has no room for that without stacking the club's name on
 * three lines. Dark blue-gray background
 * (the club's own header color, darkened for AA white text) with the club
 * logo carrying the brand instead of a text wordmark.
 *
 * The top row has to hold on every phone, including the 320px and 375px
 * widths that iOS Display Zoom and Android's larger display sizes report,
 * which is what many older readers use. So the two buttons never wrap, they
 * give up a little side padding under 400px, and under 375px the second one
 * reads "Book" (its full name stays for screen readers). The brand link
 * keeps 12px clear on its right, so the short name stacks on two lines
 * rather than running up against the Call button.
 */
export function SiteHeader({ site }: { site: SiteInfo }) {
  return (
    <header className="on-dark sticky top-0 z-40 border-b border-black/15 bg-header backdrop-blur-md">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto] items-center px-4 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:gap-x-6">
        <Link
          href="/"
          className="row-start-1 flex min-h-14 items-center gap-2.5 py-2 pr-3 lg:min-h-16 lg:pr-0"
          aria-label={`${site.name} home`}
        >
          <Image
            src={logo}
            alt=""
            priority
            sizes="(min-width: 40rem) 44px, 40px"
            className="h-10 w-10 shrink-0 sm:h-11 sm:w-11"
          />
          <span className="text-[1.2rem] font-semibold leading-none tracking-tight text-white sm:text-[1.35rem]">
            <span className="sm:hidden">{site.shortName}</span>
            <span className="hidden sm:inline">{site.name}</span>
          </span>
        </Link>

        <div className="col-start-2 row-start-1 flex items-center gap-2 lg:col-start-3">
          <ButtonLink
            href={telHref(site.phone)}
            variant="onDark"
            className="whitespace-nowrap max-[400px]:px-3"
            external
          >
            <PhoneIcon className="h-4.5 w-4.5" />
            Call
          </ButtonLink>
          <ButtonLink href={BOOK_HREF} variant="primary" className="whitespace-nowrap max-[400px]:px-3.5">
            <span>
              Book<span className="max-[375px]:sr-only"> a court</span>
            </span>
          </ButtonLink>
        </div>

        <NavLinks className="col-span-2 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1" />
      </div>
    </header>
  );
}
