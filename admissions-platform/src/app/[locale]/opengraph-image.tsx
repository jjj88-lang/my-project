import { ImageResponse } from "next/og";
import { brand } from "@/brand.config";
import { locales } from "@/i18n/config";

export const alt = `${brand.name} — ${brand.descriptor}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/** Share card. Latin text only, so it renders identically for every language without shipping CJK fonts. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0a0e18", color: "#f7f4ee", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="64" height="64" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="13.5" fill="none" stroke="#f7f4ee" strokeOpacity="0.35" strokeWidth="1" />
            <circle cx="16" cy="16" r="7.5" fill="none" stroke="#f7f4ee" strokeOpacity="0.7" strokeWidth="1" />
            <circle cx="16" cy="16" r="1.6" fill="#f7f4ee" />
            <circle cx="21.3" cy="10.7" r="3.1" fill="#e4572e" />
          </svg>
          <div style={{ fontSize: 44, letterSpacing: -1 }}>{brand.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>We just went through it. Now we&apos;re here to guide you through it.</div>
          <div style={{ marginTop: 28, fontSize: 30, color: "#e4572e" }}>{brand.descriptor}</div>
        </div>
      </div>
    ),
    size,
  );
}
