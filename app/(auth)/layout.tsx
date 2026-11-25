import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { StoreProvider } from "@/store/store-provider";
import { AuthNavLink } from "@/features/auth/components/auth-nav-link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StoreProvider>
      <div className="relative flex flex-1 flex-col">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "linear-gradient(to bottom right, var(--color-brand-100), transparent 60%), linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
            backgroundSize: "auto, 32px 32px, 32px 32px",
            maskImage:
              "radial-gradient(ellipse at top, black, transparent 75%)",
          }}
        />

        <header className="flex items-center justify-between px-6 py-6">
          <Link href="/" className="flex items-center gap-1.5">
            <HeartHandshake className="size-5 text-brand-600" />
            <span className="text-base font-semibold">
              CareGiverNG<span className="text-brand-600"> Client</span>
            </span>
          </Link>
          <AuthNavLink />
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
          {children}
          <p className="mt-6 max-w-md text-center text-xs text-muted-foreground">
            By continuing you agree to our{" "}
            <Link href="/terms" className="text-brand-600 hover:underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-brand-600 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </main>
      </div>
    </StoreProvider>
  );
}
