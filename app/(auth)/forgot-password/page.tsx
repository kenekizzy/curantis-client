import { AuthCard } from "@/features/auth/components/auth-card";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      badge="Client Portal"
      title="Reset your password"
      subtitle="Enter your email and we'll send you a code to reset your password."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
