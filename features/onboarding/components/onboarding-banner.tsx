"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Sparkles } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import {
  selectAccessToken,
  selectCurrentUser,
} from "@/store/slices/auth.slice";
import {
  isClientProfileComplete,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  type ClientProfilePayload,
} from "@/store/api/endpoints/profile.endpoints";
import { Button } from "@/components/ui/button";
import {
  ONBOARDING_DRAFT_STORAGE_KEY,
  ONBOARDING_SKIP_STORAGE_KEY,
} from "../constants";

interface StoredOnboardingDraft {
  email?: string;
  profilePayload?: ClientProfilePayload;
  searchUrl?: string;
}

export function OnboardingBanner() {
  const router = useRouter();
  const accessToken = useAppSelector(selectAccessToken);
  const currentUser = useAppSelector(selectCurrentUser);
  const flushedDraftRef = useRef(false);

  const [createProfile] = useUpdateMyProfileMutation();
  const {
    data: profile,
    error,
    isLoading,
    isFetching,
  } = useGetMyProfileQuery(undefined, { skip: !accessToken });

  const isNotFound =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 404;

  const isMissingProfile = isNotFound || profile === null;
  const isIncomplete =
    Boolean(accessToken) &&
    !isLoading &&
    !isFetching &&
    (isMissingProfile ||
      (profile !== undefined && !isClientProfileComplete(profile)));

  // If the user closed the tab mid-onboarding, verified later, and logged back in,
  // flush their saved local onboarding draft via PUT /users/me/profile automatically.
  useEffect(() => {
    if (
      !isIncomplete ||
      flushedDraftRef.current ||
      typeof window === "undefined"
    ) {
      return;
    }

    const rawDraft = window.localStorage.getItem(ONBOARDING_DRAFT_STORAGE_KEY);
    if (rawDraft) {
      try {
        const draft = JSON.parse(rawDraft) as StoredOnboardingDraft;
        const userEmail = currentUser?.email?.trim().toLowerCase();
        if (
          draft.profilePayload &&
          (!draft.email || !userEmail || draft.email === userEmail)
        ) {
          flushedDraftRef.current = true;
          createProfile(draft.profilePayload)
            .unwrap()
            .then(() => {
              window.localStorage.removeItem(ONBOARDING_DRAFT_STORAGE_KEY);
              window.sessionStorage.removeItem(ONBOARDING_SKIP_STORAGE_KEY);
              toast.success("Your care profile has been saved.");
              router.replace(draft.searchUrl || "/search");
            })
            .catch(() => {
              flushedDraftRef.current = false;
            });
          return;
        }
      } catch {
        window.localStorage.removeItem(ONBOARDING_DRAFT_STORAGE_KEY);
      }
    }

    const skipped =
      window.sessionStorage.getItem(ONBOARDING_SKIP_STORAGE_KEY) === "1";
    if (!skipped) {
      router.replace("/onboarding");
    }
  }, [isIncomplete, currentUser, createProfile, router]);

  if (!isIncomplete) return null;

  return (
    <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 shadow-2xs dark:border-brand-500/25 dark:bg-brand-500/10 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
          <Sparkles className="size-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">
            Finish setting up your care profile
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Add your care preferences, location, and patient details for better
            caregiver matches.
          </p>
        </div>
      </div>

      <Button
        size="sm"
        className="h-9 shrink-0 rounded-full bg-brand-600 px-4 text-white hover:bg-brand-700"
        nativeButton={false}
        render={<Link href="/onboarding" />}
      >
        Complete setup
        <ArrowRight className="size-3.5" />
      </Button>
    </div>
  );
}
