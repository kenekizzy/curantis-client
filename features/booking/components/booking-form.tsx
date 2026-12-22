"use client";

import { useEffect, useRef } from "react";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAccessToken } from "@/store/slices/auth.slice";
import {
  selectBookingFlow,
  setEstimate,
  updateForm,
} from "@/store/slices/booking.slice";
import { useGetCaregiverProfileQuery } from "@/store/api/endpoints/caregivers.endpoints";
import { useGetMyProfileQuery } from "@/store/api/endpoints/profile.endpoints";
import { useGetServiceCategoriesQuery } from "@/store/api/endpoints/service-categories.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function BookingForm() {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector(selectAccessToken);
  const { form } = useAppSelector(selectBookingFlow);
  const { data: caregiver } = useGetCaregiverProfileQuery(
    form.workerId ?? skipToken,
  );
  const { data: profile } = useGetMyProfileQuery(undefined, {
    skip: !accessToken,
  });
  const { data: categories } = useGetServiceCategoriesQuery();

  const prefilledProfileRef = useRef(false);
  const prefilledCategoryRef = useRef(false);

  // Pre-fill careAddress and careRequirements from clientProfile once on open
  useEffect(() => {
    if (!profile || prefilledProfileRef.current) return;
    prefilledProfileRef.current = true;

    const patch: { careAddress?: string; careRequirements?: string } = {};
    if (!form.careAddress && profile.homeAddress) {
      patch.careAddress = profile.homeAddress;
    }
    if (!form.careRequirements && profile.careNeedsSummary) {
      patch.careRequirements = profile.careNeedsSummary;
    }

    if (Object.keys(patch).length > 0) {
      dispatch(updateForm(patch));
    }
  }, [profile, form.careAddress, form.careRequirements, dispatch]);

  // Match categoryId from GET /service-categories using clientProfile.careType
  useEffect(() => {
    if (
      !profile?.careType ||
      !categories?.length ||
      prefilledCategoryRef.current
    ) {
      return;
    }
    prefilledCategoryRef.current = true;

    if (!form.categoryId) {
      const matched = categories.find(
        (cat) => cat.name.toLowerCase() === profile.careType?.toLowerCase(),
      );
      if (matched) {
        dispatch(updateForm({ categoryId: matched.id }));
      }
    }
  }, [profile, categories, form.categoryId, dispatch]);

  const proceedToEstimate = () => {
    if (!caregiver) return;
    const totalAmountKobo = (
      BigInt(caregiver.hourlyRateKobo) * BigInt(Math.round(form.durationHours))
    ).toString();
    dispatch(setEstimate({ totalAmountKobo }));
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Service category
        </label>
        {categories && categories.length > 0 ? (
          <select
            value={form.categoryId}
            onChange={(event) =>
              dispatch(updateForm({ categoryId: event.target.value }))
            }
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          >
            <option value="">Select a care category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        ) : (
          <Input
            value={form.categoryId}
            onChange={(event) =>
              dispatch(updateForm({ categoryId: event.target.value }))
            }
            placeholder="e.g. Elderly Care"
            className="h-10 rounded-xl"
          />
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Service date &amp; time
        </label>
        <Input
          type="datetime-local"
          value={form.scheduledStart}
          onChange={(event) =>
            dispatch(updateForm({ scheduledStart: event.target.value }))
          }
          className="h-10 rounded-xl"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Duration (hours)
        </label>
        <Input
          type="number"
          min={1}
          value={form.durationHours}
          onChange={(event) =>
            dispatch(updateForm({ durationHours: Number(event.target.value) }))
          }
          className="h-10 rounded-xl"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Care address
        </label>
        <Input
          value={form.careAddress}
          onChange={(event) =>
            dispatch(updateForm({ careAddress: event.target.value }))
          }
          placeholder="e.g. 12 Adeola Odeku St, Victoria Island"
          className="h-10 rounded-xl"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Care requirements (optional)
        </label>
        <textarea
          value={form.careRequirements}
          onChange={(event) =>
            dispatch(updateForm({ careRequirements: event.target.value }))
          }
          rows={3}
          placeholder="Any medical notes, medication schedule, or special instructions"
          className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
        />
      </div>

      <Button
        onClick={proceedToEstimate}
        disabled={
          !form.categoryId ||
          !form.scheduledStart ||
          !form.careAddress ||
          !caregiver
        }
        size="lg"
        className="h-10 w-full rounded-full bg-brand-600 text-white hover:bg-brand-700"
      >
        Continue
      </Button>
    </div>
  );
}
