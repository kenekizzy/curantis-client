"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import {
  useResetPasswordMutation,
  useResendOtpMutation,
} from "@/store/api/endpoints/auth.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const identifier = searchParams.get("identifier") ?? "";

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [resetPassword, { isLoading, error }] = useResetPasswordMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();

  async function handleSubmit() {
    setValidationError(null);

    if (newPassword.length < 8) {
      setValidationError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setValidationError("Passwords don't match.");
      return;
    }

    try {
      await resetPassword({ identifier, code, newPassword }).unwrap();
      router.push("/login?reset=true");
    } catch {
      // error state is surfaced below via the mutation hook
    }
  }

  const canSubmit =
    code.length === 6 && newPassword.length > 0 && confirmPassword.length > 0;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Enter the 6-digit code sent to{" "}
        <span className="text-foreground">{identifier}</span>, then choose a
        new password.
      </p>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Reset code</label>
        <Input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          maxLength={6}
          placeholder="000000"
          className="h-11 rounded-xl bg-muted/50"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          New password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Min. 8 characters"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="h-11 rounded-xl bg-muted/50 pr-9 pl-9"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          Confirm new password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="h-11 rounded-xl bg-muted/50 pl-9"
          />
        </div>
      </div>

      {validationError ? (
        <p className="text-xs text-destructive">{validationError}</p>
      ) : error ? (
        <p className="text-xs text-destructive">Invalid or expired code</p>
      ) : null}

      <Button
        onClick={handleSubmit}
        disabled={!canSubmit || isLoading}
        size="lg"
        className="w-full rounded-full bg-brand-600 hover:bg-brand-600/90"
      >
        {isLoading ? "Resetting password..." : "Reset password"}
        {isLoading ? null : <ArrowRight className="size-4" />}
      </Button>

      <button
        type="button"
        onClick={() => resendOtp({ identifier })}
        disabled={isResending}
        className="w-full text-center text-xs text-brand-600 hover:underline"
      >
        {isResending ? "Resending..." : "Resend code"}
      </button>
    </div>
  );
}
