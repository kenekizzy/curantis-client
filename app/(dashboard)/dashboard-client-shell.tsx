"use client";

import { SessionProvider } from "next-auth/react";
import { useAuthSync } from "@/features/auth/hooks/use-auth-sync";
import { SocketProvider } from "@/providers/socket-provider";

function AuthSync({ children }: { children: React.ReactNode }) {
  useAuthSync();
  return <>{children}</>;
}

export function DashboardClientShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <AuthSync>
        <SocketProvider>{children}</SocketProvider>
      </AuthSync>
    </SessionProvider>
  );
}
