import Image from "next/image";
import Link from "next/link";
import type { SiteInfo } from "@/data/types";
import { formatTime, todayInClubTimeZone } from "@/lib/format";
import { formatPhone, mailtoHref, smsHref, telHref } from "@/lib/phone";
import { socialLinkLabel } from "@/lib/social";
import { Container } from "@/components/Container";
import { CurrentYear } from "@/components/CurrentYear";
import { EmailText } from "@/components/EmailText";
import { ExternalIcon } from "@/components/Icons";
import logo from "@/public/logo.png";

const linkClass =
  "inline-flex min-h-11 items-center gap-1.5 text-sage-100 underline decoration-sage-100/40 underline-offset-4 hover:decoration-white hover:text-white";

export function SiteFooter({ site }: { site: SiteInfo }) {
  const { address } = site;
  return (
    <footer className="on-dark mt-20 bg-slate-800 text-sage-100">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5">
            <Image src={logo} alt="" sizes="40px" className="h-10 w-10" />
            <span className="text-2xl font-semibold text-white">{site.name}</span>
          </p>
          <p className="mt-3 text-lg font-semibold text-lime-300">{site.tagline}.</p>
          <p className="mt-4 max-w-sm text-base leading-relaxed">{site.description}</p>
        </div>

        <div>
          <h2 className="text-base font-semibold uppercase tracking-[0.14em] text-lime-300">Visit</h2>
          <address className="mt-3 text-base not-italic leading-relaxed">
            {address.street}
            <br />
            {address.city}, {address.state} {address.zip}
            {address.landmark ? (
              <>
                <br />
                <span className="text-sage-100/80">{address.landmark}</span>
              </>
            ) : null}
          </address>
          <a href={site.links.directions} className={`${linkClass} mt-1 text-base`} target="_blank" rel="noopener noreferrer">
            Directions <ExternalIcon className="h-3.5 w-3.5" />
          </a>
        </div>

        <div>
          <h2 className="text-base font-semibold uppercase tracking-[0.14em] text-lime-300">Hours</h2>
          {site.hours.length > 0 ? (
            <dl className="mt-3 text-base leading-relaxed">
              {site.hours.map((h) => (
                <div key={h.label} className="flex justify-between gap-3">
                  <dt>{h.label}</dt>
                  <dd>
                    {formatTime(h.open)} – {formatTime(h.close)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 text-base leading-relaxed">{site.hoursLabel}</p>
          )}
          {site.hoursNote ? <p className="mt-2 text-base leading-relaxed text-sage-100/80">{site.hoursNote}</p> : null}
        </div>

        <div>
          <h2 className="text-base font-semibold uppercase tracking-[0.14em] text-lime-300">Contact</h2>
          <ul className="mt-2 text-base">
            <li>
              <a href={telHref(site.phone)} className={linkClass}>
                {formatPhone(site.phone)}
              </a>
            </li>
            {site.phoneAcceptsSms ? (
              <li>
                <a href={smsHref(site.phone)} className={linkClass}>
                  Text us
                </a>
              </li>
            ) : null}
            <li>
              <a href={mailtoHref(site.email)} className={linkClass}>
                <EmailText email={site.email} />
              </a>
            </li>
            {site.social.map((s) => (
              <li key={s.platform}>
                <a href={s.url} className={linkClass} target="_blank" rel="noopener noreferrer">
                  {socialLinkLabel(s)}
                  <ExternalIcon className="h-3.5 w-3.5" />
                </a>
              </li>
            ))}
            <li>
              <a href={site.links.googleBusiness} className={linkClass} target="_blank" rel="noopener noreferrer">
                Google reviews <ExternalIcon className="h-3.5 w-3.5" />
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-1 py-5 text-base text-sage-100/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear fallback={todayInClubTimeZone().slice(0, 4)} /> {site.name}, {address.city},{" "}
            {address.state}.
          </p>
          {/* Phase 2 turns this into the owner's sign-in. */}
          <Link
            href="/admin-preview"
            className="inline-flex min-h-11 items-center underline decoration-sage-100/40 underline-offset-4 hover:text-white hover:decoration-white"
          >
            Site admin (preview)
          </Link>
        </Container>
      </div>
    </footer>
  );
}
