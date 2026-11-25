"use client";

import type { ChangeEvent } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSearchFilters, selectSearchFilters } from "@/store/slices/ui.slice";
import type { SearchParams } from "@/store/api/endpoints/caregivers.endpoints";

const STATES = ["Lagos", "Abuja", "Rivers", "Oyo"];

const SORT_OPTIONS: { value: NonNullable<SearchParams["sort"]>; label: string }[] = [
  { value: "rating", label: "Highest rated" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "experience", label: "Most experienced" },
];

export function SearchFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectSearchFilters);

  const handleStateChange = (event: ChangeEvent<HTMLSelectElement>) => {
    dispatch(setSearchFilters({ state: event.target.value || undefined }));
  };

  const handleMinRatingChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = Number(event.target.value);
    dispatch(setSearchFilters({ minRating: value || undefined }));
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    dispatch(
      setSearchFilters({ sort: event.target.value as SearchParams["sort"] }),
    );
  };

  return (
    <div className="space-y-3 rounded-card border border-border p-3">
      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          State
        </label>
        <select
          value={filters.state ?? ""}
          onChange={handleStateChange}
          className="w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-xs"
        >
          <option value="">Any state</option>
          {STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Minimum rating
        </label>
        <input
          type="range"
          min={0}
          max={5}
          step={0.5}
          value={filters.minRating ?? 0}
          onChange={handleMinRatingChange}
          className="w-full"
        />
        <span className="text-[11px] text-muted-foreground">
          {filters.minRating ?? 0} stars and above
        </span>
      </div>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Sort by
        </label>
        <select
          value={filters.sort ?? "rating"}
          onChange={handleSortChange}
          className="w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-xs"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
