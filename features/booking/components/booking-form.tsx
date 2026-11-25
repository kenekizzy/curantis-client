"use client";

import { skipToken } from "@reduxjs/toolkit/query/react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { updateForm, setEstimate, selectBookingFlow } from "@/store/slices/booking.slice";
import { useGetCaregiverProfileQuery } from "@/store/api/endpoints/caregivers.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function BookingForm() {
  const dispatch = useAppDispatch();
  const { form } = useAppSelector(selectBookingFlow);
  const { data: caregiver } = useGetCaregiverProfileQuery(
    form.workerId ?? skipToken,
  );

  const proceedToEstimate = () => {
    if (!caregiver) return;
    const totalAmountKobo = (
      BigInt(caregiver.hourlyRateKobo) * BigInt(Math.round(form.durationHours))
    ).toString();
    dispatch(setEstimate({ totalAmountKobo }));
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Service category
        </label>
        <Input
          value={form.categoryId}
          onChange={(event) =>
            dispatch(updateForm({ categoryId: event.target.value }))
          }
          placeholder="e.g. Elderly care"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Service date &amp; time
        </label>
        <Input
          type="datetime-local"
          value={form.scheduledStart}
          onChange={(event) =>
            dispatch(updateForm({ scheduledStart: event.target.value }))
          }
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Duration (hours)
        </label>
        <Input
          type="number"
          min={1}
          value={form.durationHours}
          onChange={(event) =>
            dispatch(updateForm({ durationHours: Number(event.target.value) }))
          }
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Care address
        </label>
        <Input
          value={form.careAddress}
          onChange={(event) =>
            dispatch(updateForm({ careAddress: event.target.value }))
          }
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Care requirements (optional)
        </label>
        <textarea
          value={form.careRequirements}
          onChange={(event) =>
            dispatch(updateForm({ careRequirements: event.target.value }))
          }
          rows={3}
          className="w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-xs"
        />
      </div>

      <Button
        onClick={proceedToEstimate}
        disabled={!form.scheduledStart || !form.careAddress || !caregiver}
        className="w-full"
      >
        Continue
      </Button>
    </div>
  );
}
