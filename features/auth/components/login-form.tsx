"use client";

import { useState, type FormEvent } from "react";
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { resolvePostLoginDestination } from "../utils/post-login-redirect";
import { GoogleAuthButton } from "./google-auth-button";

function getSafeCallbackUrl(callbackUrl?: string): string | null {
  if (!callbackUrl || !callbackUrl.startsWith("/") || callbackUrl.startsWith("//")) {
    return null;
  }
  if (
    callbackUrl.startsWith("/login") ||
    callbackUrl.startsWith("/register") ||
    callbackUrl.startsWith("/onboarding")
  ) {
    return null;
  }
  return callbackUrl;
}

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error === "ACCOUNT_UNVERIFIED") {
      router.push(
        `/register/verify-otp?identifier=${encodeURIComponent(email.trim())}&unverified=true`,
      );
      return;
    }

    if (result?.error) {
      setError("Invalid email or password");
      setLoading(false);
      return;
    }
    const session = await getSession();
    const destination = await resolvePostLoginDestination(
      session?.accessToken,
      session?.user?.email ?? email,
    );
    const safeCallback =
      destination === "/dashboard" ? getSafeCallbackUrl(callbackUrl) : null;
    router.push(safeCallback ?? destination);
  }

  return (
    <div>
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

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-sm font-medium">Password</label>
            <Link
              href="/forgot-password"
              className="text-xs text-brand-600 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 rounded-xl bg-muted/50 pr-9 pl-9"
              required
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

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Checkbox
            checked={keepSignedIn}
            onCheckedChange={(checked) => setKeepSignedIn(checked)}
            className="rounded-full data-checked:border-brand-600 data-checked:bg-brand-600"
          />
          Keep me signed in
        </label>

        {error ? <p className="text-xs text-destructive">{error}</p> : null}

        <Button
          type="submit"
          disabled={loading}
          size="lg"
          className="h-11 w-full rounded-full bg-brand-600 text-white hover:bg-brand-700"
        >
          {loading ? "Signing in..." : "Sign in"}
          {loading ? null : <ArrowRight className="size-4" />}
        </Button>
      </form>

      <GoogleAuthButton />
    </div>
  );
}
