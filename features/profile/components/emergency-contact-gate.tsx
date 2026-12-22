"use client";

import { useState } from "react";
import { useAppSelector } from "@/store/hooks";
import { selectAccessToken } from "@/store/slices/auth.slice";
import {
  useGetMyProfileQuery,
  usePatchMyProfileMutation,
  useUpdateMyProfileMutation,
} from "@/store/api/endpoints/profile.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function useEmergencyContactRequired(): boolean {
  const accessToken = useAppSelector(selectAccessToken);
  const { data: profile, isLoading } = useGetMyProfileQuery(undefined, {
    skip: !accessToken,
  });
  if (!accessToken || isLoading) return false;
  return !profile?.emergencyName || !profile?.emergencyPhone;
}

export function EmergencyContactModal({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const accessToken = useAppSelector(selectAccessToken);
  const { data: profile } = useGetMyProfileQuery(undefined, {
    skip: !accessToken,
  });
  const [createProfile, { isLoading: isCreating }] =
    useUpdateMyProfileMutation();
  const [patchProfile, { isLoading: isPatching }] = usePatchMyProfileMutation();

  const isLoading = isCreating || isPatching;

  const submit = async () => {
    try {
      if (profile) {
        await patchProfile({
          emergencyName: name,
          emergencyPhone: phone,
        }).unwrap();
      } else {
        await createProfile({
          emergencyName: name,
          emergencyPhone: phone,
        }).unwrap();
      }
      onComplete();
    } catch {
      // form stays open for a retry
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
        <h2 className="mb-1 text-base font-semibold text-foreground">
          Emergency contact required
        </h2>
        <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
          Add an emergency contact before booking your first caregiver.
        </p>

        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Contact name"
          className="mb-2.5 h-10 rounded-xl"
        />
        <Input
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="Contact phone (e.g. +2348098765432)"
          className="mb-4 h-10 rounded-xl"
        />

        <Button
          onClick={submit}
          disabled={!name.trim() || !phone.trim() || isLoading}
          className="h-10 w-full rounded-full bg-brand-600 text-white hover:bg-brand-700"
        >
          {isLoading ? "Saving..." : "Continue to booking"}
        </Button>
      </div>
    </div>
  );
}

export function EmergencyContactGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const emergencyContactRequired = useEmergencyContactRequired();

  if (emergencyContactRequired) {
    return <EmergencyContactModal onComplete={() => {}} />;
  }

  return <>{children}</>;
}
