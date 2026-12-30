/**
 * Typed shapes for every piece of editable content on the site.
 *
 * Phase 1: each shape is backed by a JSON file in /data.
 * Phase 2: the same shapes are backed by Prisma models. Page components read
 * everything through the accessors in /lib/content.ts, so swapping the
 * source must not change the pages.
 *
 * The optional `todo` field is a review note for the owner (always written as
 * "TODO(fred): …"). It is never rendered. Delete it once the fact is confirmed.
 */

export type Reviewable = {
  /** Review note for the owner. Never rendered. */
  todo?: string;
};

/**
 * Demo-only settings (data/demo.json). Not club content, and not a Phase 2
 * model: it goes away when real tournaments and posts replace the samples.
 */
export type DemoSettings = Reviewable & {
  /**
   * The Monday ("YYYY-MM-DD") the sample tournaments and posts were dated
   * for. While it is set, their dates move forward a whole week at a time
   * (see lib/sample-dates.ts) so the demo never shows a stale calendar.
   * Leave it out to show every date exactly as written.
   */
  sampleDatesWrittenFor?: string;
};

export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export const DAYS_OF_WEEK: readonly DayOfWeek[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

/** Wall-clock time in America/New_York, 24-hour "HH:MM". */
export type LocalTime = string;

export type Address = {
  street: string;
  /** Wayfinding hint shown under the street line, e.g. "Behind Publix". */
  landmark?: string;
  city: string;
  state: string;
  zip: string;
};

export type HoursEntry = Reviewable & {
  /** Human label for the range of days, e.g. "Every day" or "Mon–Fri". */
  label: string;
  open: LocalTime;
  close: LocalTime;
};

export type SocialPlatform = "instagram" | "facebook";

export type SocialLink = Reviewable & {
  platform: SocialPlatform;
  /** Display handle, e.g. "@delandtennisclub". */
  handle: string;
  url: string;
};

export type PlaceholderVariant = "court" | "dusk" | "grass" | "clubhouse" | "ball";

/**
 * Phase 1 has no photography: where a photo will go, the site draws a court
 * in its own colours. `alt` describes the photo that is planned for the slot,
 * so the shoot list writes itself. It is not read out while the slot holds a
 * drawing, and becomes the photo's alt text once there is one.
 */
export type PlaceholderImage = {
  variant: PlaceholderVariant;
  alt: string;
};

/**
 * A name laid over the area map. Positions are percentages of the image, so
 * they hold at every size, while the text itself stays a readable size.
 */
export type MapLabel = {
  text: string;
  x: number;
  y: number;
  /**
   * Degrees clockwise, for a road name that runs along its road. A rotated
   * name sits just off the line, on the side its capitals point to.
   */
  rotate?: number;
  /** Which end of the text sits on the point. Default: its middle. */
  anchor?: "start" | "middle" | "end";
  /** A place (a shop people steer by) is set bolder than a road. */
  kind?: "road" | "place";
  /** Leave this one out where the map is drawn small (a phone), with room for fewer names. */
  wideOnly?: boolean;
};

/**
 * The drawn map on the Contact page. scripts/make-map.mjs makes the image
 * and prints its size and the pin position.
 */
export type AreaMap = Reviewable & {
  /** Path of the image under /public. */
  image: string;
  width: number;
  height: number;
  /** Where the club is, as percentages of the image. */
  pin: { x: number; y: number };
  labels: MapLabel[];
  /** The credit the map data's licence asks for, and where it points. */
  credit: string;
  creditUrl?: string;
};

export type SiteInfo = Reviewable & {
  name: string;
  /** Short form for tight spaces (header on small phones, OG image). */
  shortName: string;
  tagline: string;
  /** One-paragraph description used for SEO and the footer. */
  description: string;
  /** Canonical production URL. Overridden by NEXT_PUBLIC_SITE_URL. */
  url: string;
  /** Home page hero copy. */
  hero: Reviewable & {
    eyebrow: string;
    headline: string;
    lede: string;
  };
  /** Phone in E.164, e.g. "+13868379123". The universal identity field. */
  phone: string;
  /** Whether the phone number accepts text messages. */
  phoneAcceptsSms: boolean;
  email: string;
  address: Address;
  /**
   * Posted opening hours, when the club has them. May be empty: this club is
   * open by appointment, so `hoursLabel` carries the answer instead and no
   * clock times are shown anywhere.
   */
  hours: HoursEntry[];
  /** The short answer to "when are you open?", e.g. "Every day, by appointment". */
  hoursLabel: string;
  hoursNote?: string;
  social: SocialLink[];
  links: {
    /** Google Business Profile link ("See what's here" / reviews). */
    googleBusiness: string;
    /** Opens the club in Google Maps. */
    map: string;
    /** Opens turn-by-turn directions to the club. */
    directions: string;
  };
  /** Optional. Without it the Contact page shows the address and map links only. */
  areaMap?: AreaMap;
  owner: Reviewable & {
    name: string;
    firstName: string;
    title: string;
    credentials: string;
    /** Governing bodies the pro belongs to, e.g. "USPTA". */
    affiliations?: string[];
    /** Paragraphs. The first one also introduces the pro on the home page. */
    bio: string[];
  };
  facility: Reviewable & {
    courtCount?: number;
    surface?: string;
    lit: boolean;
    /** Heading of the About section, e.g. "Six clay courts and a new clubhouse". */
    headline?: string;
    /** Two or three short phrases about the club. The About section lists them when there is no `amenities` list. */
    highlights: string[];
    /** The fuller list of what is on site, shown on the About section. */
    amenities?: string[];
  };
  /** What membership includes. The rates themselves are price items (category "membership"). */
  membership: Reviewable & {
    /** Short notes shown under the rates table, e.g. "Payment plans are available." */
    notes: string[];
    benefits: string[];
  };
  /** Framing for the weekly schedule page. The rows are in schedule.json. */
  schedule: Reviewable & {
    /** The season the rows are for, e.g. "Fall 2026". Shown above the schedule. */
    season?: string;
    /** How sessions run, shown under the heading. */
    notes: string[];
  };
};

/** One of the separate things a service is made of: an age group, or something on offer. */
export type ServiceOption = {
  name: string;
  /** A few words: who it is for, or what you get. */
  detail: string;
};

/**
 * A service says its piece with whichever of these it needs: paragraphs,
 * a short table of `options`, a list of `includes`, prices. The Services
 * page lays out what is there, so the sections do not all look alike.
 */
export type Service = Reviewable & {
  id: string;
  name: string;
  /** One line under the name. */
  tagline: string;
  /** Who it is for. Leave it out when the tagline already says. */
  audience?: string;
  /** Paragraphs. Keep them to what `options` and `includes` do not say. */
  description: string[];
  /**
   * The separate choices within the service, such as the age groups of a
   * junior program. Shown as a short table, ahead of the description.
   */
  options?: ServiceOption[];
  /** Bullet points: what else is included. May be empty. */
  includes: string[];
  /** Ids into pricing[] that apply to this service. */
  pricingIds: string[];
  cta: {
    label: string;
    /** "call" | "text" | "email" → resolved against site data; otherwise an href. */
    action: "call" | "text" | "email" | string;
  };
  /**
   * The photo planned for this service. The Services page shows nothing in
   * its place until there is one: a drawing per section read as filler.
   */
  image: PlaceholderImage;
};

/**
 * "membership" items are the membership rates: `name` is who the rate covers
 * ("Single", "Family"), `unit` is the term ("3 months") and `description` is
 * an optional qualifier ("55 and over"). The site lays them out as one table
 * (see lib/pricing.ts).
 */
export type PricingCategory = "pass" | "court" | "lesson" | "clinic" | "program" | "membership";

export type PriceItem = Reviewable & {
  id: string;
  name: string;
  category: PricingCategory;
  /** USD. Whole dollars. */
  price: number;
  /** e.g. "5 visits", "per hour", "per person". */
  unit: string;
  description?: string;
  details?: string[];
  /** Featured items get the big treatment (ACE PASS). */
  featured?: boolean;
  /** For passes: number of visits included. */
  visits?: number;
};

export type ScheduleKind = "clinic" | "lesson" | "league" | "social" | "junior" | "open";

export type ScheduleEntry = Reviewable & {
  id: string;
  day: DayOfWeek;
  start: LocalTime;
  /** Optional: leagues and drop-in play are published with a start time only. */
  end?: LocalTime;
  activity: string;
  /**
   * Optional. The club's flyer does not assign courts, so the schedule
   * leaves this out; the Court column (and the court line on phones)
   * only renders when an entry has one.
   */
  court?: string;
  kind: ScheduleKind;
  /** Level, age group, price pointer, or anything else worth knowing. */
  notes?: string;
};

export type PostSource = "instagram" | "club";

export type Post = Reviewable & {
  id: string;
  source: PostSource;
  /** ISO 8601 in UTC. Rendered in America/New_York. */
  publishedAt: string;
  body: string;
  /** Link to the original post (Instagram permalink in Phase 2). */
  permalink?: string;
  image: PlaceholderImage;
};

/**
 * There is no stored open/closed flag. An event is open while
 * `registrationCloses` is today or later in America/New_York — see
 * getUpcomingTournaments in lib/content.ts.
 */
export type Tournament = Reviewable & {
  id: string;
  name: string;
  /** Calendar dates, "YYYY-MM-DD", local to the club. */
  startDate: string;
  endDate?: string;
  registrationCloses: string;
  format: string;
  divisions: string[];
  /** USD per player per event. */
  entryFee: number;
  entryFeeNote?: string;
  description: string;
};

/** What the application form submits. Phone (E.164) is the primary contact. */
export type TournamentApplication = {
  fullName: string;
  phone: string;
  email?: string;
  tournamentId: string;
  division: string;
  partnerName?: string;
  level?: string;
  notes?: string;
  /** ISO 8601 in UTC. */
  submittedAt: string;
};
