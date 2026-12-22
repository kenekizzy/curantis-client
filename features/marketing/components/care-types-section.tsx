import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Baby,
  HeartHandshake,
  Stethoscope,
} from "lucide-react";

const CARE_TYPES = [
  {
    icon: HeartHandshake,
    title: "Home Care Aides",
    tag: "Most Booked",
    tagClassName:
      "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200",
    description:
      "Daily living support, warm companionship, meal prep, and personal hygiene assistance for elderly or recovering loved ones.",
  },
  {
    icon: Stethoscope,
    title: "Registered Nurses",
    tag: "Verified RN",
    tagClassName: "bg-verified/15 text-verified",
    description:
      "Licensed nurses for post-surgical recovery, wound dressing, IV therapy, medication management, and vital-signs monitoring.",
  },
  {
    icon: Activity,
    title: "Physiotherapists",
    tag: "Specialist",
    tagClassName: "bg-pending/15 text-pending",
    description:
      "Structured mobility recovery, stroke rehabilitation, and therapeutic exercises delivered safely at home.",
  },
  {
    icon: Baby,
    title: "Pediatric Caregivers",
    tag: "Child-Safe",
    tagClassName:
      "bg-brand-600/10 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200",
    description:
      "Background-checked child-care specialists for newborns, toddlers, and children requiring attentive special-needs care.",
  },
];

export function CareTypesSection() {
  return (
    <section className="border-y border-border/60 bg-muted/50 px-4 py-20 dark:bg-muted/25 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="inline-flex rounded-badge bg-brand-100 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase dark:bg-brand-500/15 dark:text-brand-200">
              Who you can hire
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Every type of home care, covered
            </h2>
            <p className="mt-2.5 text-base text-muted-foreground">
              Choose the right level of clinical expertise and daily support for
              your family&apos;s needs.
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-500"
          >
            Browse all caregivers
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {CARE_TYPES.map((type) => (
            <Link
              key={type.title}
              href="/search"
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md dark:hover:border-brand-500/40"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-500/15 dark:text-brand-200">
                    <type.icon className="size-5" />
                  </div>
                  <span
                    className={`rounded-badge px-2.5 py-1 text-xs font-medium ${type.tagClassName}`}
                  >
                    {type.tag}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {type.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {type.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition-transform group-hover:translate-x-0.5 dark:text-brand-500">
                Explore {type.title.toLowerCase()}
                <ArrowUpRight className="size-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
