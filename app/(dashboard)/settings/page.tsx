"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useAppDispatch } from "@/store/hooks";
import { resetBookingFlow } from "@/store/slices/booking.slice";
import { paymentReset } from "@/store/slices/payment.slice";
import { ONBOARDING_SKIP_STORAGE_KEY } from "@/features/onboarding/constants";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const { theme, setTheme } = useTheme();

  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ONBOARDING_SKIP_STORAGE_KEY);
    }
    dispatch(resetBookingFlow());
    dispatch(paymentReset());
    signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize your theme, account security, and session preferences.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <p className="text-sm font-semibold text-foreground">Appearance</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Choose how CareGiverNG looks on your device.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
            const active = theme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "border-brand-600 bg-brand-100 text-brand-900 dark:border-brand-500 dark:bg-brand-500/15 dark:text-brand-200"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-2xs">
        <div className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <KeyRound className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Password</p>
              <p className="text-xs text-muted-foreground">
                Reset or update your account sign-in password.
              </p>
            </div>
          </div>
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-500"
          >
            Change password
          </Link>
        </div>

        <div className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <ShieldCheck className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Escrow &amp; verification
              </p>
              <p className="text-xs text-muted-foreground">
                All bookings are automatically covered by CareGiverNG escrow.
              </p>
            </div>
          </div>
          <span className="rounded-badge bg-verified/15 px-2.5 py-0.5 text-[11px] font-medium text-verified">
            Active
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-destructive/25 bg-card p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-foreground">Sign out</p>
            <p className="text-xs text-muted-foreground">
              End your current session on this device.
            </p>
          </div>
          <Button
            onClick={handleSignOut}
            variant="outline"
            className="rounded-full border-destructive/40 px-5 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}
