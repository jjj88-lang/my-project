import Image from "next/image";
import type { Dictionary } from "@/i18n/dictionaries";
import { fmt } from "@/components/ui/primitives";
import { collegeBySlug } from "@/lib/colleges";
import { photoBySlug } from "@/lib/photos";

/**
 * A campus photograph for the frame on the right of a page header (pass it as PageHero's `media`).
 * Renders nothing when the photograph is not in the library, and PageHero then lays out without a frame.
 */
export function heroPhoto(slug: string, dict: Dictionary) {
  const photo = photoBySlug(slug);
  if (!photo) return undefined;
  const college = collegeBySlug(photo.college);
  const caption = fmt(dict.home.why.photoCaption, { subject: photo.subject, college: college?.name ?? "" });
  return (
    <>
      <Image src={photo.file} alt={caption} fill preload sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" style={{ objectPosition: photo.focus }} />
      <span className="absolute bottom-3 left-3 right-3 flex">
        <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm">{caption}</span>
      </span>
    </>
  );
}
