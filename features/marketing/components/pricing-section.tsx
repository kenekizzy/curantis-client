import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const PLANS = [
  {
    name: "Basic",
    price: "Free",
    period: "to post & browse",
    features: [
      "Post up to 2 care requests/month",
      "Browse verified caregiver profiles",
      "In-app messaging",
      "Standard support",
    ],
    cta: "Get started free",
    variant: "outline" as const,
    highlighted: false,
  },
  {
    name: "Family",
    price: "₦4,500",
    period: "per month",
    features: [
      "Unlimited care requests",
      "Priority caregiver matching",
      "Recurring schedule management",
      "Escrow payment protection",
      "24/7 priority support",
    ],
    cta: "Start Family plan",
    variant: "default" as const,
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "for organisations",
    features: [
      "Bulk caregiver booking",
      "Dedicated account manager",
      "Custom SLA & contracts",
      "Analytics dashboard",
      "API access",
    ],
    cta: "Contact us",
    variant: "outline" as const,
    highlighted: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="bg-brand-100/40 px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-xl text-center">
          <span className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
            Pricing
          </span>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            No hidden fees. Pay only for the care you book.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={
                plan.highlighted
                  ? "rounded-card bg-brand-600 p-5 text-white shadow-lg"
                  : "rounded-card border border-border bg-background p-5"
              }
            >
              <p
                className={`text-xs font-medium tracking-wide uppercase ${plan.highlighted ? "text-white/80" : "text-muted-foreground"}`}
              >
                {plan.name}
              </p>
              <p className="mt-2 text-2xl font-semibold">{plan.price}</p>
              <p
                className={`text-xs ${plan.highlighted ? "text-white/80" : "text-muted-foreground"}`}
              >
                {plan.period}
              </p>

              <ul className="mt-4 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-1.5 text-xs">
                    <Check
                      className={`mt-0.5 size-3.5 shrink-0 ${plan.highlighted ? "text-white" : "text-brand-600"}`}
                    />
                    <span className={plan.highlighted ? "text-white/90" : "text-muted-foreground"}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.highlighted ? "secondary" : plan.variant}
                className="mt-5 w-full"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
