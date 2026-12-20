import "../globals.css";
import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { brand } from "@/brand.config";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { SystemStrings } from "@/components/site/SystemStrings";
import { hasLocale, hreflangAlternates, localeMeta, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// Fonts are downloaded at build time and served from our own origin, so nothing
// is requested from Google (or any third party) when a visitor loads the site.
// Two families: a condensed face for title-card headlines, a grotesque for everything else.
// The automatic fallback is tuned for regular lower-case text; headlines are bold capitals, so globals.css declares a closer one.
const sofia = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-sofia", display: "swap", adjustFontFallback: false });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: brand.theme.paper,
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    metadataBase: new URL(brand.siteUrl),
    title: { default: dict.site.meta.title, template: dict.site.meta.titleTemplate },
    description: dict.site.meta.description,
    applicationName: brand.name,
    alternates: { canonical: `/${locale}`, languages: hreflangAlternates("/") },
    openGraph: {
      type: "website",
      siteName: brand.name,
      locale: localeMeta[locale].og,
      title: dict.site.meta.title,
      description: dict.site.meta.description,
    },
    twitter: { card: "summary_large_image" },
    // Preview builds must never be indexed.
    robots: brand.stage === "production" ? { index: true, follow: true } : { index: false, follow: false },
    formatDetection: { telephone: false },
  };
}

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  return (
    // --ribbon tells a full-screen opening how much of the first screen the preview ribbon takes.
    <html lang={localeMeta[locale].htmlLang} className={`${sofia.variable} ${hanken.variable}`} style={brand.stage === "preview" ? ({ "--ribbon": "1.75rem" } as CSSProperties) : undefined}>
      {/* Korean and Chinese headlines have a display face of their own, cut down to the characters the site uses
          (scripts/build-display-fonts.mjs). Only those two languages load it. */}
      {locale === "ko" || locale === "zh" ? (
        <head>
          <link rel="preload" as="font" type="font/woff2" href={`/fonts/display-${locale}-core.woff2`} crossOrigin="anonymous" />
          <link rel="stylesheet" href={`/fonts/display-${locale}.css`} />
        </head>
      ) : null}
      <body className="flex min-h-dvh flex-col">
        {brand.stage === "preview" ? (
          <div className="no-print flex h-7 items-center justify-center overflow-hidden whitespace-nowrap border-b border-line bg-card px-4 text-xs text-muted">
            <strong className="font-semibold text-ink/90">{dict.site.preview.ribbon}.</strong>
            <span className="ml-1.5 hidden truncate md:inline">{dict.site.preview.detail}</span>
          </div>
        ) : null}
        <Header locale={locale} dict={dict} />
        <main id="main" className="flex-1">
          <SystemStrings value={{ notFound: dict.app.notFound, failure: dict.app.failure }}>{children}</SystemStrings>
        </main>
        <Footer locale={locale} dict={dict} />
      </body>
    </html>
  );
}
