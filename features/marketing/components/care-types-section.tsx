import { HeartHandshake, Stethoscope, Activity, Baby } from "lucide-react";

const CARE_TYPES = [
  {
    icon: HeartHandshake,
    title: "Home Care Aides",
    tag: "Most Booked",
    tagClassName: "bg-brand-100 text-brand-900",
    description:
      "Daily living support, companionship, and personal hygiene assistance for elderly or recovering patients.",
  },
  {
    icon: Stethoscope,
    title: "Registered Nurses",
    tag: "Verified RN",
    tagClassName: "bg-verified/10 text-verified",
    description:
      "Certified nurses for post-surgical care, wound dressing, medication administration, and monitoring.",
  },
  {
    icon: Activity,
    title: "Physiotherapists",
    tag: "Specialist",
    tagClassName: "bg-pending/10 text-pending",
    description:
      "Mobility recovery, stroke rehabilitation, and exercise therapy in the comfort of your home.",
  },
  {
    icon: Baby,
    title: "Pediatric Caregivers",
    tag: "Child-Safe",
    tagClassName: "bg-brand-600/10 text-brand-600",
    description:
      "Trained child-care specialists for newborns, toddlers, and children with special needs.",
  },
];

export function CareTypesSection() {
  return (
    <section className="bg-brand-100/40 px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-xl text-center">
          <span className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
            Who you can hire
          </span>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Every type of care, covered
          </h2>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {CARE_TYPES.map((type) => (
            <div
              key={type.title}
              className="rounded-card border border-border bg-background p-5"
            >
              <div className="flex items-start justify-between">
                <div className="flex size-9 items-center justify-center rounded-lg bg-brand-100">
                  <type.icon className="size-4 text-brand-600" />
                </div>
                <span
                  className={`rounded-badge px-2 py-0.5 text-[10px] font-medium ${type.tagClassName}`}
                >
                  {type.tag}
                </span>
              </div>
              <p className="mt-3 text-sm font-medium">{type.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {type.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
