import { HeroSection } from "@/features/marketing/components/hero-section";
import { HowItWorksSection } from "@/features/marketing/components/how-it-works-section";
import { CareTypesSection } from "@/features/marketing/components/care-types-section";
import { TestimonialsSection } from "@/features/marketing/components/testimonials-section";
import { PricingSection } from "@/features/marketing/components/pricing-section";
import { FaqSection } from "@/features/marketing/components/faq-section";
import { CtaBanner } from "@/features/marketing/components/cta-banner";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <CareTypesSection />
      <TestimonialsSection />
      <PricingSection />
      <FaqSection />
      <CtaBanner />
    </>
  );
}
