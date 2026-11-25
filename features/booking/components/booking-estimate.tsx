"use client";

import { skipToken } from "@reduxjs/toolkit/query/react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { bookingCreated, selectBookingFlow } from "@/store/slices/booking.slice";
import { useCreateBookingMutation } from "@/store/api/endpoints/bookings.endpoints";
import { useGetCaregiverProfileQuery } from "@/store/api/endpoints/caregivers.endpoints";
import { Button } from "@/components/ui/button";
import { koboToNaira } from "@/lib/currency";

export function BookingEstimate() {
  const dispatch = useAppDispatch();
  const { form, estimate } = useAppSelector(selectBookingFlow);
  const { data: caregiver } = useGetCaregiverProfileQuery(
    form.workerId ?? skipToken,
  );
  const [createBooking, { isLoading, error }] = useCreateBookingMutation();

  const confirm = async () => {
    if (!form.workerId) return;
    try {
      const result = await createBooking({
        workerId: form.workerId,
        categoryId: form.categoryId,
        scheduledStart: form.scheduledStart,
        durationHours: form.durationHours,
        careAddress: form.careAddress,
        careRequirements: form.careRequirements || undefined,
      }).unwrap();
      dispatch(bookingCreated(result.id));
    } catch {
      // error state is surfaced below via the mutation hook
    }
  };

  if (!caregiver || !estimate) return null;

  return (
    <div className="rounded-card border border-border p-4">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {caregiver.fullName} · {form.durationHours}hrs
        </span>
        <span>{koboToNaira(caregiver.hourlyRateKobo)}/hr</span>
      </div>
      <div className="mb-4 flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs font-medium">Total</span>
        <span className="text-base font-medium text-verified">
          {koboToNaira(estimate.totalAmountKobo)}
        </span>
      </div>

      {error ? (
        <p className="mb-2 text-[11px] text-destructive">
          This time slot is no longer available — please choose another.
        </p>
      ) : null}

      <Button onClick={confirm} disabled={isLoading} className="w-full">
        {isLoading ? "Sending request..." : "Send booking request"}
      </Button>
    </div>
  );
}
