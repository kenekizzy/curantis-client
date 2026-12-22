"use client";

import { useSearchFiltersSync } from "../hooks/use-search-filters";
import { SearchFilters } from "./search-filters";
import { CaregiverGrid } from "./caregiver-grid";

export function SearchPageClient() {
  useSearchFiltersSync();

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Find a verified caregiver
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Filter NIN-checked nurses, aides, and physiotherapists by state,
          rating, and hourly rate.
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="w-full shrink-0 lg:sticky lg:top-20 lg:w-72">
          <SearchFilters />
        </aside>
        <div className="min-w-0 flex-1">
          <CaregiverGrid />
        </div>
      </div>
    </div>
  );
}
