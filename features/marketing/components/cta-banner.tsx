import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaBanner() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-6 py-14 text-center text-white shadow-xl shadow-brand-700/20 sm:px-12 sm:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-white/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <span className="inline-flex rounded-badge bg-white/15 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/25">
            Get started in minutes
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to find the right caregiver for your family?
          </h2>
          <p className="mt-3 text-base text-white/85">
            Join thousands of Nigerian families who trust CareGiverNG to connect
            them with NIN-verified, compassionate care professionals.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              className="h-11 rounded-full bg-white px-6 text-sm font-semibold text-brand-900 hover:bg-brand-50"
              nativeButton={false}
              render={<Link href="/register" />}
            >
              Get started for free
              <ArrowRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 rounded-full border-white/30 bg-white/10 px-6 text-sm font-medium text-white hover:bg-white/20 hover:text-white"
              nativeButton={false}
              render={<Link href="/search" />}
            >
              Browse caregivers
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
