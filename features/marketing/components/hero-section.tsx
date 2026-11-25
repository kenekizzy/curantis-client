import Link from "next/link";
import { ArrowRight, ShieldCheck, Lock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: "NIN-verified caregivers" },
  { icon: Lock, label: "Escrow-protected payments" },
  { icon: Star, label: "4.9★ average rating" },
];

const STATS = [
  { value: "4,200+", label: "Verified caregivers" },
  { value: "12,000+", label: "Families served" },
  { value: "4.9★", label: "Average rating" },
  { value: "<2hrs", label: "Avg. match time" },
];

export function HeroSection() {
  return (
    <section className="bg-gradient-to-b from-brand-100/60 to-background px-6 py-16 sm:py-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="inline-flex items-center rounded-badge border border-brand-100 bg-background px-3 py-1 text-[11px] font-medium tracking-wide text-brand-600 uppercase">
          Trusted by 12,000+ Nigerian families
        </span>

        <h1 className="mt-5 text-4xl font-semibold sm:text-5xl">
          Quality home care,
          <br />
          <span className="text-brand-600">matched in minutes.</span>
        </h1>

        <p className="mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
          Find verified nurses, home care aides, and physiotherapists near
          you. Every caregiver is NIN-checked, credential-verified, and
          covered by escrow payment protection.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            className="bg-brand-600 hover:bg-brand-600/90"
            nativeButton={false}
            render={<Link href="/register" />}
          >
            Find a caregiver now
            <ArrowRight className="size-4" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href="#how-it-works" />}
          >
            See how it works
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          {TRUST_ITEMS.map(({ icon: Icon, label }) => (
            <span key={label} className="flex items-center gap-1.5">
              <Icon className="size-3.5 text-brand-600" />
              {label}
            </span>
          ))}
        </div>

        <div className="mt-10 grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-card border border-border bg-background p-4 text-left shadow-sm"
            >
              <p className="text-2xl font-semibold text-brand-900">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
