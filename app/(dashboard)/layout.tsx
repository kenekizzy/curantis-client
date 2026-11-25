import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import Link from "next/link";
import Script from "next/script";
import { authOptions } from "@/lib/auth";
import { StoreProvider } from "@/store/store-provider";
import { DashboardClientShell } from "./dashboard-client-shell";
import { NotificationBell } from "@/components/layout/notification-bell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <StoreProvider>
      <Script src="https://js.paystack.co/v1/inline.js" strategy="lazyOnload" />
      <DashboardClientShell>
        <div className="flex h-screen flex-col">
          <header className="flex items-center justify-between border-b border-border px-4 py-2">
            <Link href="/dashboard" className="text-sm font-semibold text-brand-600">
              CareGiverNG
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/chat" className="text-xs text-muted-foreground">
                Messages
              </Link>
              <Link href="/profile" className="text-xs text-muted-foreground">
                Profile
              </Link>
              <Link href="/settings" className="text-xs text-muted-foreground">
                Settings
              </Link>
              <NotificationBell />
            </div>
          </header>
          {/* Sidebar added in a later phase */}
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </DashboardClientShell>
    </StoreProvider>
  );
}
