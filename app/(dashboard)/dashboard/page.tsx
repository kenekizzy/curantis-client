import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  FileWarning,
  MessageSquare,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnboardingBanner } from "@/features/onboarding/components/onboarding-banner";

const QUICK_ACTIONS = [
  {
    href: "/search",
    icon: Search,
    title: "Find a caregiver",
    description:
      "Filter NIN-verified nurses, home care aides, and physiotherapists by state and rating.",
    cta: "Start searching",
  },
  {
    href: "/bookings",
    icon: CalendarCheck,
    title: "Manage bookings",
    description:
      "Track upcoming care sessions, active visits, completed history, and reviews.",
    cta: "View bookings",
  },
  {
    href: "/chat",
    icon: MessageSquare,
    title: "Messages",
    description:
      "Coordinate care instructions, arrival times, and daily updates with your caregiver.",
    cta: "Open chat",
  },
  {
    href: "/profile",
    icon: User,
    title: "Care recipient profile",
    description:
      "Keep emergency contacts and care preferences up to date for seamless bookings.",
    cta: "Update profile",
  },
];

export default function DashboardHomePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      <OnboardingBanner />

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-lg shadow-brand-700/15 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/15 blur-3xl"
        />
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-badge bg-white/15 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/25">
              <ShieldCheck className="size-3.5 text-brand-100" />
              CareGiverNG Client Portal
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Arrange trusted care with confidence
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              Browse verified caregivers near your loved ones, manage ongoing
              schedules, and fund care securely with escrow protection.
            </p>
          </div>
          <Button
            size="lg"
            className="h-10 shrink-0 rounded-full bg-white px-5 text-sm font-semibold text-brand-900 hover:bg-brand-50"
            nativeButton={false}
            render={<Link href="/search" />}
          >
            Find a caregiver
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {QUICK_ACTIONS.map(({ href, icon: Icon, title, description, cta }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md dark:hover:border-brand-500/40"
          >
            <div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-500/15 dark:text-brand-200">
                <Icon className="size-5" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-foreground">
                {title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition-transform group-hover:translate-x-0.5 dark:text-brand-500">
              {cta}
              <ArrowRight className="size-3.5" />
            </span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <FileWarning className="size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Need to check an incident report?
            </p>
            <p className="text-xs text-muted-foreground">
              Track the review status of any care concerns you&apos;ve submitted.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full px-4"
          nativeButton={false}
          render={<Link href="/reports" />}
        >
          View reports
        </Button>
      </section>
    </div>
  );
}
