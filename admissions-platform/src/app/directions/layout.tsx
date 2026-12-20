import type { Metadata, Viewport } from "next";
import "./base.css";

/**
 * Root layout for the homepage design studies. It is separate from the site's own root layout
 * (src/app/[locale]/layout.tsx) on purpose: no site header, footer, tokens or scripts, so each
 * direction is judged on its own fonts, colours and layout. Never indexed and never linked from the site.
 */
export const metadata: Metadata = {
  title: { default: "Homepage directions", template: "%s · Trailmark Admissions design preview" },
  description: "Three design directions for the Trailmark Admissions homepage. Internal preview, not the live site.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function DirectionsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
