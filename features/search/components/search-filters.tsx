"use client";

import type { ChangeEvent } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearSearchFilters,
  selectSearchFilters,
  setSearchFilters,
} from "@/store/slices/ui.slice";
import type { SearchParams } from "@/store/api/endpoints/caregivers.endpoints";
import { useGetServiceCategoriesQuery } from "@/store/api/endpoints/service-categories.endpoints";
import {
  matchNgStateOption,
  useNgLgasQuery,
  useNgStatesQuery,
} from "@/hooks/use-ng-locations";

const SORT_OPTIONS: {
  value: NonNullable<SearchParams["sort"]>;
  label: string;
}[] = [
  { value: "rating", label: "Highest rated" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "experience", label: "Most experienced" },
];

export function SearchFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectSearchFilters);
  const { data: categories } = useGetServiceCategoriesQuery();
  const {
    data: states,
    isLoading: statesLoading,
    isError: statesError,
  } = useNgStatesQuery();

  const matchedCategoryId =
    filters.categoryId ??
    (filters.careType && categories
      ? categories.find(
          (cat) => cat.name.toLowerCase() === filters.careType?.toLowerCase(),
        )?.id
      : undefined) ??
    "";

  const matchedState = matchNgStateOption(filters.state, states);
  const {
    data: lgas,
    isLoading: lgasLoading,
    isError: lgasError,
  } = useNgLgasQuery(matchedState);

  const hasActiveFilters = Boolean(
    filters.categoryId ||
      filters.careType ||
      filters.state ||
      filters.lga ||
      filters.minRating ||
      (filters.sort && filters.sort !== "rating"),
  );

  const handleCategoryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextId = event.target.value || undefined;
    dispatch(setSearchFilters({ categoryId: nextId, careType: undefined }));
  };

  const handleStateChange = (event: ChangeEvent<HTMLSelectElement>) => {
    dispatch(
      setSearchFilters({
        state: event.target.value || undefined,
        lga: undefined,
      }),
    );
  };

  const handleLgaChange = (
    event: ChangeEvent<HTMLSelectElement | HTMLInputElement>,
  ) => {
    dispatch(setSearchFilters({ lga: event.target.value || undefined }));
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
    <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="flex items-center justify-between border-b border-border/80 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-brand-600 dark:text-brand-500" />
          <p className="text-sm font-semibold text-foreground">Filters</p>
        </div>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={() => dispatch(clearSearchFilters())}
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-500"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        ) : null}
      </div>

      {categories && categories.length > 0 ? (
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Care type
          </label>
          <select
            value={matchedCategoryId}
            onChange={handleCategoryChange}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          >
            <option value="">All care types</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          State
        </label>
        <select
          value={matchedState}
          onChange={handleStateChange}
          disabled={statesLoading}
          className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 disabled:opacity-60"
        >
          <option value="">
            {statesLoading ? "Loading states..." : "Any state"}
          </option>
          {states?.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {statesError ? (
          <p className="mt-1 text-xs text-destructive">
            Couldn&apos;t load states — refresh to try again.
          </p>
        ) : null}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          LGA / Area
        </label>
        {lgasError ? (
          <input
            type="text"
            value={filters.lga ?? ""}
            onChange={handleLgaChange}
            placeholder="e.g. Isolo, Victoria Island"
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          />
        ) : (
          <select
            value={filters.lga ?? ""}
            onChange={handleLgaChange}
            disabled={!matchedState || lgasLoading}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 disabled:opacity-60"
          >
            <option value="">
              {!matchedState
                ? "Select state first"
                : lgasLoading
                  ? "Loading LGAs..."
                  : "Any LGA"}
            </option>
            {lgas?.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <label className="font-medium text-muted-foreground">
            Minimum rating
          </label>
          <span className="font-semibold text-brand-700 dark:text-brand-200">
            {filters.minRating ?? 0}★+
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={5}
          step={0.5}
          value={filters.minRating ?? 0}
          onChange={handleMinRatingChange}
          className="w-full accent-brand-600"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Sort by
        </label>
        <select
          value={filters.sort ?? "rating"}
          onChange={handleSortChange}
          className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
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
