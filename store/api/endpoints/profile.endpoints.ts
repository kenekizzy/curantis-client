import { caregiverngApi } from "../caregiverng.api";

export interface ClientProfile {
  fullName: string;
  avatarUrl: string | null;
  state: string;
  lga: string | null;
  homeAddress: string | null;
  careType: string | null;
  urgency: string | null;
  careRecipientName: string | null;
  careRecipientAge: number | null;
  careRecipientRel: string | null;
  careNeedsSummary: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
}

export type ClientProfilePayload = {
  fullName?: string;
  avatarUrl?: string;
  state?: string;
  lga?: string;
  homeAddress?: string;
  careType?: string;
  urgency?: string;
  careRecipientName?: string;
  careRecipientAge?: number;
  careRecipientRel?: string;
  careNeedsSummary?: string;
  emergencyName?: string;
  emergencyPhone?: string;
};

const WHITELISTED_STRING_KEYS = [
  "fullName",
  "avatarUrl",
  "state",
  "lga",
  "homeAddress",
  "careType",
  "urgency",
  "careRecipientName",
  "careRecipientRel",
  "careNeedsSummary",
  "emergencyName",
  "emergencyPhone",
] as const;

type WhitelistedStringKey = (typeof WHITELISTED_STRING_KEYS)[number];

/**
 * Keeps only whitelisted ClientProfile fields and strips empty strings so
 * strict backend DTO validation (whitelist + forbidNonWhitelisted) always passes.
 */
export function sanitizeClientProfilePayload(
  input: Record<string, unknown>,
): ClientProfilePayload {
  const payload: ClientProfilePayload = {};

  for (const key of WHITELISTED_STRING_KEYS) {
    const raw = input[key];
    if (typeof raw === "string") {
      const trimmed = raw.trim();
      if (trimmed.length > 0) {
        payload[key as WhitelistedStringKey] = trimmed;
      }
    }
  }

  const rawAge = input.careRecipientAge;
  if (typeof rawAge === "number" && Number.isFinite(rawAge)) {
    payload.careRecipientAge = Math.trunc(rawAge);
  } else if (typeof rawAge === "string" && rawAge.trim() !== "") {
    const parsed = Number(rawAge.trim());
    if (Number.isFinite(parsed)) {
      payload.careRecipientAge = Math.trunc(parsed);
    }
  }

  return payload;
}

export function extractClientProfile(response: unknown): ClientProfile | null {
  if (!response || typeof response !== "object") return null;

  if ("clientProfile" in response) {
    const nested = (response as { clientProfile?: ClientProfile | null })
      .clientProfile;
    return nested ?? null;
  }

  if ("profile" in response) {
    const nested = (response as { profile?: ClientProfile | null }).profile;
    return nested ?? null;
  }

  if (
    "fullName" in response ||
    "state" in response ||
    "careType" in response ||
    "homeAddress" in response
  ) {
    return response as ClientProfile;
  }

  return null;
}

export function isClientProfileComplete(
  profile: ClientProfile | null | undefined,
): boolean {
  return Boolean(profile?.fullName?.trim() && profile?.state?.trim());
}

export interface SignedAvatarUpload {
  uploadUrl: string;
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
  publicId: string;
  resourceType: string;
}

export interface RequestAvatarUploadDto {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  fileSize: number;
}

export const profileEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    getMyProfile: build.query<ClientProfile | null, void>({
      query: () => "/users/me/profile",
      transformResponse: (response: unknown) => extractClientProfile(response),
      providesTags: ["Profile"],
    }),
    updateMyProfile: build.mutation<ClientProfile, ClientProfilePayload>({
      query: (body) => ({
        url: "/users/me/profile",
        method: "PUT",
        body: sanitizeClientProfilePayload(body),
      }),
      transformResponse: (response: unknown) =>
        extractClientProfile(response) as ClientProfile,
      invalidatesTags: ["Profile"],
    }),
    patchMyProfile: build.mutation<ClientProfile, ClientProfilePayload>({
      query: (body) => ({
        url: "/users/me/profile",
        method: "PATCH",
        body: sanitizeClientProfilePayload(body),
      }),
      transformResponse: (response: unknown) =>
        extractClientProfile(response) as ClientProfile,
      invalidatesTags: ["Profile"],
    }),
    requestAvatarUpload: build.mutation<
      SignedAvatarUpload,
      RequestAvatarUploadDto
    >({
      query: (body) => ({
        url: "/users/me/avatar",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  usePatchMyProfileMutation,
  useRequestAvatarUploadMutation,
} = profileEndpoints;
