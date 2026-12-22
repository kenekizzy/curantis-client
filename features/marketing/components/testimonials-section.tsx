import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "Found a wonderful home care aide for my mother within hours. The escrow payment gave our family abroad total peace of mind.",
    name: "Amaka Obi",
    initials: "AO",
    detail: "Daughter of patient · Lekki, Lagos",
  },
  {
    quote:
      "As a busy physician, I needed reliable post-op care for my father. CareGiverNG delivered a certified nurse the very same day.",
    name: "Dr. Tunde Adeyemi",
    initials: "TA",
    detail: "Family caregiver · Wuse, Abuja",
  },
  {
    quote:
      "The physiotherapist was professional, punctual, and genuinely caring. My husband's mobility recovery has been remarkable.",
    name: "Chioma Nwosu",
    initials: "CN",
    detail: "Spouse of patient · GRA, Port Harcourt",
  },
];

export function TestimonialsSection() {
  return (
    <section className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-badge bg-brand-100 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase dark:bg-brand-500/15 dark:text-brand-200">
            Real families
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Trusted by families across Nigeria
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Hear how families in Lagos, Abuja, Port Harcourt, and the diaspora
            arrange safe, dependable home care.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-2xs"
            >
              <div>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="size-4 fill-current text-pending"
                    />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-foreground/90">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-900 dark:bg-brand-500/15 dark:text-brand-200">
                  {testimonial.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {testimonial.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {testimonial.detail}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
