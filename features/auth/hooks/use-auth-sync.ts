"use client";

import { useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials, clearCredentials } from "@/store/slices/auth.slice";

export function useAuthSync() {
  const { data: session, status } = useSession();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (status === "loading") return;

    if (session?.error === "RefreshAccessTokenError") {
      dispatch(clearCredentials());
      void signOut({ callbackUrl: "/login" });
      return;
    }

    if (session?.accessToken && session.user?.id) {
      dispatch(
        setCredentials({
          user: {
            id: session.user.id,
            email: session.user.email ?? null,
            phone: null,
            role: "CLIENT",
          },
          accessToken: session.accessToken,
        }),
      );
    } else {
      dispatch(clearCredentials());
    }
  }, [session, status, dispatch]);
}
