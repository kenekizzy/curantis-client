import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthNotice } from "@/features/auth/components/auth-notice";
import { LoginForm } from "@/features/auth/components/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    verified?: string;
    reset?: string;
    callbackUrl?: string;
  }>;
}) {
  const { verified, reset, callbackUrl } = await searchParams;

  return (
    <AuthCard
      badge="Client Portal"
      title="Welcome back"
      subtitle="Sign in to find and book trusted caregivers."
    >
      {verified === "true" ? (
        <AuthNotice>Account verified — you can now log in.</AuthNotice>
      ) : reset === "true" ? (
        <AuthNotice>Password reset — log in with your new password.</AuthNotice>
      ) : null}
      <LoginForm callbackUrl={callbackUrl} />
    </AuthCard>
  );
}
