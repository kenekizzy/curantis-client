import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: "NIN-verified caregivers" },
  { icon: Lock, label: "Escrow-protected payments" },
  { icon: Star, label: "4.9 average rating" },
];

const STATS = [
  { value: "4,200+", label: "Verified caregivers" },
  { value: "12,000+", label: "Families served" },
  { value: "4.9★", label: "Average rating" },
  { value: "<2 hrs", label: "Avg. match time" },
];

const SAMPLE_SKILLS = ["Post-Op Care", "Elderly Support", "Vitals Monitoring"];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-brand-50 via-background to-background dark:from-brand-950/35">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 -z-0 h-[420px] w-[420px] rounded-full bg-brand-100/75 blur-3xl dark:bg-brand-600/15"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 -left-24 -z-0 h-72 w-72 rounded-full bg-brand-100/55 blur-3xl dark:bg-brand-500/10"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-badge border border-brand-200 bg-card px-3.5 py-1.5 text-xs font-medium text-brand-700 shadow-2xs dark:border-brand-500/25 dark:text-brand-200">
              <span className="size-1.5 rounded-full bg-brand-600 dark:bg-brand-500" />
              Trusted by 12,000+ Nigerian families
            </span>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Compassionate home care,{" "}
              <span className="text-brand-600 dark:text-brand-500">
                verified &amp; matched fast.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Connect with NIN-checked nurses, home care aides, and
              physiotherapists across Nigeria. Book with confidence knowing
              every payment stays protected in escrow until care is completed.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                size="lg"
                className="h-11 rounded-full bg-brand-600 px-6 text-sm font-medium text-white shadow-sm hover:bg-brand-700"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Find a caregiver now
                <ArrowRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 rounded-full border-border bg-card px-6 text-sm font-medium hover:bg-muted"
                nativeButton={false}
                render={<Link href="#how-it-works" />}
              >
                See how it works
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-muted-foreground">
              {TRUST_ITEMS.map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-2">
                  <Icon className="size-4 text-brand-600 dark:text-brand-500" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-border bg-card p-6 shadow-xl shadow-brand-900/5 dark:shadow-black/30">
              <div className="flex items-center justify-between border-b border-border/80 pb-4">
                <span className="inline-flex items-center gap-1.5 rounded-badge bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  <span className="size-1.5 rounded-full bg-verified" />
                  Available today
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <Clock className="size-3.5 text-brand-600 dark:text-brand-500" />
                  Avg. response 18 min
                </span>
              </div>

              <div className="mt-5 flex items-start gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-lg font-semibold text-white shadow-xs">
                  AJ
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-base font-semibold text-foreground">
                      Nurse Amaka Johnson
                    </p>
                    <BadgeCheck className="size-4 shrink-0 text-verified" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Registered Nurse (RN) · 7 yrs experience
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <Star className="size-3.5 fill-current text-pending" />
                      4.9 (64 reviews)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5 text-brand-600 dark:text-brand-500" />
                      Victoria Island, Lagos
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {SAMPLE_SKILLS.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-muted px-2.5 py-1 text-xs font-medium text-foreground/85"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-2xl bg-brand-50 px-4 py-3.5 ring-1 ring-brand-200/70 dark:bg-brand-500/10 dark:ring-brand-500/20">
                <div>
                  <p className="text-xs text-muted-foreground">Hourly rate</p>
                  <p className="text-lg font-semibold text-brand-900 dark:text-brand-100">
                    ₦4,500
                    <span className="text-xs font-normal text-muted-foreground">
                      {" "}
                      / hr
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium text-brand-700 shadow-2xs ring-1 ring-border dark:text-brand-200">
                  <Lock className="size-3.5 text-verified" />
                  Escrow protected
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 divide-y divide-border/80 rounded-2xl border border-border bg-card shadow-xs sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {STATS.map((stat) => (
            <div key={stat.label} className="px-6 py-5">
              <p className="text-2xl font-semibold tracking-tight text-brand-900 dark:text-brand-200 sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
