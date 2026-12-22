"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, ArrowRight } from "lucide-react";
import { useRequestPasswordResetMutation } from "@/store/api/endpoints/auth.endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [requestPasswordReset, { isLoading, error }] =
    useRequestPasswordResetMutation();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await requestPasswordReset({ email }).unwrap();
      router.push(
        `/forgot-password/verify-otp?identifier=${encodeURIComponent(email)}`,
      );
    } catch {
      // error state is surfaced below via the mutation hook
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium">
          Email address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-11 rounded-xl bg-muted/50 pl-9"
            required
          />
        </div>
      </div>

      {error ? (
        <p className="text-xs text-destructive">
          Could not send a reset code — check the email and try again.
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={isLoading || !email}
        size="lg"
        className="h-11 w-full rounded-full bg-brand-600 text-white hover:bg-brand-700"
      >
        {isLoading ? "Sending code..." : "Send reset code"}
        {isLoading ? null : <ArrowRight className="size-4" />}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Remembered your password?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
