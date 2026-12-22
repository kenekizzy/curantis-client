import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { getSession, signOut } from "next-auth/react";
import type { RootState } from "../store";
import {
  setCredentials,
  clearCredentials,
  type ClientUser,
} from "../slices/auth.slice";

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  prepareHeaders: async (headers, { getState }) => {
    let token = (getState() as RootState).auth.accessToken;
    if (!token && typeof window !== "undefined") {
      const session = await getSession();
      token = session?.accessToken ?? null;
    }
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

let refreshPromise: Promise<string> | null = null;
let isSigningOut = false;

function triggerForceSignOut() {
  if (typeof window === "undefined" || isSigningOut) return;
  isSigningOut = true;
  const currentPath = `${window.location.pathname}${window.location.search}`;
  const callbackUrl =
    currentPath && !currentPath.startsWith("/login")
      ? `/login?callbackUrl=${encodeURIComponent(currentPath)}`
      : "/login";
  void signOut({ callbackUrl });
}

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  if (refreshPromise) {
    try {
      const newToken = await refreshPromise;
      if (typeof args !== "string") {
        args.headers = {
          ...args.headers,
          Authorization: `Bearer ${newToken}`,
        };
      }
    } catch {
      // proceed to let it fail
    }
  }

  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const requestUrl = typeof args === "string" ? args : args.url;
    const isAuthEndpoint = requestUrl.startsWith("/auth/");

    if (!isAuthEndpoint) {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          try {
            const refreshResult = await baseQuery(
              {
                url: "/auth/refresh",
                method: "POST",
                credentials: "include",
              },
              api,
              extraOptions,
            );

            if (refreshResult.data) {
              const resData = refreshResult.data as {
                data?: { accessToken?: string };
                accessToken?: string;
              };
              const newAccessToken =
                resData.data?.accessToken ?? resData.accessToken;

              if (newAccessToken) {
                const userRes = await baseQuery(
                  {
                    url: "/users/me",
                    method: "GET",
                    headers: { Authorization: `Bearer ${newAccessToken}` },
                  },
                  api,
                  extraOptions,
                );

                if (userRes.data) {
                  const userData = userRes.data as { data: ClientUser };
                  api.dispatch(
                    setCredentials({
                      user: userData.data,
                      accessToken: newAccessToken,
                    }),
                  );
                  return newAccessToken;
                }
              }
            }
            throw new Error("Refresh failed");
          } catch (err) {
            api.dispatch(clearCredentials());
            triggerForceSignOut();
            throw err;
          } finally {
            refreshPromise = null;
          }
        })();
      }

      try {
        const newAccessToken = await refreshPromise;
        const retryArgs: FetchArgs =
          typeof args === "string"
            ? {
                url: args,
                headers: { Authorization: `Bearer ${newAccessToken}` },
              }
            : {
                ...args,
                headers: {
                  ...args.headers,
                  Authorization: `Bearer ${newAccessToken}`,
                },
              };
        result = await baseQuery(retryArgs, api, extraOptions);
      } catch {
        // Handled in the refreshPromise catch block (clearCredentials + signOut)
      }
    }
  }

  if (
    result.data &&
    typeof result.data === "object" &&
    "success" in result.data &&
    "data" in result.data
  ) {
    const body = result.data as {
      success: boolean;
      data: unknown;
      meta?: unknown;
    };
    if (body.meta !== undefined) {
      result.data = { data: body.data, meta: body.meta };
    } else {
      result.data = body.data;
    }
  }

  return result;
};

export const caregiverngApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Caregiver",
    "Booking",
    "Review",
    "Notification",
    "Profile",
    "Chat",
    "Report",
  ],
  endpoints: () => ({}),
});
