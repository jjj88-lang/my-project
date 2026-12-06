import "../globals.css";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { brand } from "@/brand.config";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { RevealObserver } from "@/components/site/RevealObserver";
import { SystemStrings } from "@/components/site/SystemStrings";
import { hasLocale, hreflangAlternates, localeMeta, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// Fonts are downloaded at build time and served from our own origin, so nothing
// is requested from Google (or any third party) when a visitor loads the site.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: brand.theme.night,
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
    <html lang={localeMeta[locale].htmlLang} className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks the document as script-capable so scroll reveals can start hidden without hiding content from no-JS visitors. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        {brand.stage === "preview" ? (
          <div className="no-print bg-ember-700 px-4 py-1.5 text-center text-xs text-white">
            <strong className="font-semibold">{dict.site.preview.ribbon}.</strong> <span className="opacity-90">{dict.site.preview.detail}</span>
          </div>
        ) : null}
        <Header locale={locale} dict={dict} />
        <main id="main" className="flex-1">
          <SystemStrings value={{ notFound: dict.app.notFound, failure: dict.app.failure }}>{children}</SystemStrings>
        </main>
        <Footer locale={locale} dict={dict} />
        <RevealObserver />
      </body>
    </html>
  );
}
