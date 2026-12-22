"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { useAuthSync } from "@/features/auth/hooks/use-auth-sync";
import { SocketProvider } from "@/providers/socket-provider";

function AuthSync({ children }: { children: React.ReactNode }) {
  useAuthSync();
  return <>{children}</>;
}

export function DashboardClientShell({
  session,
  children,
}: {
  session: Session;
  children: React.ReactNode;
}) {
  return (
    <SessionProvider session={session}>
      <AuthSync>
        <SocketProvider>{children}</SocketProvider>
      </AuthSync>
    </SessionProvider>
  );
}
