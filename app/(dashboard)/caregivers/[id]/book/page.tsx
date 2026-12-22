"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  resetBookingFlow,
  selectCaregiver,
  selectBookingFlow,
} from "@/store/slices/booking.slice";
import { BookingSteps } from "@/features/booking/components/booking-steps";
import { BookingForm } from "@/features/booking/components/booking-form";
import { BookingEstimate } from "@/features/booking/components/booking-estimate";
import { BookingPayment } from "@/features/booking/components/booking-payment";
import { BookingConfirmed } from "@/features/booking/components/booking-confirmed";
import { EmergencyContactGate } from "@/features/profile/components/emergency-contact-gate";
import { Skeleton } from "@/components/ui/skeleton";

export default function BookCaregiverPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { step, form } = useAppSelector(selectBookingFlow);

  useEffect(() => {
    // Starting a booking flow for a (possibly different) caregiver always
    // begins from a clean slate — leftover state from a previous attempt
    // must never silently pre-fill this one.
    dispatch(resetBookingFlow());
    dispatch(selectCaregiver(id));
  }, [id, dispatch]);

  const isReady = form.workerId === id;

  return (
    <div className="mx-auto max-w-xl p-4 sm:p-6 lg:p-8">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs sm:p-8">
        <BookingSteps />

        {!isReady ? (
          <Skeleton className="h-64 rounded-2xl" />
        ) : (
          <EmergencyContactGate>
            {step === "form" ? (
              <BookingForm />
            ) : step === "estimate" ? (
              <BookingEstimate />
            ) : step === "payment" ? (
              <BookingPayment />
            ) : step === "confirmed" ? (
              <BookingConfirmed />
            ) : null}
          </EmergencyContactGate>
        )}
      </div>
    </div>
  );
}
