import { notFound } from "next/navigation";
import { Hero } from "@/components/home/Hero";
import {
  DifferentSection,
  ExplorerSection,
  FaqSection,
  FinalCta,
  FoundersSection,
  JourneySection,
  ParentsSection,
  PricingSection,
  ProblemSection,
  ProofSection,
  ServicesSection,
  SolutionSection,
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
    name: brand.name,
    description: dict.site.meta.description,
    url: `${brand.siteUrl}/${locale}`,
    foundingDate: String(brand.founded),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, "\\u003c") }} />
      <Hero {...p} />
      <FoundersSection {...p} />
      <ProblemSection {...p} />
      <SolutionSection {...p} />
      <ServicesSection {...p} />
      <JourneySection {...p} />
      <DifferentSection {...p} />
      <ExplorerSection {...p} />
      <PricingSection {...p} />
      <ParentsSection {...p} />
      <ProofSection {...p} />
      <FaqSection {...p} />
      <FinalCta {...p} />
    </>
  );
}
