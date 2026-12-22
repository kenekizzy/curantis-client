"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession, signIn, useSession } from "next-auth/react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Baby,
  Brain,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  HelpCircle,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectAccessToken,
  setCredentials,
} from "@/store/slices/auth.slice";
import {
  useRegisterMutation,
  useResendOtpMutation,
  useVerifyOtpMutation,
} from "@/store/api/endpoints/auth.endpoints";
import {
  isClientProfileComplete,
  useGetMyProfileQuery,
  usePatchMyProfileMutation,
  useUpdateMyProfileMutation,
} from "@/store/api/endpoints/profile.endpoints";
import { useGetServiceCategoriesQuery } from "@/store/api/endpoints/service-categories.endpoints";
import { OtpInput } from "@/features/auth/components/otp-input";
import { AvatarUploader } from "@/features/profile/components/avatar-uploader";
import { useAvatarUpload } from "@/features/profile/hooks/use-avatar-upload";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  CARE_NEED_SUGGESTIONS,
  FALLBACK_CARE_TYPES,
  ONBOARDING_DRAFT_STORAGE_KEY,
  ONBOARDING_SKIP_STORAGE_KEY,
  URGENCY_OPTIONS,
} from "../constants";
import {
  matchNgStateOption,
  useNgLgasQuery,
  useNgStatesQuery,
} from "@/hooks/use-ng-locations";
import {
  buildOnboardingProfilePayload,
  buildSearchRedirectUrl,
  normalizeNigerianPhone,
  preAuthOnboardingSchema,
  type PreAuthOnboardingValues,
} from "../validators/onboarding.schema";
import { OnboardingStepper } from "./onboarding-stepper";

const STEP_FIELDS: Record<number, (keyof PreAuthOnboardingValues)[]> = {
  1: ["careType", "urgency"],
  2: ["firstName", "lastName", "email", "phone", "state", "lga", "homeAddress"],
  3: ["careRecipientName", "careRecipientAge", "careNeedsSummary"],
  4: ["password", "acceptedTerms"],
};

function getCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("elder")) return Heart;
  if (lower.includes("surg") || lower.includes("nurs")) return Stethoscope;
  if (lower.includes("pediat") || lower.includes("child")) return Baby;
  if (lower.includes("physio") || lower.includes("rehab")) return Activity;
  if (lower.includes("mental") || lower.includes("counsel")) return Brain;
  return HelpCircle;
}

function getApiErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as { data?: { message?: string | string[] } }).data;
    if (typeof data?.message === "string") return data.message;
    if (Array.isArray(data?.message) && data.message[0]) {
      return data.message[0];
    }
  }
  return fallback;
}

export function OnboardingWizard() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: session, status: sessionStatus } = useSession();
  const accessToken = useAppSelector(selectAccessToken);
  const isSignedIn = sessionStatus === "authenticated";
  const hasToken = isSignedIn && Boolean(accessToken);

  const [step, setStep] = useState(1);
  const [stage, setStage] = useState<"form" | "otp">("form");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const { uploadAvatar, isUploading: isUploadingAvatar } = useAvatarUpload();

  const { data: categories, isLoading: isCategoriesLoading } =
    useGetServiceCategoriesQuery();
  const { data: existingProfile, isLoading: isProfileLoading } =
    useGetMyProfileQuery(undefined, {
      skip: !hasToken,
    });
  const shouldSkipOnboarding =
    isSignedIn && isClientProfileComplete(existingProfile);

  // Client-side guard: if an authenticated user's profile is already updated,
  // skip the onboarding flow and send them straight to the dashboard.
  useEffect(() => {
    if (shouldSkipOnboarding) {
      router.replace("/dashboard");
    }
  }, [shouldSkipOnboarding, router]);

  const [registerAccount, { isLoading: isRegistering }] = useRegisterMutation();
  const [verifyOtp, { isLoading: isVerifyingOtp }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResendingOtp }] = useResendOtpMutation();
  const [createProfile, { isLoading: isCreatingProfile }] =
    useUpdateMyProfileMutation();
  const [patchProfile, { isLoading: isPatchingProfile }] =
    usePatchMyProfileMutation();

  const careOptions =
    categories && categories.length > 0 ? categories : FALLBACK_CARE_TYPES;

  const {
    register,
    control,
    trigger,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<PreAuthOnboardingValues>({
    resolver: zodResolver(preAuthOnboardingSchema),
    defaultValues: {
      careType: "Elderly Care",
      categoryId: "",
      urgency: "This week",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      state: "Lagos",
      lga: "",
      homeAddress: "",
      careRecipientName: "",
      careRecipientAge: "",
      careNeedsSummary: "",
      password: "",
      acceptedTerms: false,
    },
  });

  // Sync first fetched category id when default careType matches a real category
  useEffect(() => {
    if (!categories?.length) return;
    const currentCareType = getValues("careType");
    const currentCategoryId = getValues("categoryId");
    if (currentCategoryId) return;

    const matched =
      categories.find(
        (cat) => cat.name.toLowerCase() === currentCareType.toLowerCase(),
      ) ?? categories[0];

    if (matched) {
      setValue("careType", matched.name);
      setValue("categoryId", matched.id);
    }
  }, [categories, getValues, setValue]);

  // Pre-fill from existing authenticated profile or session email
  useEffect(() => {
    if (session?.user?.email && !getValues("email")) {
      setValue("email", session.user.email);
    }
  }, [session, getValues, setValue]);

  useEffect(() => {
    if (!existingProfile) return;
    const nameParts = (existingProfile.fullName ?? "").trim().split(/\s+/);
    const firstName = nameParts[0] ?? "";
    const lastName = nameParts.slice(1).join(" ");
    const matchedCat = categories?.find(
      (c) =>
        existingProfile.careType &&
        c.name.toLowerCase() === existingProfile.careType.toLowerCase(),
    );

    reset({
      careType: existingProfile.careType || matchedCat?.name || "Elderly Care",
      categoryId: matchedCat?.id ?? "",
      urgency: existingProfile.urgency || "This week",
      firstName,
      lastName,
      email: session?.user?.email ?? getValues("email"),
      phone: "",
      state: existingProfile.state || "Lagos",
      lga: existingProfile.lga ?? "",
      homeAddress: existingProfile.homeAddress ?? "",
      careRecipientName: existingProfile.careRecipientName ?? "",
      careRecipientAge:
        existingProfile.careRecipientAge !== null
          ? String(existingProfile.careRecipientAge)
          : "",
      careNeedsSummary: existingProfile.careNeedsSummary ?? "",
      password: "",
      acceptedTerms: true,
    });
  }, [existingProfile, categories, session, getValues, reset]);

  const values = useWatch({ control });
  const {
    data: states,
    isLoading: statesLoading,
    isError: statesError,
  } = useNgStatesQuery();
  const matchedState = matchNgStateOption(values.state, states);
  const {
    data: lgas,
    isLoading: lgasLoading,
    isError: lgasError,
  } = useNgLgasQuery(matchedState);

  useEffect(() => {
    if (values.state && states?.length) {
      const normalized = matchNgStateOption(values.state, states);
      if (normalized !== values.state) {
        setValue("state", normalized);
      }
    }
  }, [states, values.state, setValue]);

  const stateRegistration = register("state");
  const summaryLength = values.careNeedsSummary?.length ?? 0;
  const password = values.password ?? "";
  const passwordChecks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasDigit: /\d/.test(password),
  };

  async function handleNext() {
    const fields = STEP_FIELDS[step];
    if (fields) {
      const fieldsToValidate =
        isSignedIn && step === 2
          ? fields.filter((field) => field !== "email")
          : fields;
      const valid = await trigger(fieldsToValidate);
      if (!valid) return;
    }
    setStep((prev) => Math.min(prev + 1, 4));
  }

  function handleBack() {
    if (stage === "otp") {
      setStage("form");
      setOtpError(null);
      return;
    }
    setStep((prev) => Math.max(prev - 1, 1));
  }

  function appendCareNeed(tag: string) {
    const current = (values.careNeedsSummary ?? "").trim();
    if (current.toLowerCase().includes(tag.toLowerCase())) return;
    const next = current ? `${current}. ${tag}` : tag;
    setValue("careNeedsSummary", next.slice(0, 1000), { shouldValidate: true });
  }

  function persistDraftForRecovery(formValues: PreAuthOnboardingValues) {
    if (typeof window === "undefined") return;
    const draft = {
      email: formValues.email.trim().toLowerCase(),
      profilePayload: buildOnboardingProfilePayload(formValues),
      searchUrl: buildSearchRedirectUrl(formValues),
    };
    window.localStorage.setItem(
      ONBOARDING_DRAFT_STORAGE_KEY,
      JSON.stringify(draft),
    );
  }

  async function handleStep4Submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRegisterError(null);

    if (isSignedIn) {
      const valid = await trigger([
        "careType",
        "urgency",
        "firstName",
        "lastName",
        "state",
        "lga",
        "homeAddress",
        "careRecipientName",
        "careRecipientAge",
        "careNeedsSummary",
      ]);
      if (!valid) return;

      const formValues = getValues();
      const payload = buildOnboardingProfilePayload(formValues);
      try {
        if (avatarFile) {
          try {
            payload.avatarUrl = await uploadAvatar(avatarFile);
          } catch {
            toast.warning(
              "Photo upload failed — saving your profile without a photo.",
            );
          }
        }
        if (existingProfile) {
          await patchProfile(payload).unwrap();
        } else {
          await createProfile(payload).unwrap();
        }
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem(ONBOARDING_SKIP_STORAGE_KEY);
          window.localStorage.removeItem(ONBOARDING_DRAFT_STORAGE_KEY);
        }
        toast.success("Your care profile is saved!");
        router.push(buildSearchRedirectUrl(formValues));
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, "Could not save your profile. Try again."),
        );
      }
      return;
    }

    const valid = await trigger(STEP_FIELDS[4]);
    if (!valid) return;

    const formValues = getValues();
    const normalizedPhone = normalizeNigerianPhone(formValues.phone);

    try {
      await registerAccount({
        email: formValues.email.trim(),
        password: formValues.password,
        role: "CLIENT",
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
      }).unwrap();

      persistDraftForRecovery(formValues);
      setOtpCode("");
      setOtpError(null);
      setStage("otp");
      toast.success("Verification code sent to your email.");
    } catch (err) {
      setRegisterError(
        getApiErrorMessage(
          err,
          "Registration failed — this email or phone may already be in use.",
        ),
      );
    }
  }

  async function handleVerifyAndComplete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (otpCode.length !== 6) return;

    const formValues = getValues();
    const email = formValues.email.trim();
    setOtpError(null);
    setIsFinalizing(true);

    try {
      // 1. Verify OTP
      await verifyOtp({ identifier: email, code: otpCode }).unwrap();

      // 2. Log in via NextAuth (calls POST /api/v1/auth/login with { identifier, password, role: "CLIENT" })
      const signInResult = await signIn("credentials", {
        email,
        password: formValues.password,
        redirect: false,
      });

      if (signInResult?.error) {
        throw new Error(
          "Account verified, but automatic sign-in failed. Please log in to continue.",
        );
      }

      const freshSession = await getSession();
      if (!freshSession?.accessToken || !freshSession.user?.id) {
        throw new Error(
          "Account verified, but session token was missing. Please log in.",
        );
      }

      // Sync token synchronously to Redux so RTK Query attaches Bearer JWT immediately
      dispatch(
        setCredentials({
          user: {
            id: freshSession.user.id,
            email: freshSession.user.email ?? email,
            phone: normalizeNigerianPhone(formValues.phone) ?? null,
            role: "CLIENT",
          },
          accessToken: freshSession.accessToken,
        }),
      );

      // 3. If user selected a profile photo in Step 2, sign & upload to Cloudinary
      //    now that we have a Bearer JWT, and include avatarUrl in PUT /users/me/profile
      const profilePayload = buildOnboardingProfilePayload(formValues);
      if (avatarFile) {
        try {
          profilePayload.avatarUrl = await uploadAvatar(avatarFile);
        } catch {
          toast.warning(
            "Photo upload failed — you can upload a photo anytime from Care Profile.",
          );
        }
      }

      // 4. Create ClientProfile via PUT /api/v1/users/me/profile (strict whitelisted fields only)
      await createProfile(profilePayload).unwrap();

      if (typeof window !== "undefined") {
        window.localStorage.removeItem(ONBOARDING_DRAFT_STORAGE_KEY);
        window.sessionStorage.removeItem(ONBOARDING_SKIP_STORAGE_KEY);
      }

      toast.success("Welcome to CareGiverNG! Finding your matched caregivers...");
      router.push(buildSearchRedirectUrl(formValues));
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : getApiErrorMessage(err, "Invalid or expired verification code.");
      setOtpError(message);
    } finally {
      setIsFinalizing(false);
    }
  }

  async function handleResendCode() {
    const email = getValues("email").trim();
    if (!email) return;
    try {
      await resendOtp({ identifier: email }).unwrap();
      toast.success("A new 6-digit verification code has been sent.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not resend code. Try again."));
    }
  }

  const isBusy =
    isRegistering ||
    isVerifyingOtp ||
    isUploadingAvatar ||
    isCreatingProfile ||
    isPatchingProfile ||
    isFinalizing;

  const fullNamePreview =
    `${values.firstName ?? ""} ${values.lastName ?? ""}`.trim();
  const locationPreview = [values.state, values.lga]
    .filter((part) => Boolean(part?.trim()))
    .join(", ");

  if (shouldSkipOnboarding || (isSignedIn && isProfileLoading)) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <Skeleton className="h-8 w-full rounded-full" />
        <Skeleton className="h-[460px] w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8">
      <OnboardingStepper
        currentStep={step}
        onStepSelect={setStep}
        locked={stage === "otp"}
      />

      {stage === "otp" ? (
        <form
          onSubmit={handleVerifyAndComplete}
          className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-brand-900/5 dark:shadow-black/30 sm:p-9"
        >
          <span className="inline-flex items-center gap-1.5 rounded-badge bg-brand-100 px-3 py-1 text-[11px] font-semibold tracking-wide text-brand-700 uppercase dark:bg-brand-500/15 dark:text-brand-200">
            Verify email
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
            Enter your 6-digit code
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            We sent a verification code to{" "}
            <span className="font-medium text-foreground">{values.email}</span>.
            Once verified, we&apos;ll save your care profile and show matched
            caregivers right away.
          </p>

          <div className="mt-6">
            <OtpInput
              value={otpCode}
              onChange={setOtpCode}
              disabled={isBusy}
              hasError={Boolean(otpError)}
            />
          </div>

          {otpError ? (
            <p className="mt-3 text-xs text-destructive">{otpError}</p>
          ) : null}

          <div className="mt-6 space-y-3">
            <Button
              type="submit"
              size="lg"
              disabled={isBusy || otpCode.length !== 6}
              className="h-11 w-full rounded-full bg-brand-600 text-white hover:bg-brand-700"
            >
              {isBusy ? "Verifying & setting up profile..." : "Verify & continue"}
              {isBusy ? null : <CheckCircle2 className="size-4" />}
            </Button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={handleBack}
                disabled={isBusy}
                className="font-medium text-muted-foreground hover:text-foreground"
              >
                ← Change email
              </button>
              <button
                type="button"
                onClick={handleResendCode}
                disabled={isResendingOtp || isBusy}
                className="font-medium text-brand-600 hover:underline dark:text-brand-500"
              >
                {isResendingOtp ? "Resending..." : "Resend code"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleStep4Submit}
          className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-brand-900/5 dark:shadow-black/30 sm:p-9"
        >
          {step === 1 ? (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                  What type of care do you need?
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  We&apos;ll match you with the right verified caregiver.
                </p>
              </div>

              {isCategoriesLoading ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-24 rounded-2xl" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {careOptions.map((category) => {
                    const Icon = getCategoryIcon(category.name);
                    const selected =
                      values.careType?.toLowerCase() ===
                      category.name.toLowerCase();

                    return (
                      <button
                        key={category.id || category.name}
                        type="button"
                        onClick={() => {
                          setValue("careType", category.name, {
                            shouldValidate: true,
                          });
                          setValue("categoryId", category.id, {
                            shouldValidate: true,
                          });
                        }}
                        className={cn(
                          "flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all",
                          selected
                            ? "border-brand-600 bg-brand-50/80 ring-2 ring-brand-600/15 dark:border-brand-500 dark:bg-brand-500/15 dark:ring-brand-500/20"
                            : "border-border bg-background hover:border-brand-200 hover:bg-brand-50/40 dark:hover:border-brand-500/30 dark:hover:bg-brand-500/5",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-full transition-colors",
                            selected
                              ? "bg-brand-600 text-white"
                              : "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200",
                          )}
                        >
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            {category.name}
                          </p>
                          {category.description ? (
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                              {category.description}
                            </p>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {errors.careType ? (
                <p className="text-xs text-destructive">
                  {errors.careType.message}
                </p>
              ) : null}

              <div>
                <p className="mb-2.5 text-sm font-semibold text-foreground">
                  How soon do you need care?
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {URGENCY_OPTIONS.map((option) => {
                    const selected = values.urgency === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setValue("urgency", option, { shouldValidate: true })
                        }
                        className={cn(
                          "rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:text-sm",
                          selected
                            ? "border-brand-600 bg-brand-600 text-white shadow-xs"
                            : "border-border bg-background text-muted-foreground hover:border-brand-200 hover:bg-brand-50 hover:text-foreground dark:hover:border-brand-500/30 dark:hover:bg-brand-500/10",
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                {errors.urgency ? (
                  <p className="mt-1.5 text-xs text-destructive">
                    {errors.urgency.message}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                  Your contact details
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  We&apos;ll use this to send you caregiver matches and updates.
                </p>
              </div>

              <AvatarUploader
                currentUrl={existingProfile?.avatarUrl}
                selectedFile={avatarFile}
                fallbackName={fullNamePreview || values.email}
                allowRemove
                onSelectFile={(file) => setAvatarFile(file)}
                onRemove={() => setAvatarFile(null)}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    First name
                  </label>
                  <Input
                    {...register("firstName")}
                    placeholder="e.g. Ngozi"
                    className="h-11 rounded-xl bg-muted/40"
                  />
                  {errors.firstName ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.firstName.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Last name
                  </label>
                  <Input
                    {...register("lastName")}
                    placeholder="e.g. Okafor"
                    className="h-11 rounded-xl bg-muted/40"
                  />
                  {errors.lastName ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.lastName.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Email address
                  </label>
                  <Input
                    {...register("email")}
                    type="email"
                    disabled={isSignedIn}
                    placeholder="you@example.com"
                    className="h-11 rounded-xl bg-muted/40"
                  />
                  {errors.email ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Phone number{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <Input
                    {...register("phone")}
                    type="tel"
                    placeholder="e.g. 08098765432"
                    className="h-11 rounded-xl bg-muted/40"
                  />
                  {errors.phone ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.phone.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    City / State
                  </label>
                  <select
                    {...stateRegistration}
                    disabled={statesLoading}
                    onChange={(e) => {
                      void stateRegistration.onChange(e);
                      setValue("lga", "");
                    }}
                    className="h-11 w-full rounded-xl border border-input bg-muted/40 px-3.5 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 disabled:opacity-60"
                  >
                    <option value="">
                      {statesLoading ? "Loading states..." : "Select state"}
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
                  {errors.state ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.state.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    LGA / Area{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  {lgasError ? (
                    <Input
                      {...register("lga")}
                      placeholder="e.g. Victoria Island"
                      className="h-11 rounded-xl bg-muted/40"
                    />
                  ) : (
                    <select
                      {...register("lga")}
                      disabled={!values.state || lgasLoading}
                      className="h-11 w-full rounded-xl border border-input bg-muted/40 px-3.5 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 disabled:opacity-60"
                    >
                      <option value="">
                        {!values.state
                          ? "Select state first"
                          : lgasLoading
                            ? "Loading LGAs..."
                            : "Select LGA"}
                      </option>
                      {lgas?.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Home address{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <Input
                  {...register("homeAddress")}
                  placeholder="e.g. 12 Adeola Odeku St"
                  className="h-11 rounded-xl bg-muted/40"
                />
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                  About the patient
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  This helps us match the most suitable caregiver.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Patient&apos;s name{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <Input
                    {...register("careRecipientName")}
                    placeholder="e.g. Chief Emmanuel Okafor"
                    className="h-11 rounded-xl bg-muted/40"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Patient&apos;s age
                  </label>
                  <Input
                    {...register("careRecipientAge")}
                    type="number"
                    min={0}
                    max={130}
                    placeholder="e.g. 78"
                    className="h-11 rounded-xl bg-muted/40"
                  />
                  {errors.careRecipientAge ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.careRecipientAge.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">
                    Medical condition / special needs{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <span className="text-xs text-muted-foreground">
                    {summaryLength}/1000
                  </span>
                </div>
                <textarea
                  {...register("careNeedsSummary")}
                  rows={4}
                  maxLength={1000}
                  placeholder="e.g. Mild dementia, needs daily medication reminders and mobility assistance"
                  className="w-full rounded-xl border border-input bg-muted/40 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
                />
                {errors.careNeedsSummary ? (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.careNeedsSummary.message}
                  </p>
                ) : null}

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {CARE_NEED_SUGGESTIONS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => appendCareNeed(tag)}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 dark:hover:border-brand-500/30 dark:hover:bg-brand-500/10 dark:hover:text-brand-200"
                    >
                      <Sparkles className="size-3 text-brand-600 dark:text-brand-500" />
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl border border-brand-200/80 bg-brand-50 p-4 text-xs text-brand-900 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-100">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-500" />
                <p className="leading-relaxed">
                  Patient information is kept strictly confidential and only
                  shared with matched caregivers after your approval.
                </p>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                  {isSignedIn ? "Confirm your care profile" : "Create your account"}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isSignedIn
                    ? "Review your request summary and start browsing matched caregivers."
                    : "Almost done — set a password to secure your account."}
                </p>
              </div>

              {!isSignedIn ? (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={values.email ?? ""}
                        readOnly
                        className="h-11 rounded-xl bg-muted/60 pl-10 text-muted-foreground"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        {...register("password")}
                        type={showPassword ? "text" : "password"}
                        placeholder="Min. 8 characters"
                        className="h-11 rounded-xl bg-muted/40 pr-10 pl-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1",
                          passwordChecks.minLength
                            ? "text-verified"
                            : "text-muted-foreground",
                        )}
                      >
                        <Check className="size-3.5" />
                        8+ characters
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1",
                          passwordChecks.hasUpper
                            ? "text-verified"
                            : "text-muted-foreground",
                        )}
                      >
                        <Check className="size-3.5" />
                        1 uppercase letter
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1",
                          passwordChecks.hasDigit
                            ? "text-verified"
                            : "text-muted-foreground",
                        )}
                      >
                        <Check className="size-3.5" />
                        1 number
                      </span>
                    </div>
                    {errors.password ? (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.password.message}
                      </p>
                    ) : null}
                  </div>
                </>
              ) : null}

              <div className="rounded-2xl border border-brand-200/80 bg-brand-50/70 p-5 dark:border-brand-500/20 dark:bg-brand-500/10">
                <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-200">
                  Your request summary
                </p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Care type</dt>
                    <dd className="text-right font-medium text-foreground">
                      {values.careType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Urgency</dt>
                    <dd className="text-right font-medium text-foreground">
                      {values.urgency}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Your name</dt>
                    <dd className="text-right font-medium text-foreground">
                      {fullNamePreview || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Location</dt>
                    <dd className="text-right font-medium text-foreground">
                      {locationPreview || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Patient</dt>
                    <dd className="text-right font-medium text-foreground">
                      {values.careRecipientName
                        ? `${values.careRecipientName}${values.careRecipientAge ? `, age ${values.careRecipientAge}` : ""}`
                        : "Not specified"}
                    </dd>
                  </div>
                </dl>
              </div>

              {!isSignedIn ? (
                <div>
                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
                    <Checkbox
                      checked={Boolean(values.acceptedTerms)}
                      onCheckedChange={(checked) =>
                        setValue("acceptedTerms", Boolean(checked), {
                          shouldValidate: true,
                        })
                      }
                      className="mt-0.5 rounded data-checked:border-brand-600 data-checked:bg-brand-600"
                    />
                    <span>
                      I agree to the{" "}
                      <Link
                        href="/terms"
                        className="font-medium text-brand-600 hover:underline dark:text-brand-500"
                      >
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy"
                        className="font-medium text-brand-600 hover:underline dark:text-brand-500"
                      >
                        Privacy Policy
                      </Link>
                      . I understand my payment will be held in escrow until
                      care is confirmed.
                    </span>
                  </label>
                  {errors.acceptedTerms ? (
                    <p className="mt-1.5 text-xs text-destructive">
                      {errors.acceptedTerms.message}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {registerError ? (
                <p className="text-xs text-destructive">{registerError}</p>
              ) : null}
            </div>
          ) : null}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
            {step === 1 ? (
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="size-4" />
                Back to home
              </Link>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleBack}
                className="h-10 rounded-full px-5"
              >
                <ArrowLeft className="size-4" />
                Back
              </Button>
            )}

            {step < 4 ? (
              <Button
                type="button"
                size="lg"
                onClick={handleNext}
                className="h-10 rounded-full bg-brand-600 px-6 text-white hover:bg-brand-700"
              >
                Continue
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="lg"
                disabled={isBusy}
                className="h-10 rounded-full bg-brand-600 px-6 text-white hover:bg-brand-700"
              >
                {isBusy
                  ? isSignedIn
                    ? "Saving profile..."
                    : "Creating account..."
                  : isSignedIn
                    ? "Save & find caregivers"
                    : "Create account"}
                {isBusy ? null : <ArrowRight className="size-4" />}
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
