import { FileEdit, Zap, UserCheck, ShieldCheck } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: FileEdit,
    title: "Share your care needs",
    description:
      "Tell us the type of care, schedule, and location. Setting up a request takes under 3 minutes.",
  },
  {
    number: "02",
    icon: Zap,
    title: "Get matched rapidly",
    description:
      "We surface NIN-verified caregivers near your loved one who match your clinical needs and budget.",
  },
  {
    number: "03",
    icon: UserCheck,
    title: "Review & confirm",
    description:
      "Compare verified credentials, read authentic family reviews, and pick your preferred caregiver.",
  },
  {
    number: "04",
    icon: ShieldCheck,
    title: "Pay via escrow",
    description:
      "Your payment stays safely in escrow and is only released once care is delivered to your satisfaction.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-badge bg-brand-100 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase dark:bg-brand-500/15 dark:text-brand-200">
            Simple process
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Care arranged in four clear steps
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            From specifying your loved one&apos;s needs to welcoming a trusted
            caregiver at the door — streamlined for local and diaspora families.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="group relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md dark:hover:border-brand-500/40"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-500/15 dark:text-brand-200">
                  <step.icon className="size-5" />
                </div>
                <span className="font-mono text-xs font-semibold text-muted-foreground/70">
                  STEP {step.number}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
