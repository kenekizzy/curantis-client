"use client";

import { useSearchFiltersSync } from "../hooks/use-search-filters";
import { SearchFilters } from "./search-filters";
import { CaregiverGrid } from "./caregiver-grid";

export function SearchPageClient() {
  useSearchFiltersSync();

  return (
    <div className="flex flex-1 flex-col gap-4 p-6 sm:flex-row">
      <aside className="w-full shrink-0 sm:w-64">
        <SearchFilters />
      </aside>
      <div className="flex-1">
        <CaregiverGrid />
      </div>
    </div>
  );
}
