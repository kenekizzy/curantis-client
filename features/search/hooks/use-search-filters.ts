"use client";

import { useEffect, useRef } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  replaceSearchFilters,
  selectSearchFilters,
} from "@/store/slices/ui.slice";
import type { SearchParams } from "@/store/api/endpoints/caregivers.endpoints";

const WORKER_TYPES = new Set(["HW", "HS"]);
const SORT_VALUES = new Set([
  "rating",
  "price_asc",
  "price_desc",
  "experience",
]);

function parseFiltersFromUrl(searchParams: URLSearchParams): SearchParams {
  const filters: SearchParams = {};

  const q = searchParams.get("q");
  if (q) filters.q = q;

  const state = searchParams.get("state");
  if (state) filters.state = state;

  const lga = searchParams.get("lga");
  if (lga) filters.lga = lga;

  const categoryId = searchParams.get("categoryId");
  if (categoryId) filters.categoryId = categoryId;

  const careType = searchParams.get("careType");
  if (careType) filters.careType = careType;

  const minRating = searchParams.get("minRating");
  if (minRating) filters.minRating = Number(minRating);

  const minRateKobo = searchParams.get("minRateKobo");
  if (minRateKobo) filters.minRateKobo = Number(minRateKobo);

  const maxRateKobo = searchParams.get("maxRateKobo");
  if (maxRateKobo) filters.maxRateKobo = Number(maxRateKobo);

  const workerType = searchParams.get("workerType");
  if (workerType && WORKER_TYPES.has(workerType)) {
    filters.workerType = workerType as SearchParams["workerType"];
  }

  const languages = searchParams.getAll("languages");
  if (languages.length) filters.languages = languages;

  const sort = searchParams.get("sort");
  if (sort && SORT_VALUES.has(sort)) {
    filters.sort = sort as SearchParams["sort"];
  }

  return filters;
}

export function useSearchFiltersSync() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectSearchFilters);
  const hasHydratedRef = useRef(false);

  // URL → Redux on mount (deep-linkable search & post-onboarding pre-filtering)
  useEffect(() => {
    const urlFilters = parseFiltersFromUrl(searchParams);
    if (Object.keys(urlFilters).length) {
      dispatch(replaceSearchFilters(urlFilters));
    }
    hasHydratedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redux → URL on subsequent filter changes (shareable link)
  useEffect(() => {
    if (!hasHydratedRef.current) return;

    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value === undefined || value === "") return;
      if (Array.isArray(value)) {
        value.forEach((item) => params.append(key, String(item)));
      } else {
        params.set(key, String(value));
      }
    });

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [filters, pathname, router]);
}
