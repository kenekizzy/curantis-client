import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { RootState } from "../store";
import { setCredentials, clearCredentials } from "../slices/auth.slice";

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

let refreshPromise: Promise<string> | null = null;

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
    const token = (api.getState() as RootState).auth.accessToken;
    if (token) {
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
              extraOptions
            );

            if (refreshResult.data) {
              const resData = refreshResult.data as { data: { accessToken: string } };
              const newAccessToken = resData.data.accessToken;

              const userRes = await baseQuery(
                {
                  url: "/users/me",
                  method: "GET",
                  headers: { Authorization: `Bearer ${newAccessToken}` },
                },
                api,
                extraOptions
              );

              if (userRes.data) {
                const userData = userRes.data as { data: any };
                api.dispatch(
                  setCredentials({
                    user: userData.data,
                    accessToken: newAccessToken,
                  })
                );
                return newAccessToken;
              }
            }
            throw new Error("Refresh failed");
          } catch (err) {
            api.dispatch(clearCredentials());
            throw err;
          } finally {
            refreshPromise = null;
          }
        })();
      }

      try {
        const newAccessToken = await refreshPromise;
        if (typeof args !== "string") {
          args.headers = {
            ...args.headers,
            Authorization: `Bearer ${newAccessToken}`,
          };
        }
        result = await baseQuery(args, api, extraOptions);
      } catch {
        // Handled in the refreshPromise catch block
      }
    }
  }

  if (
    result.data &&
    typeof result.data === "object" &&
    "success" in result.data &&
    "data" in result.data
  ) {
    const body = result.data as { success: boolean; data: any; meta?: any };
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
  tagTypes: ["Caregiver", "Booking", "Review", "Notification", "Profile", "Chat", "Report"],
  endpoints: () => ({}),
});
