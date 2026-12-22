import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    question: "How are caregivers verified?",
    answer:
      "Every caregiver completes NIN identity verification, credential and certification checks, and a reference review before they can appear in search results.",
  },
  {
    question: "What if I'm not satisfied with the caregiver?",
    answer:
      "You can request a replacement caregiver or cancel the booking. Funds held in escrow are only released once you confirm the care was delivered to your satisfaction.",
  },
  {
    question: "How does escrow payment work?",
    answer:
      "When you book, your payment is held securely in escrow via Paystack rather than paid directly to the caregiver. It's only released after you confirm the booking is complete.",
  },
  {
    question: "Can I book recurring care?",
    answer:
      "Yes — Family and Enterprise plans support recurring schedules, so you can set up daily, weekly, or custom care patterns without rebooking each time.",
  },
  {
    question: "Which cities are currently supported?",
    answer:
      "CareGiverNG currently supports Lagos, Abuja, Port Harcourt, and Ibadan, with more Nigerian cities being added regularly.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="inline-flex rounded-badge bg-brand-100 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase dark:bg-brand-500/15 dark:text-brand-200">
            FAQ
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Common questions
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Everything you need to know about caregiver verification, escrow
            protection, and booking care for family members in Nigeria.
          </p>

          <div className="mt-6 rounded-2xl border border-brand-200/80 bg-brand-50 p-5 dark:border-brand-500/20 dark:bg-brand-500/10">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
                <ShieldCheck className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-brand-900 dark:text-brand-100">
                  100% Escrow Guarantee
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Every booking is covered by escrow protection and verified
                  identity checks. Ready to explore?{" "}
                  <Link
                    href="/register"
                    className="font-medium text-brand-700 underline-offset-2 hover:underline dark:text-brand-200"
                  >
                    Create a free account
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-border bg-card px-6 py-2 shadow-2xs">
            <Accordion>
              {FAQS.map((faq) => (
                <AccordionItem key={faq.question} value={faq.question}>
                  <AccordionTrigger className="py-4 text-left text-sm font-medium sm:text-base">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}
