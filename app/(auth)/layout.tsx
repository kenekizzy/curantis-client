import Image from "next/image";
import Link from "next/link";
import { Lock, ShieldCheck, Star } from "lucide-react";
import { StoreProvider } from "@/store/store-provider";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { AuthNavLink } from "@/features/auth/components/auth-nav-link";

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: "NIN & credential verified",
    description: "Every caregiver passes identity and clinical checks.",
  },
  {
    icon: Lock,
    title: "Escrow-protected payments",
    description: "Funds release only after you confirm completed care.",
  },
  {
    icon: Star,
    title: "4.9★ rated by families",
    description: "Trusted across Lagos, Abuja, Port Harcourt & the diaspora.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StoreProvider>
      <div className="grid min-h-screen flex-1 bg-background lg:grid-cols-12">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-700 p-10 text-white lg:col-span-5 lg:flex xl:p-12">
          <Image
            src="/images/auth-caregiver.jpg"
            alt="Verified caregiver smiling with an elderly parent at home"
            fill
            priority
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-600/80 via-brand-700/75 to-brand-900/88"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-brand-600/20 mix-blend-multiply"
          />

          <div className="relative z-10">
            <BrandLogo href="/" suffix="Client" variant="inverted" />
          </div>

          <div className="relative z-10 my-auto py-10">
            <span className="inline-flex rounded-badge bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm ring-1 ring-white/25">
              Trusted home care across Nigeria
            </span>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white drop-shadow-xs xl:text-4xl">
              Peace of mind for the people you love most.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/90">
              Discover vetted nurses, home care aides, and physiotherapists —
              manage bookings, chat in real time, and fund care securely.
            </p>

            <ul className="mt-8 space-y-4">
              {TRUST_PILLARS.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm ring-1 ring-white/25">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">{title}</p>
                    <p className="text-xs text-white/80">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 rounded-2xl bg-brand-950/35 p-5 backdrop-blur-md ring-1 ring-white/20">
            <p className="text-xs leading-relaxed text-white/95">
              &ldquo;Found a wonderful home care aide for my mother within
              hours. The escrow payment gave our family abroad total peace of
              mind.&rdquo;
            </p>
            <p className="mt-3 text-xs font-medium text-brand-100">
              Amaka Obi · Lekki, Lagos
            </p>
          </div>
        </aside>

        <div className="flex flex-1 flex-col bg-gradient-to-b from-brand-50/70 via-background to-background dark:from-brand-950/30 lg:col-span-7">
          <header className="flex items-center justify-between gap-3 px-6 py-5 sm:px-8">
            <div className="lg:hidden">
              <BrandLogo href="/" suffix="Client" size="sm" />
            </div>
            <div className="ml-auto flex items-center gap-3">
              <AuthNavLink />
              <ThemeToggle />
            </div>
          </header>

          <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
            {children}
            <p className="mt-6 max-w-md text-center text-xs text-muted-foreground">
              By continuing you agree to our{" "}
              <Link
                href="/terms"
                className="font-medium text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-500"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-medium text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-500"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </main>
        </div>
      </div>
    </StoreProvider>
  );
}
