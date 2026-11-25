# Client Phase 3 — Search & Discovery

> Caregiver search · Filters · Public profile · RTK Query tag-based caching
> **Estimated time:** ~3 days · First phase with real data fetching

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Caregiver RTK Query Endpoints](#-step-1--caregiver-rtk-query-endpoints)
- [Step 2 — Search Bar & Filters (UI Slice)](#-step-2--search-bar--filters-ui-slice)
- [Step 3 — Caregiver Grid with Infinite Scroll](#-step-3--caregiver-grid-with-infinite-scroll)
- [Step 4 — URL ↔ Redux Filter Sync](#-step-4--url--redux-filter-sync)
- [Step 5 — Caregiver Profile Page](#-step-5--caregiver-profile-page)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This is the client app's front door — the search page is server-rendered for SEO per the original architecture decision, with client-side filter interactivity layered on top via RTK Query. By the end, a client can search caregivers by location and category, refine with filters, infinite-scroll through results, and land on a full public profile page that respects every privacy boundary established on the backend (no student institution/gradYear, no client-identifying info).

---

## 📡 Step 1 — Caregiver RTK Query Endpoints

```typescript
// store/api/endpoints/caregivers.endpoints.ts
import { caregiverngApi } from '../caregiverng.api';

export interface Caregiver {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  workerType: 'HW' | 'HS';
  yearsExperience: number | null;
  hourlyRateKobo: string;
  state: string;
  lga: string;
  languages: string[];
  skills: string[];
  avgRating: number;
  reviewCount: number;
}

export interface SearchParams {
  q?: string;
  state?: string;
  lga?: string;
  categoryId?: string;
  minRating?: number;
  minRateKobo?: number;
  maxRateKobo?: number;
  workerType?: 'HW' | 'HS';
  languages?: string[];
  sort?: 'rating' | 'price_asc' | 'price_desc' | 'experience';
  cursor?: string;
  limit?: number;
}

interface SearchResponse {
  data: Caregiver[];
  meta: { next_cursor: string | null; has_more: boolean };
}

export const caregiversEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    searchCaregivers: build.query<SearchResponse, SearchParams>({
      query: (params) => ({ url: '/caregivers', params }),
      providesTags: (result) =>
        result
          ? [...result.data.map(({ id }) => ({ type: 'Caregiver' as const, id })), 'Caregiver']
          : ['Caregiver'],
    }),
    getCaregiverProfile: build.query<Caregiver & { credentials: any[] }, string>({
      query: (id) => `/caregivers/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Caregiver', id }],
    }),
    getCaregiverAvailability: build.query<{ slots: any[]; blocks: any[] }, { id: string; date: string }>({
      query: ({ id, date }) => `/caregivers/${id}/availability?date=${date}`,
    }),
  }),
});

export const { useSearchCaregiversQuery, useGetCaregiverProfileQuery, useGetCaregiverAvailabilityQuery, useLazySearchCaregiversQuery } = caregiversEndpoints;
```

> ⚠️ **`providesTags` on `searchCaregivers` tags both the list (`'Caregiver'`) and every individual result (`{ type: 'Caregiver', id }`).** This dual-tagging is what allows RTK Query to automatically refetch the search list if a single caregiver's data changes elsewhere in the app — for instance, if a review submitted in Client Phase 6 invalidates that specific caregiver's tag, this search query will refetch in the background to reflect the updated rating, without any explicit coordination code between the two features.

---

## 🔍 Step 2 — Search Bar & Filters (UI Slice)

```typescript
// store/slices/ui.slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SearchParams } from '../api/endpoints/caregivers.endpoints';

interface UIState {
  searchFilters: SearchParams;
  sidebarOpen: boolean;
  activeDrawer: string | null;
}

const initialState: UIState = {
  searchFilters: {},
  sidebarOpen: true,
  activeDrawer: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSearchFilters: (state, action: PayloadAction<Partial<SearchParams>>) => {
      state.searchFilters = { ...state.searchFilters, ...action.payload };
    },
    clearSearchFilters: (state) => {
      state.searchFilters = {};
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
  },
});

export const { setSearchFilters, clearSearchFilters, toggleSidebar } = uiSlice.actions;
export default uiSlice.reducer;

export const selectSearchFilters = (state: { ui: UIState }) => state.ui.searchFilters;
```

```typescript
// features/search/components/search-filters.tsx
'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSearchFilters, selectSearchFilters } from '@/store/slices/ui.slice';

const STATES = ['Lagos', 'Abuja', 'Rivers', 'Oyo'];

export function SearchFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectSearchFilters);

  return (
    <div className="space-y-3 rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">State</label>
        <select value={filters.state ?? ''} onChange={(e) => dispatch(setSearchFilters({ state: e.target.value || undefined }))}
                className="w-full rounded-md border px-2.5 py-1.5 text-xs">
          <option value="">Any state</option>
          {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Minimum rating</label>
        <input type="range" min={0} max={5} step={0.5} value={filters.minRating ?? 0}
               onChange={(e) => dispatch(setSearchFilters({ minRating: Number(e.target.value) || undefined }))}
               className="w-full" />
        <span className="text-[11px] text-[--color-text-secondary]">{filters.minRating ?? 0} stars and above</span>
      </div>

      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Sort by</label>
        <select value={filters.sort ?? 'rating'} onChange={(e) => dispatch(setSearchFilters({ sort: e.target.value as any }))}
                className="w-full rounded-md border px-2.5 py-1.5 text-xs">
          <option value="rating">Highest rated</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="experience">Most experienced</option>
        </select>
      </div>
    </div>
  );
}
```

> ⚠️ **Search filters live in a Redux slice, not RTK Query state, because they're client-owned UI state that happens to parameterize a server query — not server data itself.** This is the same distinction drawn for the admin dashboard's `selectUsersFilters` pattern: the filter selections are something the user controls locally, while the search results those filters produce are genuinely server state that belongs in `searchCaregivers`'s RTK Query cache.

---

## ♾️ Step 3 — Caregiver Grid with Infinite Scroll

```typescript
// features/search/components/caregiver-grid.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useSearchCaregiversQuery, Caregiver } from '@/store/api/endpoints/caregivers.endpoints';
import { selectSearchFilters } from '@/store/slices/ui.slice';
import { CaregiverCard } from './caregiver-card';

export function CaregiverGrid() {
  const filters = useAppSelector(selectSearchFilters);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [accumulated, setAccumulated] = useState<Caregiver[]>([]);

  const { data, isFetching, isLoading } = useSearchCaregiversQuery({ ...filters, cursor, limit: 20 });

  useEffect(() => {
    setCursor(undefined);
    setAccumulated([]);
  }, [filters]);

  useEffect(() => {
    if (data) setAccumulated((prev) => (cursor ? [...prev, ...data.data] : data.data));
  }, [data, cursor]);

  if (isLoading) return <CaregiverGridSkeleton />;
  if (!accumulated.length) return <EmptySearchState />;

  return (
    <div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {accumulated.map((caregiver) => <CaregiverCard key={caregiver.id} caregiver={caregiver} />)}
      </div>

      {data?.meta.has_more && (
        <button onClick={() => setCursor(data.meta.next_cursor!)} disabled={isFetching}
                className="mt-3 w-full rounded-md border border-[--color-border-secondary] py-2 text-xs">
          {isFetching ? 'Loading...' : 'Load more'}
        </button>
      )}
    </div>
  );
}

function CaregiverGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />
      ))}
    </div>
  );
}

function EmptySearchState() {
  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-8 text-center">
      <p className="text-xs text-[--color-text-secondary]">No caregivers found — try broadening your search.</p>
    </div>
  );
}
```

> ⚠️ **Resetting `accumulated` and `cursor` whenever `filters` changes is essential — without the first `useEffect`, changing a filter would append new results onto the previous, now-irrelevant result set instead of replacing it.** This local accumulation pattern exists because RTK Query's standard `useQuery` caches by exact argument combination (including `cursor`), so each cursor value gets its own cache entry rather than naturally appending — the component owns the responsibility of stitching pages together into one visible list.

---

## 🔗 Step 4 — URL ↔ Redux Filter Sync

```typescript
// features/search/hooks/use-search-filters.ts
'use client';

import { useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSearchFilters, selectSearchFilters } from '@/store/slices/ui.slice';

export function useSearchFiltersSync() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectSearchFilters);

  // URL → Redux on mount (deep-linkable search)
  useEffect(() => {
    const urlFilters: Record<string, string> = {};
    searchParams.forEach((value, key) => { urlFilters[key] = value; });
    if (Object.keys(urlFilters).length) dispatch(setSearchFilters(urlFilters));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redux → URL on filter change (shareable link)
  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.set(key, String(value));
    });
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [filters, pathname, router]);
}
```

> ⚠️ **This hook runs both directions deliberately: URL-to-Redux once on mount, then Redux-to-URL on every subsequent filter change.** This combination makes a search results page shareable — a client can copy the URL with filters applied and send it to a family member (a real product need for the diaspora user segment from the PRD), while also keeping the URL bar in sync as filters change locally, all without ever making the URL the actual source of truth for rendering (that's still Redux + RTK Query).

---

## 👁️ Step 5 — Caregiver Profile Page

```typescript
// app/(dashboard)/caregivers/[id]/page.tsx
'use client';

import { useParams } from 'next/navigation';
import { useGetCaregiverProfileQuery } from '@/store/api/endpoints/caregivers.endpoints';
import { ProfileHero } from '@/features/caregiver-profile/components/profile-hero';
import { ProfileCredentials } from '@/features/caregiver-profile/components/profile-credentials';
import { ProfileAvailability } from '@/features/caregiver-profile/components/profile-availability';
import { ProfileReviews } from '@/features/caregiver-profile/components/profile-reviews';
import { BookNowCta } from '@/features/caregiver-profile/components/book-now-cta';

export default function CaregiverProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: caregiver, isLoading } = useGetCaregiverProfileQuery(id);

  if (isLoading) return <ProfileSkeleton />;
  if (!caregiver) return <p className="text-xs text-[--color-text-secondary]">Caregiver not found</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <ProfileHero caregiver={caregiver} />
      {caregiver.workerType === 'HW' && <ProfileCredentials credentials={caregiver.credentials} />}
      <ProfileAvailability caregiverId={caregiver.id} />
      <ProfileReviews caregiverId={caregiver.id} />
      <BookNowCta caregiver={caregiver} />
    </div>
  );
}

function ProfileSkeleton() {
  return <div className="h-96 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;
}
```

> ⚠️ **The `Caregiver` TypeScript interface from Step 1 has no `institution`, `gradYear`, or `fieldOfStudy` fields at all — not optional fields that happen to be hidden, but fields that structurally don't exist on the client-facing type.** This is a stronger guarantee than a runtime check: even if the backend's `getPublicProfile` selector from backend Phase 3 ever accidentally leaked those fields in a response payload, TypeScript would flag any component code that tried to read them, since they're not part of the declared shape this frontend expects to receive.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/caregivers` | Search verified caregivers with filters |
| GET | `/caregivers/:id` | Get full public caregiver profile |
| GET | `/caregivers/:id/availability` | Get worker's available slots for a date range |

---

## ✅ Verification Checklist

- [ ] Changing the state filter triggers a new search and resets the accumulated results list
- [ ] "Load more" appends the next page of results without losing previously loaded items
- [ ] Searching with no matches shows the empty state, not a blank screen
- [ ] Copying the URL while filters are applied and opening it in a new tab/incognito window reproduces the same filtered search
- [ ] Caregiver profile page never displays `institution`, `gradYear`, or `fieldOfStudy` for an HS worker, confirmed by checking the actual network response shape, not just the rendered UI
- [ ] `ProfileCredentials` renders only for `workerType === 'HW'`, never for `HS`

---

## ⚠️ Common Pitfalls

> **Pitfall: trusting RTK Query's built-in pagination caching to handle infinite scroll without the local `accumulated` state.**
> RTK Query is excellent at caching individual query results by argument, but it does not automatically stitch multiple cursor-paginated pages into one combined list the way TanStack Query's `useInfiniteQuery` does natively. This is a genuine API difference between the two libraries — the manual accumulation pattern in Step 3 is the correct RTK Query approach, not a workaround for a missing feature you should keep hunting for.

> **Pitfall: the URL sync hook causing an infinite render loop if not scoped carefully.**
> If the Redux-to-URL effect's dependency array includes something that changes as a side effect of the URL changing (e.g. if `searchParams` itself were in the dependency array alongside `filters`), you'd get a render loop. Keep the two directions of sync in genuinely separate effects with tightly scoped dependencies, exactly as shown.

---

## ➡️ Next Phase

Move to **Client Phase 4 — Booking Flow**, which takes a client from this caregiver profile page through the full multi-step booking creation process.

---

## Refrences

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md