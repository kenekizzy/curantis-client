"use client";

import { signOut } from "next-auth/react";
import { useAppDispatch } from "@/store/hooks";
import { resetBookingFlow } from "@/store/slices/booking.slice";
import { paymentReset } from "@/store/slices/payment.slice";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const dispatch = useAppDispatch();

  const handleSignOut = () => {
    dispatch(resetBookingFlow());
    dispatch(paymentReset());
    signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="max-w-md space-y-3 p-6">
      <h1 className="text-base font-medium">Settings</h1>

      <div className="rounded-card border border-border p-3">
        <p className="mb-2 text-xs font-medium">Account</p>
        <button type="button" className="text-xs text-brand-600">
          Change password
        </button>
      </div>

      <Button
        onClick={handleSignOut}
        variant="outline"
        className="w-full border-destructive text-destructive"
      >
        Sign out
      </Button>
    </div>
  );
}
