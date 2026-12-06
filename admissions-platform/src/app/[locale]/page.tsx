import { notFound } from "next/navigation";
import { Hero } from "@/components/home/Hero";
import {
  AdmitsStrip,
  CostSection,
  DifferentSection,
  FaqSection,
  FinalCta,
  FirstSessionSection,
  FoundersSection,
  JourneySection,
  MapSection,
  ParentsSection,
  PricingSection,
  ProofSection,
  ServicesSection,
  WhySection,
} from "@/components/home/sections";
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
      <AdmitsStrip {...p} />
      <WhySection {...p} />
      <FirstSessionSection {...p} />
      <FoundersSection {...p} />
      <ServicesSection {...p} />
      <JourneySection {...p} />
      <MapSection {...p} />
      <CostSection {...p} />
      <DifferentSection {...p} />
      <PricingSection {...p} />
      <ParentsSection {...p} />
      <ProofSection {...p} />
      <FaqSection {...p} />
      <FinalCta {...p} />
    </>
  );
}
