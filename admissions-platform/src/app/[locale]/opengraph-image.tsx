import { ImageResponse } from "next/og";
import { brand } from "@/brand.config";
import { home } from "@/content/en/home";
import { site } from "@/content/en/site";
import { locales } from "@/i18n/config";

export const alt = `${brand.name} — ${brand.descriptor}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/** Share card. Latin text only, so it renders identically for every language without shipping CJK fonts. */
export default function OpenGraphImage() {
  const { paper, ink, lamp, muted } = brand.theme;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: paper, color: ink, padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="56" height="56" viewBox="0 0 32 32">
            <rect x="8.5" y="16.5" width="6.5" height="10.5" fill={ink} />
            <rect x="17" y="5" width="6.5" height="10.5" fill={lamp} />
          </svg>
          <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase" }}>{brand.legalName}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 0.98, letterSpacing: -2, textTransform: "uppercase", maxWidth: 1000 }}>{home.hero.titleA}</div>
          <div style={{ marginTop: 22, fontSize: 46, fontWeight: 700, color: lamp, textTransform: "uppercase" }}>{home.hero.titleB}</div>
          <div style={{ marginTop: 30, fontSize: 24, color: muted }}>{`${site.common.independent.split(". ")[0]}.`}</div>
        </div>
      </div>
    ),
    size,
  );
}
