"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { resolvePostLoginDestination } from "@/features/auth/utils/post-login-redirect";
import { Button } from "@/components/ui/button";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const hydrateSession = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/session`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to retrieve google session");

        const data = await res.json();
        const { accessToken } = data.data;

        if (cancelled) return;

        // Establish session in NextAuth using credentials provider googleAccessToken handoff
        const result = await signIn("credentials", {
          googleAccessToken: accessToken,
          redirect: false,
        });

        if (result?.error) {
          throw new Error("NextAuth session establishment failed");
        }

        const destination = await resolvePostLoginDestination(accessToken);
        if (!cancelled) {
          router.push(destination);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) setError(true);
      }
    };

    hydrateSession();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <AuthCard
      badge="Client portal"
      title={error ? "Sign-in failed" : "Signing you in..."}
      subtitle={
        error
          ? "We couldn't complete your Google sign-in. Please try again."
          : "Hang tight while we finish connecting your Google account."
      }
    >
      {error && (
        <Button
          onClick={() => router.push("/login")}
          className="h-11 w-full rounded-full bg-brand-600 text-white hover:bg-brand-700"
        >
          Back to sign in
        </Button>
      )}
    </AuthCard>
  );
}
