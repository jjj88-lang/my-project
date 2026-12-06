import raw from "@/data/campus-photos.json";

/**
 * Campus photographs from Wikimedia Commons, each under an open licence that requires credit.
 * The credit for every photograph is shown on /photo-credits; do not add an image here without
 * its author, licence and source page.
 */
export interface CampusPhoto {
  /** File slug: a college slug, or a college slug with a number for extra views ("cornell-2"). */
  slug: string;
  college: string;
  file: string;
  width: number;
  height: number;
  subject: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** CSS object-position that keeps the subject in view when the image is cropped. */
  focus: string;
  modified: string;
}

export const campusPhotos = raw as CampusPhoto[];
export const photoBySlug = (slug: string) => campusPhotos.find((p) => p.slug === slug);
/** The main photograph for a college, if we have one. */
export const photoFor = (collegeSlug: string) => photoBySlug(collegeSlug) ?? campusPhotos.find((p) => p.college === collegeSlug);
