import type { SiteInfo } from "@/data/types";

/**
 * The address this deployment was told it lives at, if anyone told it.
 *
 * 1. NEXT_PUBLIC_SITE_URL, set by hand, wins everywhere.
 * 2. VERCEL_PROJECT_PRODUCTION_URL, which Vercel sets on every deployment
 *    (without a protocol): the project's production domain. That is the
 *    *.vercel.app address while this is a demo, and the club's own domain
 *    once it is attached to the project.
 */
function configuredOrigin(): string | undefined {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return undefined;
}

/**
 * Base URL for absolute links (Open Graph, sitemap, robots, JSON-LD). Falls
 * back to the club's domain from /data when nothing is configured.
 */
export function getSiteUrl(site: SiteInfo): URL {
  return new URL(configuredOrigin() ?? site.url);
}

const bareHost = (url: URL) => url.host.replace(/^www\./, "");

/**
 * True only for the production deployment on the club's own domain
 * (`url` in data/site.json, with or without "www.").
 *
 * Everything else is a demo or a preview: it shows sample content under the
 * club's name, so it must stay out of search results. Search engines get
 * "noindex" there, and no sitemap. Nothing needs switching at launch: once
 * the club's domain is the Vercel project's production domain (or
 * NEXT_PUBLIC_SITE_URL names it), this turns true on the next deploy.
 */
export function isLiveSite(site: SiteInfo): boolean {
  const origin = configuredOrigin();
  if (!origin) return false;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return false;
  return bareHost(new URL(origin)) === bareHost(new URL(site.url));
}
