import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { photoCredit } from "@/components/site/HeroPhoto";
import { photoBySlug } from "@/lib/photos";
import "./scene.css";

/**
 * A section's opening set over a held campus photograph, full width: the wide shot that breaks a long
 * run of text. Put the section's title inside it and carry the rest of the section on the ground below.
 * The line that names and credits the photograph is added under the words.
 *
 * `from` and `to` are the grounds of what comes before and after, so the picture fades out of one and
 * into the other; `cut` starts it on a hard edge instead (after a sheet of bone).
 */
export function PhotoScene({
  photo: slug,
  dict,
  children,
  cut = false,
  tall = false,
  from = "paper",
  to = "paper",
}: {
  photo: string;
  dict: Dictionary;
  children: ReactNode;
  cut?: boolean;
  tall?: boolean;
  from?: "paper" | "paper-2";
  to?: "paper" | "paper-2";
}) {
  const photo = photoBySlug(slug);
  const grounds = { "--scene-from": `var(--color-${from})`, "--scene-to": `var(--color-${to})` } as CSSProperties;
  return (
    <div className={`scene${cut ? " scene--cut" : ""}${tall ? " scene--tall" : ""}`} style={grounds}>
      {photo ? (
        <div className="scene__pic">
          {/* Decorative here: the line under the words names the place and the photographer in text. */}
          <Image src={photo.file} alt="" fill quality={60} sizes="(max-width: 899px) 70vw, 100vw" className="drift" style={{ objectPosition: photo.focus }} />
        </div>
      ) : null}
      <div className="container-x scene__words">
        {children}
        {photo ? <p className="scene__credit">{photoCredit(photo, dict).line}</p> : null}
      </div>
    </div>
  );
}
