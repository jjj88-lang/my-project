/**
 * Non-translatable founder facts. Everything here comes from the founders'
 * own résumés or was reported by the founders directly; nothing is inferred.
 * Public display rules (confirmed by the founders, Dec 2026): test scores and
 * named honors are shown; GPA and class rank are not.
 *
 * Scores: on 7 December 2026 a founder reported ACT 36 for Justin and SAT 1600 for Taiyo
 * and for Brian. Taiyo's ACT 36 and Brian's IB 43/45 come from their résumés and stay on
 * their profiles. All scores are self-reported; none was checked against a score report.
 *
 * Contact details: on 6 December 2026 the founders asked for these phone numbers and
 * email addresses to be published on the site. Nothing else from a résumé goes here.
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
  /** Published at the founders' request. `tel` is the same number in international form for links. */
  contact: { phone: string; tel: string; email: string };
}

export const founders: FounderRecord[] = [
  {
    slug: "justin-jeon",
    name: "Justin Jeon",
    firstName: "Justin",
    initials: "JJ",
    photo: "/images/founders/justin-jeon.jpg",
    photoPosition: "50% 20%",
    score: { label: "ACT", value: "36" },
    admitted: ["Cornell", "UCLA", "UC Berkeley", "Case Western Reserve", "UW–Madison"],
    origin: { city: "Topeka, Kansas", lat: 39.05, lon: -95.68 },
    contact: { phone: "785-409-0871", tel: "+17854090871", email: "jjj88@cornell.edu" },
  },
  {
    slug: "taiyo-perlman",
    name: "Taiyo Perlman",
    firstName: "Taiyo",
    initials: "TP",
    photo: "/images/founders/taiyo-perlman.jpg",
    photoPosition: "50% 25%",
    score: { label: "SAT", value: "1600" },
    admitted: ["Cornell", "Georgia Tech", "Michigan", "UNC–Chapel Hill"],
    origin: { city: "New York City", lat: 40.71, lon: -74.01 },
    contact: { phone: "203-561-1039", tel: "+12035611039", email: "tdp46@cornell.edu" },
  },
  {
    slug: "brian-lee",
    name: "Brian Lee",
    firstName: "Brian",
    initials: "BL",
    photo: null,
    score: { label: "SAT", value: "1600" },
    // Only Cornell has been confirmed so far; add the rest once Brian supplies them.
    admitted: ["Cornell"],
    origin: { city: "Jakarta, Indonesia", lat: -6.21, lon: 106.85 },
    contact: { phone: "607-379-5875", tel: "+16073795875", email: "bjl235@cornell.edu" },
  },
];

export const founderBySlug = (slug: string) => founders.find((f) => f.slug === slug);
