import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { cookies } from "next/headers";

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
          const userRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/me`, {
            headers: { Authorization: `Bearer ${credentials.googleAccessToken}` },
          });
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
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: credentials.email,
            password: credentials.password,
            role: "CLIENT",
          }),
          credentials: "include",
        });
        if (!res.ok) return null;

        const loginData = await res.json();
        const accessToken = loginData.data.accessToken;

        // Fetch user profile info since /auth/login only returns accessToken
        const userRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!userRes.ok) return null;

        const userData = await userRes.json();

        // Forward the HTTP-only refresh token cookie from NestJS to the client browser
        const setCookieHeader = res.headers.get("set-cookie");
        if (setCookieHeader) {
          const match = setCookieHeader.match(/refresh_token=([^;]+)/);
          if (match) {
            const value = match[1];
            if (value) {
              const cookieStore = await cookies();
              cookieStore.set("refresh_token", value, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                path: "/",
                maxAge: Number(process.env.JWT_REFRESH_EXPIRY ?? 2_592_000),
              });
            }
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
        token.accessToken = user.accessToken;
        token.role = user.role;
      }
      return token;
    },
    session: async ({ session, token }) => {
      session.user.id = token.sub ?? "";
      session.accessToken = token.accessToken ?? "";
      session.user.role = token.role ?? "";
      return session;
    },
  },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
};
