import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { OtpForm } from "@/features/auth/components/otp-form";

export default function VerifyOtpPage() {
  return (
    <AuthCard
      badge="Client Portal"
      title="Verify your account"
      subtitle="Check your inbox for the 6-digit code."
    >
      <Suspense fallback={null}>
        <OtpForm />
      </Suspense>
    </AuthCard>
  );
}
