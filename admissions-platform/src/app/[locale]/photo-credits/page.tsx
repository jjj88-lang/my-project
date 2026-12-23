import Image from "next/image";
import { Out, PageHero, Section, fmt } from "@/components/ui/primitives";
import { collegeBySlug } from "@/lib/colleges";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { campusPhotos } from "@/lib/photos";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/photo-credits", dict.site.photoCredits.title, dict.site.photoCredits.body);
}

/** Credit, licence and source for every campus photograph on the site, as the licences require. */
export default async function PhotoCreditsPage({ params }: LocaleParams) {
  const { dict } = await loadLocale(params);
  const t = dict.site.photoCredits;
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Section>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {campusPhotos.map((p) => {
            const college = collegeBySlug(p.college);
            return (
              <li key={p.slug} className="card-x overflow-hidden">
                <div className="relative aspect-[3/2] bg-sage">
                  <Image src={p.file} alt={fmt(dict.home.why.photoCaption, { subject: p.subject, college: college?.name ?? "" })} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" style={{ objectPosition: p.focus }} />
                </div>
                <div className="p-5 text-sm leading-relaxed">
                  <h2 className="text-base font-semibold">{college?.name}</h2>
                  <p className="text-muted">{p.subject}</p>
                  <p className="mt-3">{fmt(t.by, { author: p.author })}</p>
                  <p>
                    {t.license}:{" "}
                    {p.licenseUrl ? (
                      <a href={p.licenseUrl} target="_blank" rel="noopener noreferrer license" className="link-underline text-lamp">
                        {p.license}
                      </a>
                    ) : (
                      p.license
                    )}
                  </p>
                  <p className="text-muted">{p.modified === "Resized" ? t.resized : t.cropped}</p>
                  <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="link-underline mt-1 inline-flex min-h-11 items-center gap-1.5 text-lamp">
                    {t.source} <Out />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted">{t.note}</p>
      </Section>
    </>
  );
}
