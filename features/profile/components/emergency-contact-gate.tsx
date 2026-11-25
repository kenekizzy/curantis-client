"use client";

import { useState } from "react";
import {
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
} from "@/store/api/endpoints/profile.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function useEmergencyContactRequired(): boolean {
  const { data: profile, isLoading } = useGetMyProfileQuery();
  // While still loading, `profile` is undefined — treating that as
  // "required" would flash the modal open even for clients who already
  // have an emergency contact on file, until the query resolves.
  if (isLoading) return false;
  return !profile?.emergencyName || !profile?.emergencyPhone;
}

export function EmergencyContactModal({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [updateProfile, { isLoading }] = useUpdateMyProfileMutation();

  const submit = async () => {
    try {
      await updateProfile({ emergencyName: name, emergencyPhone: phone }).unwrap();
      onComplete();
    } catch {
      // form stays open for a retry
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-card p-5">
        <h2 className="mb-1 text-sm font-medium">Emergency contact required</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Add an emergency contact before booking your first caregiver
        </p>

        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Contact name"
          className="mb-2"
        />
        <Input
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="Contact phone"
          className="mb-3"
        />

        <Button
          onClick={submit}
          disabled={!name || !phone || isLoading}
          className="w-full"
        >
          {isLoading ? "Saving..." : "Continue to booking"}
        </Button>
      </div>
    </div>
  );
}

// Wraps the Client Phase 4 booking flow. `updateMyProfile` already
// invalidates the `Profile` tag, so once the modal's mutation succeeds,
// `useEmergencyContactRequired` re-evaluates against the refetched profile
// and this gate switches to `children` on its own — no reload/refetch call
// needed here, unlike the pragmatic `window.location.reload()` shortcut.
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
