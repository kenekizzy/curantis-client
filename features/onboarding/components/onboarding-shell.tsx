"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { useAuthSync } from "@/features/auth/hooks/use-auth-sync";

function AuthSync({ children }: { children: React.ReactNode }) {
  useAuthSync();
  return <>{children}</>;
}

export function OnboardingShell({
  session,
  children,
}: {
  session: Session | null;
  children: React.ReactNode;
}) {
  return (
    <SessionProvider session={session}>
      <AuthSync>{children}</AuthSync>
    </SessionProvider>
  );
}
