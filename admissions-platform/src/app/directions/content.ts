import "server-only";
import { brand } from "@/brand.config";
import { en } from "@/content/en";
import { founders } from "@/data/founders";
import { colleges } from "@/lib/colleges";
import { photoBySlug, type CampusPhoto } from "@/lib/photos";

/**
 * Words and facts for the three homepage design directions under /directions.
 *
 * Everything here is read from the same sources the live homepage uses (the English
 * dictionary, src/data/founders.ts and the campus photo records), so a direction can change
 * how the page looks but not what it says. The directions are English-only design studies:
 * unlinked, never indexed, and not part of the translated site.
 */
const to = (path: string) => `/en${path === "/" ? "" : path}`;

const admittedOrder = [...new Set(founders.flatMap((f) => f.admitted))];

/** Display name on the founders' own lists → college slug, so each admitted college can show its photograph. */
const admittedSlug: Record<string, string> = {
  Cornell: "cornell",
  UCLA: "ucla",
  "UC Berkeley": "uc-berkeley",
  "Case Western Reserve": "case-western",
  "UW–Madison": "wisconsin",
  "Georgia Tech": "georgia-tech",
  Michigan: "michigan",
  "UNC–Chapel Hill": "unc-chapel-hill",
};

export interface PhotoWithCredit {
  photo: CampusPhoto;
  /** "McGraw Tower and Uris Library, Cornell University" */
  caption: string;
  /** "Photo: P. Hughes, CC BY 4.0" */
  credit: string;
}

export function campus(slug: string): PhotoWithCredit {
  const photo = photoBySlug(slug);
  if (!photo) throw new Error(`No campus photograph record for "${slug}"`);
  const college = colleges.find((c) => c.slug === photo.college);
  return {
    photo,
    caption: en.home.why.photoCaption.replace("{subject}", photo.subject).replace("{college}", college?.name ?? ""),
    credit: en.home.hero.credit.replace("{author}", photo.author).replace("{license}", photo.license),
  };
}

/** The first two sentences of the standing disclaimer, for the first screen of each study. */
const independentShort = en.site.common.independent.split(". ").slice(0, 2).join(". ") + ".";

export const copy = {
  brand: brand.legalName,
  independentShort,
  nav: [
    { label: en.site.nav.services, href: to("/services") },
    { label: en.site.nav.founders, href: to("/founders") },
    { label: en.site.nav.colleges, href: to("/colleges") },
    { label: en.site.nav.pricing, href: to("/pricing") },
  ],
  book: { label: en.site.nav.book, short: en.site.nav.bookShort, href: to("/book") },
  hero: {
    titleA: en.home.hero.titleA,
    titleB: en.home.hero.titleB,
    founded: en.home.hero.eyebrow,
    body: en.home.hero.body,
    reassurance: en.home.hero.reassurance,
    facts: en.home.hero.facts,
  },
  founders: {
    title: en.home.founders.title,
    body: en.home.founders.body,
    cta: { label: en.home.founders.cta, href: to("/founders") },
    from: en.founders.page.from,
    photoPending: en.founders.page.photoPending,
    people: founders.map((f) => {
      const t = en.founders.people[f.slug];
      return {
        slug: f.slug,
        name: f.name,
        firstName: f.firstName,
        initials: f.initials,
        photo: f.photo,
        photoPosition: f.photoPosition ?? "50% 30%",
        score: f.score,
        origin: t.origin,
        role: t.role,
        headline: t.headline,
        href: to(`/founders/${f.slug}`),
        profileLabel: en.founders.page.profileCta.replace("{name}", f.firstName),
      };
    }),
  },
  admits: {
    label: en.home.admits.label,
    note: en.home.admits.note,
    names: admittedOrder,
    photos: admittedOrder.map((name) => ({ name, ...campus(admittedSlug[name]) })),
  },
  firstSession: {
    title: en.home.firstSession.title,
    body: en.home.firstSession.body,
    aside: en.home.firstSession.aside,
    contact: { label: en.site.nav.contact, href: to("/contact") },
  },
  footer: {
    independent: en.site.common.independent,
    noGuarantee: en.site.common.noGuarantee,
    photoCredits: { label: en.site.footer.photoCredits, href: to("/photo-credits") },
    home: { label: en.site.nav.home, href: to("/") },
  },
} as const;

/** The three studies, in the order they are shown. */
export const directions = [
  { slug: "cinematic", letter: "A", name: "Blue Hour", line: "Dark and cinematic: one photograph, film-title type, a held scene that plays as you scroll." },
  { slug: "editorial", letter: "B", name: "The Feature", line: "A magazine feature: large photographs, headline serif, captions and credits set like print." },
  { slug: "bold", letter: "C", name: "Blaze", line: "Bold and modern: one trail-blaze orange, oversized type, lines that step and slide." },
] as const;

export type DirectionSlug = (typeof directions)[number]["slug"];
