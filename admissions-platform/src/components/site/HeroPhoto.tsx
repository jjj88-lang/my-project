import Image from "next/image";
import type { Dictionary } from "@/i18n/dictionaries";
import { fmt, type HeroMedia } from "@/components/ui/primitives";
import { collegeBySlug } from "@/lib/colleges";
import { photoBySlug, type CampusPhoto } from "@/lib/photos";

/** "McGraw Tower and Uris Library, Cornell University. Photo: P. Hughes, CC BY 4.0. Shown darkened and cropped." */
export function photoCredit(photo: CampusPhoto, dict: Dictionary) {
  const college = collegeBySlug(photo.college);
  const caption = fmt(dict.home.why.photoCaption, { subject: photo.subject, college: college?.name ?? "" });
  const credit = fmt(dict.home.hero.credit, { author: photo.author, license: photo.license });
  return { caption, line: `${caption}. ${credit}. ${dict.site.common.photoTreated}` };
}

/**
 * A campus photograph held dark behind a page header (pass it as PageHero's `media`).
 * Give one photograph, or several in order of preference: the first one in the library is used.
 * Returns nothing when none is there, and PageHero then sets the title on the plain ground.
 */
export function heroPhoto(slug: string | string[], dict: Dictionary): HeroMedia | undefined {
  const photo = [slug].flat().map(photoBySlug).find(Boolean);
  if (!photo) return undefined;
  const { line } = photoCredit(photo, dict);
  return {
    // Decorative here: the line under the header names the place and the photographer in text.
    image: <Image src={photo.file} alt="" fill quality={60} loading="eager" fetchPriority="high" sizes="(max-width: 899px) 70vw, 100vw" className="still settle object-cover" style={{ objectPosition: photo.focus }} />,
    credit: line,
  };
}
