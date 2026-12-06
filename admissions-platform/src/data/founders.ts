/**
 * Non-translatable founder facts. Everything here comes from the founders'
 * own résumés or was reported by the founders directly; nothing is inferred.
 * Public display rules (confirmed by the founders, Dec 2026): test scores and
 * named honors are shown; GPA, class rank and contact details are not.
 */
export type FounderSlug = "justin-jeon" | "taiyo-perlman" | "brian-lee";

export interface FounderRecord {
  slug: FounderSlug;
  name: string;
  firstName: string;
  initials: string;
  /** Path under /public, or null until an approved photo is supplied. */
  photo: string | null;
  photoPosition?: string;
  score: { label: string; value: string };
  /** Colleges the founder reports being admitted to. Founder-reported; not client outcomes. */
  admitted: string[];
  origin: { city: string; lat: number; lon: number };
}

export const founders: FounderRecord[] = [
  {
    slug: "justin-jeon",
    name: "Justin Jeon",
    firstName: "Justin",
    initials: "JJ",
    photo: "/images/founders/justin-jeon.jpg",
    photoPosition: "50% 20%",
    score: { label: "ACT", value: "35" },
    admitted: ["Cornell", "UCLA", "UC Berkeley", "Case Western Reserve", "UW–Madison"],
    origin: { city: "Topeka, Kansas", lat: 39.05, lon: -95.68 },
  },
  {
    slug: "taiyo-perlman",
    name: "Taiyo Perlman",
    firstName: "Taiyo",
    initials: "TP",
    photo: "/images/founders/taiyo-perlman.jpg",
    photoPosition: "50% 25%",
    score: { label: "ACT", value: "36" },
    admitted: ["Cornell", "Georgia Tech", "Michigan", "UNC–Chapel Hill"],
    origin: { city: "New York City", lat: 40.71, lon: -74.01 },
  },
  {
    slug: "brian-lee",
    name: "Brian Lee",
    firstName: "Brian",
    initials: "BL",
    photo: null,
    score: { label: "IB", value: "43/45" },
    // Only Cornell has been confirmed so far; add the rest once Brian supplies them.
    admitted: ["Cornell"],
    origin: { city: "Jakarta, Indonesia", lat: -6.21, lon: 106.85 },
  },
];

export const founderBySlug = (slug: string) => founders.find((f) => f.slug === slug);
