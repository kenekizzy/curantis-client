"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
} from "@/store/api/endpoints/profile.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const schema = z.object({
  fullName: z.string().min(2),
  state: z.string().min(1),
  lga: z.string().min(1),
  careRecipientName: z.string().optional(),
  careRecipientAge: z.coerce.number().optional(),
  careRecipientRel: z.string().optional(),
  careNeedsSummary: z.string().max(1000).optional(),
});

export function ProfileForm() {
  const { data: profile, isLoading } = useGetMyProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateMyProfileMutation();
  // No explicit `useForm<FormValues>()` generic — zod's `coerce.number()`
  // has a different input type (`unknown`, pre-coercion) than output type
  // (`number`), and pinning the generic to `z.infer<typeof schema>` (the
  // output type) conflicts with the resolver's own inferred input type.
  const { register, handleSubmit, reset } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (!profile) return;
    // The API returns nullable fields; the form only knows string/undefined.
    reset({
      fullName: profile.fullName,
      state: profile.state,
      lga: profile.lga,
      careRecipientName: profile.careRecipientName ?? undefined,
      careRecipientAge: profile.careRecipientAge ?? undefined,
      careRecipientRel: profile.careRecipientRel ?? undefined,
      careNeedsSummary: profile.careNeedsSummary ?? undefined,
    });
  }, [profile, reset]);

  if (isLoading) return <Skeleton className="h-80 rounded-card" />;

  return (
    <form
      onSubmit={handleSubmit((data) => updateProfile(data))}
      className="max-w-md space-y-3"
    >
      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Your full name
        </label>
        <Input {...register("fullName")} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            State
          </label>
          <Input {...register("state")} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            LGA
          </label>
          <Input {...register("lga")} />
        </div>
      </div>

      <hr className="border-border" />
      <p className="text-xs font-medium">Who needs care?</p>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Care recipient&apos;s name
        </label>
        <Input
          {...register("careRecipientName")}
          placeholder="e.g. My mother, Mrs. Adebayo"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            Age
          </label>
          <Input {...register("careRecipientAge")} type="number" />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            Relationship
          </label>
          <Input
            {...register("careRecipientRel")}
            placeholder="Mother, Father, Spouse..."
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Care needs summary
        </label>
        <textarea
          {...register("careNeedsSummary")}
          rows={3}
          maxLength={1000}
          placeholder="e.g. Diabetic, needs medication reminders at 9am and 6pm"
          className="w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-xs"
        />
      </div>

      <Button type="submit" disabled={isSaving} className="w-full">
        {isSaving ? "Saving..." : "Save profile"}
      </Button>
    </form>
  );
}
