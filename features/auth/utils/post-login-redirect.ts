import {
  extractClientProfile,
  isClientProfileComplete,
  sanitizeClientProfilePayload,
  type ClientProfilePayload,
} from "@/store/api/endpoints/profile.endpoints";
import {
  ONBOARDING_DRAFT_STORAGE_KEY,
  ONBOARDING_SKIP_STORAGE_KEY,
} from "@/features/onboarding/constants";

interface StoredOnboardingDraft {
  email?: string;
  profilePayload?: ClientProfilePayload;
  searchUrl?: string;
}

export { isClientProfileComplete };

function unwrapEnvelope(body: unknown): unknown {
  if (
    body &&
    typeof body === "object" &&
    "success" in body &&
    "data" in body
  ) {
    return (body as { data: unknown }).data;
  }
  return body;
}

/**
 * Checks whether the newly authenticated user already has an updated
 * ClientProfile. If not, flushes any matching local onboarding draft via
 * PUT /users/me/profile or sends the user straight to /onboarding.
 * Otherwise returns "/dashboard".
 */
export async function resolvePostLoginDestination(
  accessToken: string | undefined,
  email?: string | null,
): Promise<string> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!accessToken || !apiUrl) return "/dashboard";

  try {
    const res = await fetch(`${apiUrl}/users/me/profile`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    if (res.ok) {
      const json: unknown = await res.json();
      const profile = extractClientProfile(unwrapEnvelope(json));
      if (isClientProfileComplete(profile)) {
        return "/dashboard";
      }
    } else if (res.status !== 404) {
      // Unexpected server error — don't trap the user out of the dashboard
      return "/dashboard";
    }
  } catch {
    return "/dashboard";
  }

  // Profile is missing or incomplete: flush any saved mid-onboarding draft first
  if (typeof window !== "undefined") {
    const rawDraft = window.localStorage.getItem(ONBOARDING_DRAFT_STORAGE_KEY);
    if (rawDraft) {
      try {
        const draft = JSON.parse(rawDraft) as StoredOnboardingDraft;
        const normalizedEmail = email?.trim().toLowerCase();
        if (
          draft.profilePayload &&
          (!draft.email || !normalizedEmail || draft.email === normalizedEmail)
        ) {
          const putRes = await fetch(`${apiUrl}/users/me/profile`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify(
              sanitizeClientProfilePayload(draft.profilePayload),
            ),
          });
          if (putRes.ok) {
            window.localStorage.removeItem(ONBOARDING_DRAFT_STORAGE_KEY);
            window.sessionStorage.removeItem(ONBOARDING_SKIP_STORAGE_KEY);
            return draft.searchUrl || "/dashboard";
          }
        }
      } catch {
        window.localStorage.removeItem(ONBOARDING_DRAFT_STORAGE_KEY);
      }
    }

    window.sessionStorage.removeItem(ONBOARDING_SKIP_STORAGE_KEY);
  }

  return "/onboarding";
}
