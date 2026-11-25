import { AuthCard } from "@/features/auth/components/auth-card";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <AuthCard
      badge="Client Portal"
      title="Create your account"
      subtitle="Sign up to find and book trusted caregivers near you."
    >
      <RegisterForm />
    </AuthCard>
  );
}
