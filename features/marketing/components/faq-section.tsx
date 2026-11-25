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
      "When you book, your payment is held securely in escrow rather than paid directly to the caregiver. It's only released after you confirm the booking is complete.",
  },
  {
    question: "Can I book recurring care?",
    answer:
      "Yes — Family and Enterprise plans support recurring schedules, so you can set up daily, weekly, or custom care patterns without rebooking each time.",
  },
  {
    question: "Which cities are currently supported?",
    answer:
      "CareGiverNG currently supports Lagos, Abuja, and Port Harcourt, with more Nigerian cities being added regularly.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <span className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
            FAQ
          </span>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Common questions
          </h2>
        </div>

        <Accordion className="mt-8">
          {FAQS.map((faq) => (
            <AccordionItem key={faq.question} value={faq.question}>
              <AccordionTrigger className="text-sm">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
