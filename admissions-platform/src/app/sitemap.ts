import type { MetadataRoute } from "next";
import { brand } from "@/brand.config";
import { legal } from "@/content/en/legal";
import { resources } from "@/content/en/resources";
import { serviceMeta } from "@/content/en/services";
import { founders } from "@/data/founders";
import { hreflangAlternates, locales } from "@/i18n/config";
import { colleges, dataset } from "@/lib/colleges";

/** Every public page in every language, each listing its translations. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/about",
    "/founders",
    ...founders.map((f) => `/founders/${f.slug}`),
    "/methodology",
    "/how-it-works",
    "/services",
    ...Object.keys(serviceMeta).map((s) => `/services/${s}`),
    "/pricing",
    "/parents",
    "/students",
    "/international",
    "/colleges",
    ...colleges.map((c) => `/colleges/${c.slug}`),
    "/data-methodology",
    "/photo-credits",
    "/tools",
    "/tools/readiness",
    "/tools/timeline",
    "/tools/score-planner",
    "/tools/checklist",
    "/resources",
    ...resources.articles.map((a) => `/resources/${a.slug}`),
    "/faq",
    "/book",
    "/contact",
    ...Object.keys(legal.docs).map((d) => `/legal/${d}`),
    "/legal/privacy-requests",
  ];
  const abs = (p: string) => `${brand.siteUrl}${p}`;
  return paths.flatMap((path) => {
    const languages = Object.fromEntries(Object.entries(hreflangAlternates(path)).map(([lang, p]) => [lang, abs(p)]));
    return locales.map((locale) => ({
      url: abs(`/${locale}${path === "/" ? "" : path}`),
      lastModified: path.startsWith("/colleges") ? dataset.retrieved : undefined,
      changeFrequency: path.startsWith("/colleges") ? ("yearly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path.split("/").length > 2 ? 0.5 : 0.8,
      alternates: { languages },
    }));
  });
}
