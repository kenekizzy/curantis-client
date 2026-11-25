"use client";

import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/shared/google-icon";

export function GoogleAuthButton() {
  const handleGoogleSignIn = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
    window.location.href = `${apiUrl}/auth/google`;
  };

  return (
    <div className="mt-5">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">or continue with</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="mt-5 w-full rounded-full"
        onClick={handleGoogleSignIn}
      >
        <GoogleIcon className="size-4" />
        Continue with Google
      </Button>
    </div>
  );
}
