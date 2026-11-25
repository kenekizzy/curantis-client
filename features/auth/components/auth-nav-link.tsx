"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AuthNavLink() {
  const pathname = usePathname();
  const isRegister = pathname?.startsWith("/register");

  if (isRegister) {
    return (
      <span className="text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>
      </span>
    );
  }

  return (
    <span className="text-sm text-muted-foreground">
      No account?{" "}
      <Link href="/register" className="font-medium text-brand-600 hover:underline">
        Sign up free
      </Link>
    </span>
  );
}
