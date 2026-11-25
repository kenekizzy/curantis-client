"use client";

import { useAppSelector } from "@/store/hooks";
import { selectBookingFlow, type BookingStep } from "@/store/slices/booking.slice";

const STEPS: BookingStep[] = ["caregiver", "form", "estimate", "payment", "confirmed"];

export function BookingSteps() {
  const { step } = useAppSelector(selectBookingFlow);
  const currentIndex = STEPS.indexOf(step);

  return (
    <div className="mb-4 flex items-center gap-1">
      {STEPS.map((s, i) => (
        <div
          key={s}
          className={`h-1 flex-1 rounded-full ${
            i <= currentIndex ? "bg-brand-600" : "bg-muted"
          }`}
        />
      ))}
    </div>
  );
}
