import type { Metadata } from "next";
import { OnboardingWizard } from "@/features/onboarding/components/onboarding-wizard";

export const metadata: Metadata = {
  title: "Complete your care profile",
};

export default function OnboardingPage() {
  return <OnboardingWizard />;
}
