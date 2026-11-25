import { FileEdit, Zap, UserCheck, ShieldCheck } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: FileEdit,
    title: "Post your care need",
    description:
      "Describe what kind of care you need, when, and where. Takes under 3 minutes.",
  },
  {
    number: "02",
    icon: Zap,
    title: "Get matched instantly",
    description:
      "Our system surfaces verified caregivers near you who fit your schedule and budget.",
  },
  {
    number: "03",
    icon: UserCheck,
    title: "Review & confirm",
    description:
      "Browse profiles, read reviews, and confirm your preferred caregiver — no pressure.",
  },
  {
    number: "04",
    icon: ShieldCheck,
    title: "Pay securely",
    description:
      "Funds are held in escrow and only released after you confirm the care was delivered.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-xl text-center">
          <span className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
            Simple process
          </span>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Care arranged in 4 steps
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            From posting your need to having a caregiver at your door — it&apos;s
            faster than you think.
          </p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="relative overflow-hidden rounded-card border border-border p-5"
            >
              <span className="absolute top-3 right-4 text-4xl font-bold text-muted/60">
                {step.number}
              </span>
              <div className="flex size-9 items-center justify-center rounded-lg bg-brand-100">
                <step.icon className="size-4 text-brand-600" />
              </div>
              <p className="mt-3 text-sm font-medium">{step.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
