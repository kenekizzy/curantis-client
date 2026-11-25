"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import {
  useVerifyOtpMutation,
  useResendOtpMutation,
} from "@/store/api/endpoints/auth.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function OtpForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const identifier = searchParams.get("identifier") ?? "";

  const [code, setCode] = useState("");
  const [verifyOtp, { isLoading, error }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();

  async function handleVerify() {
    try {
      await verifyOtp({ identifier, code }).unwrap();
      router.push("/login?verified=true");
    } catch {
      // error state is surfaced below via the mutation hook
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Enter the 6-digit code sent to{" "}
        <span className="text-foreground">{identifier}</span>
      </p>

      <Input
        value={code}
        onChange={(event) => setCode(event.target.value)}
        maxLength={6}
        placeholder="000000"
        className="h-11 rounded-xl bg-muted/50"
      />

      {error ? (
        <p className="text-xs text-destructive">Invalid or expired code</p>
      ) : null}

      <Button
        onClick={handleVerify}
        disabled={isLoading || code.length !== 6}
        size="lg"
        className="w-full rounded-full bg-brand-600 hover:bg-brand-600/90"
      >
        {isLoading ? "Verifying..." : "Verify code"}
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
