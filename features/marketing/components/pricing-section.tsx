import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const PLANS = [
  {
    name: "Basic",
    price: "Free",
    period: "to post & browse",
    description: "Ideal for occasional or one-off home care visits.",
    features: [
      "Post up to 2 care requests/month",
      "Browse verified caregiver profiles",
      "In-app messaging",
      "Escrow payment protection",
      "Standard support",
    ],
    cta: "Get started free",
    highlighted: false,
  },
  {
    name: "Family",
    price: "₦4,500",
    period: "per month",
    description: "Built for ongoing elderly, post-op, or pediatric care.",
    features: [
      "Unlimited care requests",
      "Priority caregiver matching",
      "Recurring schedule management",
      "Escrow payment protection",
      "24/7 priority care support",
    ],
    cta: "Start Family plan",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "for organisations",
    description: "Tailored care staffing for clinics, HMOs, and corporates.",
    features: [
      "Bulk caregiver booking",
      "Dedicated account manager",
      "Custom SLA & contracts",
      "Analytics dashboard",
      "API access",
    ],
    cta: "Contact us",
    highlighted: false,
  },
];

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="border-y border-border/60 bg-muted/50 px-4 py-20 dark:bg-muted/25 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-badge bg-brand-100 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase dark:bg-brand-500/15 dark:text-brand-200">
            Pricing
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            No hidden platform surprises. Pay only for the plan and care hours
            you book.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={
                plan.highlighted
                  ? "relative flex flex-col justify-between rounded-3xl bg-gradient-to-b from-brand-600 to-brand-700 p-7 text-white shadow-xl shadow-brand-600/20 ring-1 ring-brand-500/60"
                  : "flex flex-col justify-between rounded-3xl border border-border bg-card p-7 shadow-2xs"
              }
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-xs font-semibold tracking-wide uppercase ${
                      plan.highlighted
                        ? "text-white/85"
                        : "text-muted-foreground"
                    }`}
                  >
                    {plan.name}
                  </p>
                  {plan.highlighted ? (
                    <span className="rounded-badge bg-white/20 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                      Most popular
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <p className="text-3xl font-semibold tracking-tight">
                    {plan.price}
                  </p>
                  <p
                    className={`text-xs ${
                      plan.highlighted
                        ? "text-white/80"
                        : "text-muted-foreground"
                    }`}
                  >
                    {plan.period}
                  </p>
                </div>

                <p
                  className={`mt-2 text-sm ${
                    plan.highlighted ? "text-white/85" : "text-muted-foreground"
                  }`}
                >
                  {plan.description}
                </p>

                <ul className="mt-6 space-y-3 border-t border-current/15 pt-6">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm"
                    >
                      <span
                        className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ${
                          plan.highlighted
                            ? "bg-white/20 text-white"
                            : "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                        }`}
                      >
                        <Check className="size-3" />
                      </span>
                      <span
                        className={
                          plan.highlighted
                            ? "text-white/95"
                            : "text-muted-foreground"
                        }
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={plan.highlighted ? "default" : "outline"}
                size="lg"
                className={
                  plan.highlighted
                    ? "mt-8 h-10 w-full rounded-full bg-white font-semibold text-brand-900 hover:bg-brand-50"
                    : "mt-8 h-10 w-full rounded-full font-medium"
                }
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
