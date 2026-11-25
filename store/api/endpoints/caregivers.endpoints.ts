import { caregiverngApi } from "../caregiverng.api";

export interface Caregiver {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  workerType: "HW" | "HS";
  yearsExperience: number | null;
  hourlyRateKobo: string;
  state: string;
  lga: string;
  languages: string[];
  skills: string[];
  avgRating: number;
  reviewCount: number;
}

export interface CaregiverCredential {
  id: string;
  title: string;
  issuer: string | null;
  issuedAt: string | null;
}

export interface AvailabilitySlot {
  start: string;
  end: string;
}

export interface AvailabilityBlock {
  start: string;
  end: string;
  reason: string | null;
}

export interface SearchParams {
  q?: string;
  state?: string;
  lga?: string;
  categoryId?: string;
  minRating?: number;
  minRateKobo?: number;
  maxRateKobo?: number;
  workerType?: "HW" | "HS";
  languages?: string[];
  sort?: "rating" | "price_asc" | "price_desc" | "experience";
  cursor?: string;
  limit?: number;
}

export interface SearchResponse {
  data: Caregiver[];
  meta: {
    nextCursor?: string | null;
    hasMore?: boolean;
    next_cursor?: string | null;
    has_more?: boolean;
  };
}

export const caregiversEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    searchCaregivers: build.query<SearchResponse, SearchParams>({
      query: (params) => ({ url: "/caregivers", params }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Caregiver" as const,
                id,
              })),
              "Caregiver",
            ]
          : ["Caregiver"],
    }),
    getCaregiverProfile: build.query<
      Caregiver & { credentials: CaregiverCredential[] },
      string
    >({
      query: (id) => `/caregivers/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Caregiver", id }],
    }),
    getCaregiverAvailability: build.query<
      { slots: AvailabilitySlot[]; blocks: AvailabilityBlock[] },
      { id: string; date: string }
    >({
      query: ({ id, date }) => `/caregivers/${id}/availability?date=${date}`,
    }),
  }),
});

export const {
  useSearchCaregiversQuery,
  useGetCaregiverProfileQuery,
  useGetCaregiverAvailabilityQuery,
  useLazySearchCaregiversQuery,
} = caregiversEndpoints;
