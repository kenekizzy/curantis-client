import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "Found a wonderful home care aide for my mother within hours. The escrow payment gave us total peace of mind.",
    name: "Amaka Obi",
    detail: "Daughter of patient · Lekki, Lagos",
  },
  {
    quote:
      "As a busy physician, I needed reliable post-op care for my father. CareGiverNG delivered a certified nurse the same day.",
    name: "Dr. Tunde Adeyemi",
    detail: "Family caregiver · Wuse, Abuja",
  },
  {
    quote:
      "The physiotherapist was professional, punctual, and genuinely caring. My husband's recovery has been remarkable.",
    name: "Chioma Nwosu",
    detail: "Spouse of patient · GRA, Port Harcourt",
  },
];

export function TestimonialsSection() {
  return (
    <section className="px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-xl text-center">
          <span className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
            Real families
          </span>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Trusted by families across Nigeria
          </h2>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <div
              key={testimonial.name}
              className="rounded-card border border-border p-5"
            >
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-3.5 fill-current text-pending" />
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <p className="mt-3 text-xs font-medium">{testimonial.name}</p>
              <p className="text-[11px] text-muted-foreground">
                {testimonial.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
