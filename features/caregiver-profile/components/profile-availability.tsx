"use client";

import { useGetCaregiverAvailabilityQuery } from "@/store/api/endpoints/caregivers.endpoints";
import { Skeleton } from "@/components/ui/skeleton";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function ProfileAvailability({ caregiverId }: { caregiverId: string }) {
  const date = todayIsoDate();
  const { data, isLoading } = useGetCaregiverAvailabilityQuery({
    id: caregiverId,
    date,
  });

  return (
    <div className="rounded-card border border-border p-4">
      <h2 className="mb-2 text-sm font-semibold">Availability</h2>
      {isLoading ? (
        <Skeleton className="h-4 w-40" />
      ) : (
        <p className="text-sm text-muted-foreground">
          {data?.slots.length
            ? `${data.slots.length} open slot${data.slots.length === 1 ? "" : "s"} today`
            : "No open slots today"}
          . Full calendar booking arrives in a later phase.
        </p>
      )}
    </div>
  );
}
