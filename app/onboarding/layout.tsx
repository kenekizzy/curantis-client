import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { StoreProvider } from "@/store/store-provider";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { OnboardingShell } from "@/features/onboarding/components/onboarding-shell";
import { OnboardingHeaderAction } from "@/features/onboarding/components/onboarding-header-action";
import {
  extractClientProfile,
  isClientProfileComplete,
} from "@/store/api/endpoints/profile.endpoints";

async function hasUpdatedProfile(accessToken: string): Promise<boolean> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return false;

  try {
    const res = await fetch(`${apiUrl}/users/me/profile`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!res.ok) return false;

    const json: unknown = await res.json();
    const unwrapped =
      json && typeof json === "object" && "success" in json && "data" in json
        ? (json as { data: unknown }).data
        : json;

    return isClientProfileComplete(extractClientProfile(unwrapped));
  } catch {
    return false;
  }
}

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect("/login");
  }

  // If the user is already logged in and has updated their profile, skip onboarding completely.
  if (await hasUpdatedProfile(session.accessToken)) {
    redirect("/dashboard");
  }

  const initialAuth =
    session.accessToken && session.user?.id
      ? {
          user: {
            id: session.user.id,
            email: session.user.email ?? null,
            phone: null,
            role: "CLIENT" as const,
          },
          accessToken: session.accessToken,
        }
      : null;

  return (
    <StoreProvider initialAuth={initialAuth}>
      <OnboardingShell session={session}>
        <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-50/70 via-background to-background dark:from-brand-950/30">
          <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
              <BrandLogo href="/" suffix="Hire" size="sm" />
              <div className="flex items-center gap-3">
                <OnboardingHeaderAction />
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
            {children}
          </main>
        </div>
      </OnboardingShell>
    </StoreProvider>
  );
}
