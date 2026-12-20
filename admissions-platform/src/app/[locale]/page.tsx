import { notFound } from "next/navigation";
import { Hero } from "@/components/home/Hero";
import {
  AdmitsSection,
  CostSection,
  DifferentSection,
  FaqSection,
  FirstSessionSection,
  JourneySection,
  MapSection,
  ParentsSection,
  PricingSection,
  ProofSection,
  RouteSection,
  ServicesSection,
  Slate,
  WhySection,
} from "@/components/home/sections";
import { FinalCta } from "@/components/site/FinalCta";
import { brand } from "@/brand.config";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = { locale, dict };

  const org = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: brand.legalName,
    description: dict.site.meta.description,
    url: `${brand.siteUrl}/${locale}`,
    foundingDate: String(brand.founded),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, "\\u003c") }} />
      <Hero {...p} />
      {/* Everything after the opening is one sheet that rises over the held photograph. */}
      <div className="home-sheet">
        <Slate {...p} />
        <RouteSection {...p} />
        <AdmitsSection {...p} />
        <ProofSection {...p} />
        <FirstSessionSection {...p} />
        <PricingSection {...p} />
        <WhySection {...p} />
        <ServicesSection {...p} />
        <JourneySection {...p} />
        <MapSection {...p} />
        <CostSection {...p} />
        <DifferentSection {...p} />
        <ParentsSection {...p} />
        <FaqSection {...p} />
        <FinalCta {...p} />
      </div>
    </>
  );
}
