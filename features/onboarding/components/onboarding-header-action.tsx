"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ONBOARDING_SKIP_STORAGE_KEY } from "../constants";

export function OnboardingHeaderAction() {
  const router = useRouter();
  const { status } = useSession();

  if (status === "authenticated") {
    const handleSkip = () => {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(ONBOARDING_SKIP_STORAGE_KEY, "1");
      }
      router.push("/dashboard");
    };

    return (
      <button
        type="button"
        onClick={handleSkip}
        className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-sm"
      >
        Skip for now
      </button>
    );
  }

  return (
    <span className="text-xs text-muted-foreground sm:text-sm">
      Already have an account?{" "}
      <Link
        href="/login"
        className="font-semibold text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-500"
      >
        Log in
      </Link>
    </span>
  );
}
