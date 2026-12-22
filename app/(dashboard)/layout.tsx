import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import Script from "next/script";
import { authOptions } from "@/lib/auth";
import { StoreProvider } from "@/store/store-provider";
import { DashboardClientShell } from "./dashboard-client-shell";
import { DashboardNav } from "@/components/layout/dashboard-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect("/login");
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
      <Script src="https://js.paystack.co/v1/inline.js" strategy="lazyOnload" />
      <DashboardClientShell session={session}>
        <DashboardNav>{children}</DashboardNav>
      </DashboardClientShell>
    </StoreProvider>
  );
}
