"use client";

import { useState, useEffect } from "react";
import { useAppSelector } from "@/store/hooks";
import {
  useSearchCaregiversQuery,
  type Caregiver,
} from "@/store/api/endpoints/caregivers.endpoints";
import { selectSearchFilters } from "@/store/slices/ui.slice";
import type { SearchParams } from "@/store/api/endpoints/caregivers.endpoints";
import { CaregiverCard } from "./caregiver-card";
import { Skeleton } from "@/components/ui/skeleton";

export function CaregiverGrid() {
  const filters = useAppSelector(selectSearchFilters);

  // Remounting on filter change resets `cursor`/`accumulated` for free —
  // simpler than an effect that resets local state on a prop change.
  return <CaregiverResults key={JSON.stringify(filters)} filters={filters} />;
}

function CaregiverResults({ filters }: { filters: SearchParams }) {
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [accumulated, setAccumulated] = useState<Caregiver[]>([]);

  const { data, isFetching, isLoading } = useSearchCaregiversQuery({
    ...filters,
    cursor,
    limit: 20,
  });

  useEffect(() => {
    // Subscribing to the RTK Query cache (an external system) — each new
    // page of `data` gets appended to the locally accumulated list, since
    // RTK Query caches pages by cursor rather than stitching them together.
    if (data) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAccumulated((prev) => (cursor ? [...prev, ...data.data] : data.data));
    }
  }, [data, cursor]);

  if (isLoading) return <CaregiverGridSkeleton />;
  if (!accumulated.length) return <EmptySearchState />;

  return (
    <div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {accumulated.map((caregiver) => (
          <CaregiverCard key={caregiver.id} caregiver={caregiver} />
        ))}
      </div>

      {(data?.meta.hasMore ?? data?.meta.has_more) &&
      (data?.meta.nextCursor ?? data?.meta.next_cursor) ? (
        <button
          onClick={() =>
            setCursor(
              (data?.meta.nextCursor ?? data?.meta.next_cursor) ?? undefined
            )
          }
          disabled={isFetching}
          className="mt-3 w-full rounded-md border border-border py-2 text-xs"
        >
          {isFetching ? "Loading..." : "Load more"}
        </button>
      ) : null}
    </div>
  );
}

function CaregiverGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-28 rounded-card" />
      ))}
    </div>
  );
}

function EmptySearchState() {
  return (
    <div className="rounded-card border border-border p-8 text-center">
      <p className="text-xs text-muted-foreground">
        No caregivers found — try broadening your search.
      </p>
    </div>
  );
}
