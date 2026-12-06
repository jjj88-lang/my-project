/**
 * Service packages and prices.
 *
 * STATUS: PROPOSED. These figures are recommendations awaiting founder approval
 * (see docs/LAUNCH_CHECKLIST.md). While `approved` is false the site labels them
 * as proposed and checkout stays in demo/test mode.
 *
 * Amounts are in US cents and are the only source of truth for checkout:
 * the server reads prices from here, never from the browser.
 */
export const pricingStatus = {
  approved: false,
  currency: "USD" as const,
  lastReviewed: "2026-12-06",
};

export type PackageGroup = "start" | "sessions" | "test" | "essay" | "mentorship";

export interface PackageRecord {
  slug: string;
  group: PackageGroup;
  priceCents: number;
  /** "month" = billed for one month at a time, with no automatic renewal. */
  billing: "free" | "once" | "month";
  sessions: number;
  minutesPerSession: number;
  featured?: boolean;
  /** Purchasable through online checkout (free consultations are booked, not bought). */
  purchasable: boolean;
}

export const packages: PackageRecord[] = [
  { slug: "intro-consultation", group: "start", priceCents: 0, billing: "free", sessions: 1, minutesPerSession: 30, purchasable: false },
  { slug: "single-session", group: "sessions", priceCents: 9500, billing: "once", sessions: 1, minutesPerSession: 60, purchasable: true },
  { slug: "test-prep-6", group: "test", priceCents: 54000, billing: "once", sessions: 6, minutesPerSession: 60, purchasable: true },
  { slug: "test-prep-12", group: "test", priceCents: 102000, billing: "once", sessions: 12, minutesPerSession: 60, featured: true, purchasable: true },
  { slug: "test-prep-20", group: "test", priceCents: 160000, billing: "once", sessions: 20, minutesPerSession: 60, purchasable: true },
  { slug: "personal-statement", group: "essay", priceCents: 69000, billing: "once", sessions: 5, minutesPerSession: 60, featured: true, purchasable: true },
  { slug: "supplements", group: "essay", priceCents: 59000, billing: "once", sessions: 4, minutesPerSession: 60, purchasable: true },
  { slug: "application-review", group: "essay", priceCents: 29000, billing: "once", sessions: 1, minutesPerSession: 45, purchasable: true },
  { slug: "mentorship-monthly", group: "mentorship", priceCents: 38000, billing: "month", sessions: 2, minutesPerSession: 60, purchasable: true },
  { slug: "senior-year", group: "mentorship", priceCents: 340000, billing: "once", sessions: 22, minutesPerSession: 60, featured: true, purchasable: true },
  { slug: "foundation-year", group: "mentorship", priceCents: 360000, billing: "once", sessions: 20, minutesPerSession: 60, purchasable: true },
];

export const packageBySlug = (slug: string) => packages.find((p) => p.slug === slug);

export function formatPrice(cents: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: pricingStatus.currency, maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
}

/**
 * Published competitor price points used for the comparison on the pricing page.
 * Collected from search summaries of the linked pages in December 2026; each one
 * must be re-checked against the live page before public launch (launch blocker).
 */
export const marketReferences = [
  { label: "The Princeton Review — admissions counseling, seven 1-hour meetings", price: "$3,999", url: "https://www.princetonreview.com/college-admissions/college-admission-counseling" },
  { label: "PrepScholar — complete admissions package, up to 7 applications", price: "$9,495", url: "https://www.prepscholar.com/college-admissions-consulting/complete-admissions-package/" },
  { label: "Quad Education — Grade 12 programs", price: "$11,000–$28,000", url: "https://www.quadeducationgroup.com/grade-12" },
  { label: "Spark Admissions — comprehensive packages (class entering fall 2027)", price: "$25,000 / $37,000", url: "https://www.sparkadmissions.com/contact-us/" },
  { label: "Crimson Education — typical budget stated on its pricing page", price: "$40,000–$70,000", url: "https://www.crimsoneducation.org/us/about-us/pricing" },
  { label: "IECA State of the Profession (2022 data) — mean comprehensive package", price: "$6,450", url: "https://www.iecaonline.com/wp-content/uploads/2017/10/IECA-State-of-the-Profession-December-2022.pdf" },
  { label: "IECA State of the Profession (2022 data) — mean hourly rate", price: "$230/hour", url: "https://www.iecaonline.com/wp-content/uploads/2017/10/IECA-State-of-the-Profession-December-2022.pdf" },
] as const;
export const marketReferencesRetrieved = "2026-12-06";
