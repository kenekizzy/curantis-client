import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { cookies } from "next/headers";
import { isJwtExpired } from "./jwt";

async function refreshServerAccessToken(): Promise<string | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return null;

  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refresh_token")?.value;
    if (!refreshToken) return null;

    const refreshRes = await fetch(`${apiUrl}/auth/refresh`, {
      method: "POST",
      headers: {
        Cookie: `refresh_token=${refreshToken}`,
      },
      cache: "no-store",
    });

    if (!refreshRes.ok) return null;

    const refreshData = (await refreshRes.json()) as {
      data?: { accessToken?: string };
      accessToken?: string;
    };
    const newAccessToken =
      refreshData.data?.accessToken ?? refreshData.accessToken ?? null;
    if (!newAccessToken) return null;

    // Forward rotated refresh_token cookie when running inside a Route Handler
    const setCookieHeader = refreshRes.headers.get("set-cookie");
    if (setCookieHeader) {
      const match = setCookieHeader.match(/refresh_token=([^;]+)/);
      if (match?.[1]) {
        try {
          cookieStore.set("refresh_token", match[1], {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: Number(process.env.JWT_REFRESH_EXPIRY ?? 2_592_000),
          });
        } catch {
          // Setting cookies is ignored inside Server Component renders
        }
      }
    }

    return newAccessToken;
  } catch {
    return null;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    Credentials({
      credentials: {
        email: { type: "text" },
        password: { type: "password" },
        googleAccessToken: { type: "text" },
      },
      authorize: async (credentials) => {
        if (!credentials) return null;

        // If this is a Google handoff sign-in
        if (credentials.googleAccessToken) {
          const userRes = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/users/me`,
            {
              headers: {
                Authorization: `Bearer ${credentials.googleAccessToken}`,
              },
            },
          );
          if (!userRes.ok) return null;

          const userData = await userRes.json();
          return {
            id: userData.data.id,
            email: userData.data.email,
            accessToken: credentials.googleAccessToken,
            role: userData.data.role,
          };
        }

        // Standard Email/Password login
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              identifier: credentials.email,
              password: credentials.password,
              role: "CLIENT",
            }),
            credentials: "include",
          },
        );
        if (res.status === 403) {
          throw new Error("ACCOUNT_UNVERIFIED");
        }
        if (!res.ok) return null;

        const loginData = await res.json();
        const accessToken = loginData.data.accessToken;

        // Fetch user profile info since /auth/login only returns accessToken
        const userRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/me`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );
        if (!userRes.ok) return null;

        const userData = await userRes.json();

        // Forward the HTTP-only refresh token cookie from NestJS to the client browser
        const setCookieHeader = res.headers.get("set-cookie");
        if (setCookieHeader) {
          const match = setCookieHeader.match(/refresh_token=([^;]+)/);
          if (match?.[1]) {
            const cookieStore = await cookies();
            cookieStore.set("refresh_token", match[1], {
              httpOnly: true,
              secure: process.env.NODE_ENV === "production",
              sameSite: "strict",
              path: "/",
              maxAge: Number(process.env.JWT_REFRESH_EXPIRY ?? 2_592_000),
            });
          }
        }

        return {
          id: userData.data.id,
          email: userData.data.email,
          accessToken: accessToken,
          role: userData.data.role,
        };
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        return {
          ...token,
          accessToken: user.accessToken,
          role: user.role,
          error: undefined,
        };
      }

      // Access token is still valid — reuse as-is
      if (token.accessToken && !isJwtExpired(token.accessToken)) {
        return token;
      }

      // Access token expired — attempt silent server-side refresh using refresh_token cookie
      const refreshed = await refreshServerAccessToken();
      if (refreshed) {
        return {
          ...token,
          accessToken: refreshed,
          error: undefined,
        };
      }

      return {
        ...token,
        accessToken: "",
        error: "RefreshAccessTokenError",
      };
    },
    session: async ({ session, token }) => {
      session.user.id = token.sub ?? "";
      session.user.role = token.role ?? "";
      session.error = token.error;
      session.accessToken =
        token.error === "RefreshAccessTokenError"
          ? ""
          : (token.accessToken ?? "");
      return session;
    },
  },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
};
