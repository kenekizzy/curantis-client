"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useAppSelector } from "@/store/hooks";
import { selectAccessToken } from "@/store/slices/auth.slice";
import {
  useGetMyProfileQuery,
  usePatchMyProfileMutation,
  useUpdateMyProfileMutation,
} from "@/store/api/endpoints/profile.endpoints";
import { useGetServiceCategoriesQuery } from "@/store/api/endpoints/service-categories.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  NIGERIAN_STATES,
  URGENCY_OPTIONS,
} from "@/features/onboarding/constants";
import {
  buildProfileEditPayload,
  profileEditSchema,
  type ProfileEditValues,
} from "@/features/onboarding/validators/onboarding.schema";
import { useAvatarUpload } from "../hooks/use-avatar-upload";
import { AvatarUploader } from "./avatar-uploader";

export function ProfileForm() {
  const accessToken = useAppSelector(selectAccessToken);
  const { data: profile, isLoading } = useGetMyProfileQuery(undefined, {
    skip: !accessToken,
  });
  const { data: categories } = useGetServiceCategoriesQuery();
  const [createProfile, { isLoading: isCreating }] =
    useUpdateMyProfileMutation();
  const [patchProfile, { isLoading: isPatching }] = usePatchMyProfileMutation();
  const {
    uploadAvatar,
    isUploading: isUploadingAvatar,
    error: avatarError,
  } = useAvatarUpload();

  const isSaving = isCreating || isPatching;

  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileEditValues>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: {
      fullName: "",
      avatarUrl: "",
      state: "",
      lga: "",
      homeAddress: "",
      careType: "",
      urgency: "",
      careRecipientName: "",
      careRecipientAge: "",
      careRecipientRel: "",
      careNeedsSummary: "",
      emergencyName: "",
      emergencyPhone: "",
    },
  });

  useEffect(() => {
    if (!profile) return;
    reset({
      fullName: profile.fullName ?? "",
      avatarUrl: profile.avatarUrl ?? "",
      state: profile.state ?? "",
      lga: profile.lga ?? "",
      homeAddress: profile.homeAddress ?? "",
      careType: profile.careType ?? "",
      urgency: profile.urgency ?? "",
      careRecipientName: profile.careRecipientName ?? "",
      careRecipientAge:
        profile.careRecipientAge !== null
          ? String(profile.careRecipientAge)
          : "",
      careRecipientRel: profile.careRecipientRel ?? "",
      careNeedsSummary: profile.careNeedsSummary ?? "",
      emergencyName: profile.emergencyName ?? "",
      emergencyPhone: profile.emergencyPhone ?? "",
    });
  }, [profile, reset]);

  const avatarUrl = useWatch({ control, name: "avatarUrl" });
  const fullName = useWatch({ control, name: "fullName" });

  async function handleAvatarSelected(file: File) {
    try {
      // Steps 1 & 2: Sign via POST /users/me/avatar and upload directly to Cloudinary
      const secureUrl = await uploadAvatar(file);
      setValue("avatarUrl", secureUrl, { shouldValidate: true });

      // Step 3: Immediately persist avatarUrl via PATCH /users/me/profile when profile exists
      if (profile) {
        await patchProfile({ avatarUrl: secureUrl }).unwrap();
        toast.success("Profile photo updated.");
      } else {
        toast.success("Photo uploaded — click Save profile to finish.");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not upload profile photo.";
      toast.error(message);
    }
  }

  async function onSubmit(values: ProfileEditValues) {
    const payload = buildProfileEditPayload(values);
    try {
      if (profile) {
        await patchProfile(payload).unwrap();
      } else {
        await createProfile(payload).unwrap();
      }
      toast.success("Profile saved.");
    } catch {
      toast.error("Could not save profile. Please try again.");
    }
  }

  if (isLoading) return <Skeleton className="h-96 rounded-2xl" />;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <AvatarUploader
        currentUrl={avatarUrl}
        fallbackName={fullName}
        isUploading={isUploadingAvatar}
        externalError={avatarError}
        onSelectFile={handleAvatarSelected}
      />

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Your full name
        </label>
        <Input {...register("fullName")} className="h-10 rounded-xl" />
        {errors.fullName ? (
          <p className="mt-1 text-xs text-destructive">
            {errors.fullName.message}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            State
          </label>
          <select
            {...register("state")}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          >
            <option value="">Select state</option>
            {NIGERIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {errors.state ? (
            <p className="mt-1 text-xs text-destructive">
              {errors.state.message}
            </p>
          ) : null}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            LGA (optional)
          </label>
          <Input
            {...register("lga")}
            placeholder="e.g. Victoria Island"
            className="h-10 rounded-xl"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Home address (optional)
        </label>
        <Input
          {...register("homeAddress")}
          placeholder="e.g. 12 Adeola Odeku St"
          className="h-10 rounded-xl"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Preferred care type
          </label>
          {categories && categories.length > 0 ? (
            <select
              {...register("careType")}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
            >
              <option value="">Not specified</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          ) : (
            <Input
              {...register("careType")}
              placeholder="e.g. Elderly Care"
              className="h-10 rounded-xl"
            />
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Urgency
          </label>
          <select
            {...register("urgency")}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          >
            <option value="">Not specified</option>
            {URGENCY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <hr className="border-border" />
      <p className="text-sm font-semibold text-foreground">Who needs care?</p>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Care recipient&apos;s name
        </label>
        <Input
          {...register("careRecipientName")}
          placeholder="e.g. Chief Emmanuel Okafor"
          className="h-10 rounded-xl"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Age
          </label>
          <Input
            {...register("careRecipientAge")}
            type="number"
            min={0}
            max={130}
            className="h-10 rounded-xl"
          />
          {errors.careRecipientAge ? (
            <p className="mt-1 text-xs text-destructive">
              {errors.careRecipientAge.message}
            </p>
          ) : null}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Relationship
          </label>
          <Input
            {...register("careRecipientRel")}
            placeholder="Mother, Father, Spouse..."
            className="h-10 rounded-xl"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Care needs summary
        </label>
        <textarea
          {...register("careNeedsSummary")}
          rows={3}
          maxLength={1000}
          placeholder="e.g. Elderly father with mild dementia and hypertension. Requires daily medication reminders and mobility assistance."
          className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
        />
        {errors.careNeedsSummary ? (
          <p className="mt-1 text-xs text-destructive">
            {errors.careNeedsSummary.message}
          </p>
        ) : null}
      </div>

      <hr className="border-border" />
      <p className="text-sm font-semibold text-foreground">Emergency contact</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Contact name
          </label>
          <Input
            {...register("emergencyName")}
            placeholder="e.g. Chukwuemeka Okafor"
            className="h-10 rounded-xl"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Contact phone
          </label>
          <Input
            {...register("emergencyPhone")}
            type="tel"
            placeholder="e.g. +2348098765432"
            className="h-10 rounded-xl"
          />
          {errors.emergencyPhone ? (
            <p className="mt-1 text-xs text-destructive">
              {errors.emergencyPhone.message}
            </p>
          ) : null}
        </div>
      </div>

      <Button
        type="submit"
        disabled={isSaving || isUploadingAvatar}
        size="lg"
        className="h-10 w-full rounded-full bg-brand-600 text-white hover:bg-brand-700"
      >
        {isSaving ? "Saving..." : "Save profile"}
      </Button>
    </form>
  );
}
