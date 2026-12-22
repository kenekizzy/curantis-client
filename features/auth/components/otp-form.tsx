"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, ArrowRight } from "lucide-react";
import {
  useVerifyOtpMutation,
  useResendOtpMutation,
} from "@/store/api/endpoints/auth.endpoints";
import { Button } from "@/components/ui/button";
import { OtpInput } from "./otp-input";

export function OtpForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const identifier = searchParams.get("identifier") ?? "";
  const isUnverifiedRedirect = searchParams.get("unverified") === "true";

  const [code, setCode] = useState("");
  const [verifyOtp, { isLoading, error }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length !== 6) return;

    try {
      await verifyOtp({ identifier, code }).unwrap();
      toast.success("Account verified — you can now sign in.");
      router.push("/login?verified=true");
    } catch {
      // error state is surfaced below via the mutation hook
    }
  }

  async function handleResend() {
    if (!identifier) return;
    try {
      await resendOtp({ identifier }).unwrap();
      toast.success("A new 6-digit verification code has been sent.");
    } catch {
      toast.error("Could not resend verification code. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {isUnverifiedRedirect ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-pending/30 bg-pending/10 px-3.5 py-2.5 text-xs text-foreground">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-pending" />
          <p className="leading-relaxed">
            Your account isn&apos;t verified yet. Enter the 6-digit code sent to{" "}
            <span className="font-medium">{identifier}</span> or resend a fresh
            code below.
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code sent to{" "}
          <span className="font-medium text-foreground">{identifier}</span>
        </p>
      )}

      <OtpInput
        value={code}
        onChange={setCode}
        disabled={isLoading}
        hasError={Boolean(error)}
      />

      {error ? (
        <p className="text-xs text-destructive">Invalid or expired code</p>
      ) : null}

      <Button
        type="submit"
        disabled={isLoading || code.length !== 6}
        size="lg"
        className="h-11 w-full rounded-full bg-brand-600 text-white hover:bg-brand-700"
      >
        {isLoading ? "Verifying..." : "Verify code"}
        {isLoading ? null : <ArrowRight className="size-4" />}
      </Button>

      <button
        type="button"
        onClick={handleResend}
        disabled={isResending || !identifier}
        className="w-full text-center text-xs font-medium text-brand-600 hover:underline dark:text-brand-500"
      >
        {isResending ? "Resending..." : "Resend code"}
      </button>
    </form>
  );
}
